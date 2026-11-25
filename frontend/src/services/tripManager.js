import { tripsApi } from './api';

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

/**
 * 🗺️ Seamlessly manages adding experiences to user trips,
 * automatically creating or updating the trip in MongoDB Atlas,
 * and maintaining reactive added states strictly scoped to the active user.
 */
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
    } catch {}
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
      const start = new Date();
      const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const createRes = await tripsApi.createTrip({
        title: `Expedition: ${expName}`,
        destination: expLocation,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        budget: expPrice * 2,
        experiences: [expId],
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
