/**
 * tripsStorage.js
 * Centralized service for persistent trip management using localStorage.
 * Supports multiple saved trips, prevention of accidental duplicates,
 * resilient error handling, and extensible for future backend integration.
 */

export const TRIPS_COLLECTION_KEY = 'echo_trips_collection';
export const ACTIVE_TRIP_ID_KEY = 'echo_active_trip_id';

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

function getTripsCollectionKey() {
  const uid = getUserId();
  return uid ? `echo_trips_collection_${uid}` : 'echo_trips_collection_guest';
}

function getActiveTripIdKey() {
  const uid = getUserId();
  return uid ? `echo_active_trip_id_${uid}` : 'echo_active_trip_id_guest';
}

// Default initial trips if storage is empty - starts completely clean
const INITIAL_TRIPS = [];

export const tripsStorage = {
  /**
   * Safely retrieve all trips from localStorage
   * @returns {Array} List of all saved trips
   */
  getAllTrips() {
    try {
      if (typeof window === 'undefined') return INITIAL_TRIPS;
      const key = getTripsCollectionKey();
      const raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(INITIAL_TRIPS));
        return INITIAL_TRIPS;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem(key, JSON.stringify(INITIAL_TRIPS));
        return INITIAL_TRIPS;
      }

      // Safe normalization against corrupted/missing attributes and filtering out legacy dummy seeds
      const sanitized = parsed
        .filter((t) => t && typeof t === 'object' && t.id !== 'trip-dahab-default' && t.id !== 'trip-siwa-default')
        .map((t) => {
          const plannedPlaces = Array.isArray(t.plannedPlaces)
            ? t.plannedPlaces.map((p, idx) => ({
                id: p.id || `place-${idx + 1}`,
                order: p.order || idx + 1,
                name: p.name || `Planned Stop ${idx + 1}`,
                address: p.address || t.destination,
                duration: p.duration || '2 Hours',
                timeSlot: p.timeSlot || 'Daytime',
                photos: Array.isArray(p.photos) ? p.photos : [],
                estimatedCost: typeof p.estimatedCost === 'number' ? p.estimatedCost : 500,
                visited: Boolean(p.visited),
                visitedAt: p.visitedAt || null,
                whatDid: p.whatDid || '',
                paidAmount: typeof p.paidAmount === 'number' ? p.paidAmount : (Number(p.paidAmount) || 0),
                rating: typeof p.rating === 'number' ? p.rating : (Number(p.rating) || 0),
                review: p.review || '',
                reviewCreatedAt: p.reviewCreatedAt || null,
                notes: p.notes || ''
              }))
            : [];

          const expenses = Array.isArray(t.expenses)
            ? t.expenses.map((e, eIdx) => ({
                id: e.id || `exp-${t.id}-${eIdx + 1}`,
                title: e.title || 'Expense',
                category: e.category || 'Other',
                amount: typeof e.amount === 'number' ? e.amount : (Number(e.amount) || 0),
                date: e.date || new Date().toISOString().split('T')[0],
                createdAt: e.createdAt || new Date().toISOString()
              }))
            : [];

          const placesPaidTotal = plannedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
          const expensesTotal = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
          const computedActualExpenses = placesPaidTotal + expensesTotal;

          return {
            id: t.id || `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            title: t.title || 'Egyptian Journey',
            destination: t.destination || 'Egypt',
            status: t.status === 'confirmed' ? 'confirmed' : 'in-progress',
            days: typeof t.days === 'number' ? t.days : 2,
            duration: t.duration || '2 Days / 1 Night',
            dateRange: t.dateRange || 'Flexible Dates',
            targetBudget: typeof t.targetBudget === 'number' ? t.targetBudget : 3000,
            allocatedCost: typeof t.allocatedCost === 'number' ? t.allocatedCost : 2750,
            actualExpenses: computedActualExpenses > 0 ? computedActualExpenses : (typeof t.actualExpenses === 'number' ? t.actualExpenses : 0),
            travelers: t.travelers || '2 Voyagers',
            travelType: t.travelType || 'Couple',
            activeModules: Array.isArray(t.activeModules) ? t.activeModules : [],
            addedSpots: Array.isArray(t.addedSpots) ? t.addedSpots : [],
            plannedPlaces,
            expenses,
            startDate: t.startDate || null,
            endDate:   t.endDate   || null,
            startTime: t.startTime || null,
            endTime:   t.endTime   || null,
            createdAt: t.createdAt || new Date().toISOString(),
            updatedAt: t.updatedAt || new Date().toISOString()
          };
        });

      return sanitized;
    } catch (err) {
      console.warn('[tripsStorage] Failed to read trips collection, falling back to defaults:', err);
      return INITIAL_TRIPS;
    }
  },

  /**
   * Save the entire collection of trips safely
   * @param {Array} trips 
   */
  saveAllTrips(trips) {
    try {
      if (typeof window === 'undefined') return;
      const key = getTripsCollectionKey();
      localStorage.setItem(key, JSON.stringify(trips));
    } catch (err) {
      console.error('[tripsStorage] Failed to write trips collection to localStorage:', err);
    }
  },

  /**
   * Get active trip ID
   * @returns {string} ID of active trip
   */
  getActiveTripId() {
    try {
      if (typeof window === 'undefined') return null;
      const key = getActiveTripIdKey();
      const id = localStorage.getItem(key);
      return id || null;
    } catch {
      return null;
    }
  },

  /**
   * Set active trip ID
   * @param {string} id 
   */
  setActiveTripId(id) {
    try {
      if (typeof window === 'undefined') return;
      const key = getActiveTripIdKey();
      localStorage.setItem(key, id);
    } catch (err) {
      console.error('[tripsStorage] Failed to set active trip ID:', err);
    }
  },

  /**
   * Get currently active trip object with fallback
   * @returns {Object} Active trip
   */
  getActiveTrip() {
    const trips = this.getAllTrips();
    const activeId = this.getActiveTripId();
    let trip = trips.find((t) => t.id === activeId);

    // If active ID not found, take first in-progress or first available
    if (!trip) {
      trip = trips.find((t) => t.status === 'in-progress') || trips[0];
      if (trip) {
        this.setActiveTripId(trip.id);
      }
    }
    return trip || null;
  },

  /**
   * Get a trip by ID
   * @param {string} id 
   * @returns {Object|null}
   */
  getTripById(id) {
    const trips = this.getAllTrips();
    return trips.find((t) => t.id === id) || null;
  },

  /**
   * Check whether a proposed date/time range overlaps with any existing trip.
   * Overlap logic: two trips conflict when their date+time ranges intersect.
   * @param {string} startDate  YYYY-MM-DD
   * @param {string} startTime  HH:MM  (24h)
   * @param {string} endDate    YYYY-MM-DD
   * @param {string} endTime    HH:MM  (24h)
   * @returns {Object|null}  the conflicting trip, or null if none
   */
  findDateConflict(startDate, startTime, endDate, endTime) {
    if (!startDate || !endDate) return null;
    try {
      const trips = this.getAllTrips();
      const newStart = new Date(`${startDate}T${startTime || '00:00'}`);
      const newEnd   = new Date(`${endDate}T${endTime   || '23:59'}`);

      return trips.find((t) => {
        // Only check trips that have explicit date fields stored
        if (!t.startDate || !t.endDate) return false;
        const tStart = new Date(`${t.startDate}T${t.startTime || '00:00'}`);
        const tEnd   = new Date(`${t.endDate}T${t.endTime   || '23:59'}`);
        // Overlap: new start < existing end  AND  new end > existing start
        return newStart < tEnd && newEnd > tStart;
      }) || null;
    } catch {
      return null;
    }
  },

  /**
   * Create or retrieve an existing in-progress trip for an experience.
   * Prevents accidental duplicates if user clicks "Add to My Trip" multiple times.
   * @param {Object} experienceData - details of experience
   * @param {Object} preferences - optional custom budget, days, travelType, startDate, endDate, startTime, endTime
   * @returns {Object} { trip, isNew }
   */
  createOrGetInProgressTrip(experienceData = {}, preferences = {}) {
    const trips = this.getAllTrips();
    const experienceTitle = (experienceData?.title || experienceData?.name || 'Curated Expedition').trim();
    const destination = experienceData?.location || 'Egypt';

    // 1. Check for existing in-progress trip strictly matching title or id
    const existing = trips.find(
      (t) => t.status === 'in-progress' && (
        (t.title && t.title.toLowerCase() === experienceTitle.toLowerCase()) ||
        (experienceData?.id && (t.id === experienceData.id || t._id === experienceData.id))
      )
    );

    const parsedBudget = preferences.budget 
      ? Number(String(preferences.budget).replace(/[^0-9]/g, '')) || 3000
      : (experienceData?.price ? Number(experienceData.price) * 1.5 : 3000);

    const initialPlaces = Array.isArray(experienceData?.itinerary?.places) && experienceData.itinerary.places.length > 0
      ? experienceData.itinerary.places.map((p, idx) => ({
          id: `place-${Date.now()}-${idx + 1}`,
          order: p.order || idx + 1,
          name: p.name || p.title || `Milestone ${idx + 1}`,
          address: p.address || `${destination} • Stop ${idx + 1}`,
          duration: p.duration || '2.5 Hours',
          timeSlot: p.timeSlot || p.time || '10:00 AM',
          photos: Array.isArray(p.photos) && p.photos.length > 0 ? p.photos : [experienceData.image || experienceData.heroImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'],
          estimatedCost: p.estimatedCost || Math.round(parsedBudget / Math.max(1, experienceData.itinerary.places.length)),
          visited: false,
          actualCost: 0,
          rating: 0,
          notes: ''
        }))
      : [];

    if (existing) {
      // Update preferences if provided without creating a duplicate
      let updated = false;
      if (preferences.budget && Number(String(preferences.budget).replace(/[^0-9]/g, ''))) {
        existing.targetBudget = Number(String(preferences.budget).replace(/[^0-9]/g, ''));
        updated = true;
      }
      if (preferences.duration) {
        existing.duration = preferences.duration;
        existing.days = preferences.duration.includes('1') ? 1 : 2;
        updated = true;
      }
      if (preferences.people) {
        existing.travelers = preferences.people;
        updated = true;
      }
      if (preferences.travelType) {
        existing.travelType = preferences.travelType;
        updated = true;
      }
      // Store date/time fields
      if (preferences.startDate) { existing.startDate = preferences.startDate; updated = true; }
      if (preferences.endDate)   { existing.endDate   = preferences.endDate;   updated = true; }
      if (preferences.startTime) { existing.startTime = preferences.startTime; updated = true; }
      if (preferences.endTime)   { existing.endTime   = preferences.endTime;   updated = true; }
      if (preferences.dateRange) { existing.dateRange = preferences.dateRange; updated = true; }
      if (preferences.contactName) { existing.contactName = preferences.contactName; updated = true; }
      if (preferences.contactPhone) { existing.contactPhone = preferences.contactPhone; updated = true; }
      if (preferences.notes) { existing.notes = preferences.notes; updated = true; }
      if (!Array.isArray(existing.plannedPlaces) || existing.plannedPlaces.length === 0) {
        existing.plannedPlaces = initialPlaces;
        updated = true;
      }

      if (updated) {
        existing.updatedAt = new Date().toISOString();
        this.saveAllTrips(trips);
      }
      this.setActiveTripId(existing.id);
      return { trip: existing, isNew: false };
    }

    // 2. If no matching in-progress trip, create a fresh unique trip
    const newTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: experienceTitle,
      destination: destination,
      coverImage: experienceData?.image || experienceData?.heroImage || experienceData?.images?.[0] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      status: 'in-progress',
      days: preferences.duration?.includes('1') ? 1 : 2,
      duration: preferences.duration || '2 Days / 1 Night',
      dateRange: preferences.dateRange || 'Upcoming',
      startDate: preferences.startDate || null,
      endDate:   preferences.endDate   || null,
      startTime: preferences.startTime || null,
      endTime:   preferences.endTime   || null,
      targetBudget: parsedBudget,
      allocatedCost: initialPlaces.reduce((sum, p) => sum + (p.estimatedCost || 0), 0) || 2750,
      actualExpenses: 0,
      travelers: preferences.people || '2 Voyagers',
      travelType: preferences.travelType || 'Couple',
      activeModules: [],
      addedSpots: [],
      plannedPlaces: initialPlaces,
      contactName: preferences.contactName || null,
      contactPhone: preferences.contactPhone || null,
      contactEmail: preferences.contactEmail || null,
      notes: preferences.notes || '',
      expenses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const nextTrips = [newTrip, ...trips];
    this.saveAllTrips(nextTrips);
    this.setActiveTripId(newTrip.id);
    return { trip: newTrip, isNew: true };
  },

  /**
   * Save or update an existing trip object
   * @param {Object} updatedTrip 
   */
  saveTrip(updatedTrip) {
    if (!updatedTrip || !updatedTrip.id) return;
    const trips = this.getAllTrips();
    const idx = trips.findIndex((t) => t.id === updatedTrip.id);

    const tripWithTimestamp = {
      ...updatedTrip,
      updatedAt: new Date().toISOString()
    };

    let nextTrips;
    if (idx >= 0) {
      nextTrips = [...trips];
      nextTrips[idx] = tripWithTimestamp;
    } else {
      nextTrips = [tripWithTimestamp, ...trips];
    }

    this.saveAllTrips(nextTrips);
    this.setActiveTripId(tripWithTimestamp.id);
    return tripWithTimestamp;
  },

  /**
   * Update active trip with partial changes
   * @param {Object} updates 
   */
  updateActiveTrip(updates = {}) {
    const active = this.getActiveTrip();
    if (!active) return null;

    const merged = {
      ...active,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return this.saveTrip(merged);
  },

  /**
   * Update a specific trip by its unique ID
   * @param {string} id 
   * @param {Object} updates 
   * @returns {Object|null}
   */
  updateTripById(id, updates = {}) {
    const trip = this.getTripById(id);
    if (!trip) return null;

    const merged = {
      ...trip,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return this.saveTrip(merged);
  },

  /**
   * Remove a trip by ID
   * @param {string} id 
   */
  deleteTrip(id) {
    const trips = this.getAllTrips();
    const nextTrips = trips.filter((t) => t.id !== id);
    this.saveAllTrips(nextTrips);

    // If deleted trip was active, reset active ID
    if (this.getActiveTripId() === id) {
      const remainingInProgress = nextTrips.find((t) => t.status === 'in-progress');
      if (remainingInProgress) {
        this.setActiveTripId(remainingInProgress.id);
      } else if (nextTrips.length > 0) {
        this.setActiveTripId(nextTrips[0].id);
      }
    }
  },

  /**
   * Toggle a planned place's visited status and update visited details
   * @param {string} tripId 
   * @param {string} placeId 
   * @param {boolean} visited 
   * @param {Object} details { whatDid, paidAmount, rating, review }
   * @returns {Object|null}
   */
  togglePlaceVisited(tripId, placeId, visited, details = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.plannedPlaces)) return null;

    const updatedPlaces = trip.plannedPlaces.map((p) => {
      if (p.id === placeId) {
        return {
          ...p,
          visited: Boolean(visited),
          visitedAt: visited ? (details.visitedAt || new Date().toISOString()) : null,
          whatDid: visited ? (details.whatDid !== undefined ? details.whatDid : p.whatDid || '') : p.whatDid || '',
          paidAmount: visited ? (typeof details.paidAmount === 'number' ? details.paidAmount : (p.paidAmount || 0)) : (p.paidAmount || 0),
          rating: visited ? (typeof details.rating === 'number' ? details.rating : (p.rating || 0)) : (p.rating || 0),
          review: visited ? (details.review !== undefined ? details.review : p.review || '') : (p.review || ''),
          reviewCreatedAt: visited && details.review ? (p.reviewCreatedAt || new Date().toISOString()) : p.reviewCreatedAt
        };
      }
      return p;
    });

    // Recalculate actual expenses
    const placesPaidTotal = updatedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const expensesTotal = (trip.expenses || []).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const newActualExpenses = placesPaidTotal + expensesTotal;

    const allVisited = updatedPlaces.length > 0 && updatedPlaces.every((p) => p.visited);
    const newStatus = allVisited ? 'confirmed' : (trip.status === 'confirmed' ? 'in-progress' : trip.status);

    return this.updateTripById(tripId, {
      plannedPlaces: updatedPlaces,
      actualExpenses: newActualExpenses,
      status: newStatus
    });
  },

  /**
   * Update rating, review, or activity for a visited place
   * @param {string} tripId 
   * @param {string} placeId 
   * @param {Object} reviewData { rating, review, whatDid, paidAmount }
   * @returns {Object|null}
   */
  updatePlaceReview(tripId, placeId, reviewData = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.plannedPlaces)) return null;

    const updatedPlaces = trip.plannedPlaces.map((p) => {
      if (p.id === placeId) {
        return {
          ...p,
          visited: true,
          visitedAt: p.visitedAt || new Date().toISOString(),
          rating: typeof reviewData.rating === 'number' ? reviewData.rating : p.rating || 0,
          review: reviewData.review !== undefined ? reviewData.review : p.review || '',
          whatDid: reviewData.whatDid !== undefined ? reviewData.whatDid : p.whatDid || '',
          paidAmount: typeof reviewData.paidAmount === 'number' ? reviewData.paidAmount : (p.paidAmount || 0),
          reviewCreatedAt: p.reviewCreatedAt || new Date().toISOString()
        };
      }
      return p;
    });

    const placesPaidTotal = updatedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const expensesTotal = (trip.expenses || []).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const newActualExpenses = placesPaidTotal + expensesTotal;

    return this.updateTripById(tripId, {
      plannedPlaces: updatedPlaces,
      actualExpenses: newActualExpenses
    });
  },

  /**
   * Add an actual expense record to the trip
   * @param {string} tripId 
   * @param {Object} expenseData { title, category, amount, date }
   * @returns {Object|null}
   */
  addExpense(tripId, expenseData = {}) {
    const trip = this.getTripById(tripId);
    if (!trip) return null;

    const currentExpenses = Array.isArray(trip.expenses) ? trip.expenses : [];
    const newExpense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: expenseData.title || 'Expense',
      category: expenseData.category || 'Other',
      amount: Number(expenseData.amount) || 0,
      date: expenseData.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    const nextExpenses = [newExpense, ...currentExpenses];
    const placesPaidTotal = (trip.plannedPlaces || []).reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const expensesTotal = nextExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const newActualExpenses = placesPaidTotal + expensesTotal;

    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: newActualExpenses
    });
  },

  /**
   * Update an existing expense record
   * @param {string} tripId 
   * @param {string} expenseId 
   * @param {Object} updatedFields 
   * @returns {Object|null}
   */
  updateExpense(tripId, expenseId, updatedFields = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.expenses)) return null;

    const nextExpenses = trip.expenses.map((e) => {
      if (e.id === expenseId) {
        return {
          ...e,
          ...updatedFields,
          amount: updatedFields.amount !== undefined ? (Number(updatedFields.amount) || 0) : e.amount
        };
      }
      return e;
    });

    const placesPaidTotal = (trip.plannedPlaces || []).reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const expensesTotal = nextExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const newActualExpenses = placesPaidTotal + expensesTotal;

    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: newActualExpenses
    });
  },

  /**
   * Delete an expense record from the trip
   * @param {string} tripId 
   * @param {string} expenseId 
   * @returns {Object|null}
   */
  deleteExpense(tripId, expenseId) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.expenses)) return null;

    const nextExpenses = trip.expenses.filter((e) => e.id !== expenseId);
    const placesPaidTotal = (trip.plannedPlaces || []).reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const expensesTotal = nextExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const newActualExpenses = placesPaidTotal + expensesTotal;

    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: newActualExpenses
    });
  },

  /**
   * Create an explicit new trip
   * @param {Object} tripData 
   * @returns {Object} created trip
   */
  createTrip(tripData = {}) {
    const trips = this.getAllTrips();
    const newTrip = {
      id: tripData.id || `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: tripData.title || 'New Egypt Adventure',
      destination: tripData.destination || 'Egypt',
      status: tripData.status || 'in-progress',
      days: tripData.days || 2,
      duration: tripData.duration || `${tripData.days || 2} Days`,
      dateRange: tripData.dateRange || 'Upcoming',
      startDate: tripData.startDate || null,
      endDate:   tripData.endDate   || null,
      startTime: tripData.startTime || null,
      endTime:   tripData.endTime   || null,
      targetBudget: tripData.targetBudget || 3000,
      allocatedCost: tripData.allocatedCost || 0,
      travelers: tripData.travelers || '1 Voyager',
      travelType: tripData.travelType || 'Solo',
      activeModules: tripData.activeModules || [],
      addedSpots: tripData.addedSpots || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const nextTrips = [newTrip, ...trips];
    this.saveAllTrips(nextTrips);
    this.setActiveTripId(newTrip.id);
    return newTrip;
  }
};

export default tripsStorage;
