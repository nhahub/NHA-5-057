import { tripsApi } from './api';
import { getExperienceDurationDays } from '../utils/experienceDuration';

function getUserId() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed._id || parsed.id || null;
  } catch {
    return null;
  }
}

function getTripStorageKey() {
  const uid = getUserId();
  return uid ? `echo_trip_exp_ids_${uid}` : 'echo_trip_exp_ids_guest';
}

// 🗺️ Seamlessly manages adding experiences to user trips,
export const tripManager = {
  isExperienceInTrip(expId) {
    if (!expId) return false;
    try {
      const key = getTripStorageKey();
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      return list.includes(String(expId));
    } catch {
      return false;
    }
  },

  markExperienceInTrip(expId) {
    if (!expId) return;
    try {
      const key = getTripStorageKey();
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      if (!list.includes(String(expId))) {
        list.push(String(expId));
        localStorage.setItem(key, JSON.stringify(list));
      }
      window.dispatchEvent(new CustomEvent('echo:trip-changed', { detail: { expId } }));
    } catch {
      // Storage errors are non-fatal
    }
  },

  async syncUserTrips() {
    try {
      const token = localStorage.getItem('token');
      const uid = getUserId();
      if (!token || !uid) {
        localStorage.removeItem('echo_trip_exp_ids_guest');
        localStorage.removeItem('echo_trip_exp_ids');
        window.dispatchEvent(new CustomEvent('echo:trip-changed'));
        return;
      }
      const res = await tripsApi.getTrips();
      const trips = res?.data?.trips || res?.trips || res?.data || [];
      const ids = new Set();
      if (Array.isArray(trips)) {
        trips.forEach((t) => {
          (t.experiences || []).forEach((e) => {
            const idVal = e._id || e.id || e;
            if (idVal) ids.add(String(idVal));
          });
        });
      }
      const key = `echo_trip_exp_ids_${uid}`;
      localStorage.setItem(key, JSON.stringify([...ids]));
      localStorage.removeItem('echo_trip_exp_ids');
      window.dispatchEvent(new CustomEvent('echo:trip-changed'));
    } catch (err) {
      console.warn('syncUserTrips error:', err);
    }
  },

  async createTripFromExperience(experience, preferences) {
    const token = localStorage.getItem('token');
    if (!token) return { needAuth: true, success: false };

    const experienceId = experience?._id || experience?.id;
    if (!experienceId) return { success: false, message: 'This experience is missing its database ID.' };

    const parseMoney = (value) => Number(String(value ?? '').replace(/[^0-9.]/g, '')) || 0;
    try {
      let page = 1;
      let totalPages = 1;
      while (page <= totalPages) {
        const listResponse = await tripsApi.getTrips({ page, limit: 100 });
        const listData = listResponse?.data || {};
        const trips = listData.trips || [];
        totalPages = listResponse?.totalPages || listData.totalPages || 1;
        const requestedStart = new Date(`${preferences.startDate}T${preferences.startTime || '00:00'}`);
        const requestedEnd = new Date(`${preferences.endDate}T${preferences.endTime || '23:59'}`);
        const conflict = trips.find((trip) => {
          if (!trip.startDate || !trip.endDate) return false;
          const existingStart = new Date(`${String(trip.startDate).slice(0, 10)}T${trip.startTime || '00:00'}`);
          const existingEnd = new Date(`${String(trip.endDate).slice(0, 10)}T${trip.endTime || '23:59'}`);
          return requestedStart < existingEnd && requestedEnd > existingStart;
        });
        if (conflict) {
          return { success: false, conflictTitle: conflict.title, message: `These dates overlap with “${conflict.title}”. Choose different dates.` };
        }
        page += 1;
      }

      const response = await tripsApi.createTrip({
        title: experience.title || experience.name || 'Egypt trip',
        destination: experience.location || 'Egypt',
        startDate: new Date(`${preferences.startDate}T00:00:00`).toISOString(),
        endDate: new Date(`${preferences.endDate}T00:00:00`).toISOString(),
        budget: parseMoney(preferences.budget),
        experiences: [experienceId],
        notes: preferences.notes || '',
        startTime: preferences.startTime || '',
        endTime: preferences.endTime || '',
        duration: preferences.duration || '',
        travelers: preferences.people || '',
        travelType: preferences.travelType || '',
      });
      const trip = response?.data?.trip || response?.trip;
      if (!trip?._id) return { success: false, message: 'The server did not return the saved trip.' };
      this.markExperienceInTrip(experienceId);
      return { success: true, trip };
    } catch (error) {
      return { success: false, message: error.message || 'Could not save this trip to your account.' };
    }
  },

  async addExperienceToTrip(experience) {
    if (!experience) {
      return { success: false, message: 'No experience provided.' };
    }

    const token = localStorage.getItem('token');
    if (!token) {
      return {
        success: false,
        needAuth: true,
        message: 'Please sign in to add sanctuaries to your expedition logbook.',
      };
    }

    const expId = experience._id || experience.id;
    const expName = experience.name || experience.title || 'Egyptian Sanctuary';
    const expLocation = experience.location || 'Egypt';
    const expPrice = Number(experience.price) || 2500;

    try {
      // 1. Fetch user's existing trips
      const res = await tripsApi.getTrips();
      const trips = res?.data?.trips || res?.trips || [];

      // 2. If trips exist, add to the first active trip
      if (trips.length > 0) {
        const activeTrip = trips[0];

        // Check if already in trip
        const alreadyIn = (activeTrip.experiences || []).some(
          (e) => String(e._id || e) === String(expId)
        );

        if (alreadyIn) {
          this.markExperienceInTrip(expId);
          return {
            success: true,
            alreadyInTrip: true,
            tripTitle: activeTrip.title,
            tripId: activeTrip._id,
            message: `"${expName}" is already in your expedition: ${activeTrip.title}!`,
          };
        }

        // Add to trip
        await tripsApi.addExperienceToTrip(activeTrip._id, expId);
        this.markExperienceInTrip(expId);

        return {
          success: true,
          createdNew: false,
          tripTitle: activeTrip.title,
          tripId: activeTrip._id,
          message: `Added "${expName}" to expedition: ${activeTrip.title}!`,
        };
      }

      // 3. No trip exists: create a brand new planned trip for the user!
      const tripDays = getExperienceDurationDays(experience) || 1;
      const start = new Date();
      start.setHours(12, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + tripDays - 1);

      const createRes = await tripsApi.createTrip({
        title: `Expedition: ${expName}`,
        destination: expLocation,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        budget: expPrice * 2,
        experiences: [expId],
        duration: `${tripDays} ${tripDays === 1 ? 'Day' : 'Days'}`,
        notes: `Created from curated experience: ${expName}.`,
      });

      const newTrip = createRes?.data?.trip || createRes?.trip;
      this.markExperienceInTrip(expId);

      return {
        success: true,
        createdNew: true,
        tripTitle: newTrip?.title || `Expedition: ${expName}`,
        tripId: newTrip?._id,
        message: `Created new expedition with "${expName}"!`,
      };
    } catch (err) {
      console.warn('tripManager error:', err);
      return {
        success: false,
        message: err.message || 'Unable to update expedition ledger.',
      };
    }
  },
};

export default tripManager;
