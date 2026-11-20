import { tripsApi } from './api';

/**
 * 🗺️ Seamlessly manages adding experiences to user trips,
 * automatically creating or updating the trip in MongoDB Atlas.
 */
export const tripManager = {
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
