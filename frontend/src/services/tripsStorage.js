import {
  ACTIVE_TRIP_ID_KEY,
  TRIPS_COLLECTION_KEY,
  buildInitialPlaces,
  computeActualExpenses,
  getActiveTripIdKey,
  getPreferenceDays,
  getTripsCollectionKey,
  normalizeStoredTrip,
} from '../utils/tripsStorageHelpers';

export { TRIPS_COLLECTION_KEY, ACTIVE_TRIP_ID_KEY };

const INITIAL_TRIPS = [];

function getServiceDraftsKey() {
  return `${getTripsCollectionKey()}_service_drafts`;
}

function readServiceDrafts() {
  try {
    if (typeof window === 'undefined') return {};
    const parsed = JSON.parse(localStorage.getItem(getServiceDraftsKey()) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeServiceDrafts(drafts) {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.setItem(getServiceDraftsKey(), JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}

// Local-first trip storage manager (per-user namespaced localStorage).
export const tripsStorage = {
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
      return parsed
        .filter((t) => t && typeof t === 'object' && t.id !== 'trip-dahab-default' && t.id !== 'trip-siwa-default')
        .map(normalizeStoredTrip);
    } catch (err) {
      console.warn('[tripsStorage] Failed to read trips collection, falling back to defaults:', err);
      return INITIAL_TRIPS;
    }
  },

  saveAllTrips(trips) {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(getTripsCollectionKey(), JSON.stringify(trips));
    } catch (err) {
      console.error('[tripsStorage] Failed to write trips collection to localStorage:', err);
    }
  },

  getActiveTripId() {
    try {
      if (typeof window === 'undefined') return null;
      return localStorage.getItem(getActiveTripIdKey()) || null;
    } catch {
      return null;
    }
  },

  setActiveTripId(id) {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(getActiveTripIdKey(), id);
    } catch (err) {
      console.error('[tripsStorage] Failed to set active trip ID:', err);
    }
  },

  getActiveTrip() {
    const trips = this.getAllTrips();
    const activeId = this.getActiveTripId();
    let trip = trips.find((t) => t.id === activeId);
    if (!trip) {
      trip = trips.find((t) => t.status === 'in-progress') || trips[0];
      if (trip) this.setActiveTripId(trip.id);
    }
    return trip || null;
  },

  getTripById(id) {
    return this.getAllTrips().find((t) => t.id === id) || null;
  },

  getDraftServiceSelections(experienceId) {
    if (!experienceId) return {};
    const drafts = readServiceDrafts();
    const selections = drafts[String(experienceId)];
    return selections && typeof selections === 'object' && !Array.isArray(selections) ? selections : {};
  },

  saveDraftServiceSelection(experienceId, stopId, services = []) {
    if (!experienceId || !stopId || !Array.isArray(services)) return false;
    const drafts = readServiceDrafts();
    const experienceKey = String(experienceId);
    const stopKey = String(stopId);
    const selections = { ...(drafts[experienceKey] || {}) };

    if (services.length) selections[stopKey] = services;
    else delete selections[stopKey];

    if (Object.keys(selections).length) drafts[experienceKey] = selections;
    else delete drafts[experienceKey];
    return writeServiceDrafts(drafts);
  },

  clearDraftServiceSelections(experienceId) {
    if (!experienceId) return false;
    const drafts = readServiceDrafts();
    delete drafts[String(experienceId)];
    return writeServiceDrafts(drafts);
  },

  findDateConflict(startDate, startTime, endDate, endTime) {
    if (!startDate || !endDate) return null;
    try {
      const newStart = new Date(`${startDate}T${startTime || '00:00'}`);
      const newEnd = new Date(`${endDate}T${endTime || '23:59'}`);
      return (
        this.getAllTrips().find((t) => {
          if (!t.startDate || !t.endDate) return false;
          const tStart = new Date(`${t.startDate}T${t.startTime || '00:00'}`);
          const tEnd = new Date(`${t.endDate}T${t.endTime || '23:59'}`);
          return newStart < tEnd && newEnd > tStart;
        }) || null
      );
    } catch {
      return null;
    }
  },

  createOrGetInProgressTrip(experienceData = {}, preferences = {}) {
    const trips = this.getAllTrips();
    const experienceTitle = (experienceData?.title || experienceData?.name || 'Curated Expedition').trim();
    const destination = experienceData?.location || 'Egypt';
    const existing = trips.find(
      (t) =>
        t.status === 'in-progress' &&
        ((t.title && t.title.toLowerCase() === experienceTitle.toLowerCase()) ||
          (experienceData?.id && (t.id === experienceData.id || t._id === experienceData.id)))
    );

    const parsedBudget = preferences.budget
      ? Number(String(preferences.budget).replace(/[^0-9]/g, '')) || 3000
      : experienceData?.price
      ? Number(experienceData.price) * 1.5
      : 3000;

    const initialPlaces = buildInitialPlaces(experienceData, destination, parsedBudget);

    if (existing) {
      let updated = false;
      const numericBudget = preferences.budget ? Number(String(preferences.budget).replace(/[^0-9]/g, '')) : 0;
      if (numericBudget) { existing.targetBudget = numericBudget; updated = true; }
      if (preferences.duration) {
        existing.duration = preferences.duration;
        existing.days = getPreferenceDays(preferences.duration, preferences.startDate, preferences.endDate);
        updated = true;
      }
      if (preferences.people) { existing.travelers = preferences.people; updated = true; }
      if (preferences.travelType) { existing.travelType = preferences.travelType; updated = true; }
      ['startDate', 'endDate', 'startTime', 'endTime', 'dateRange', 'contactName', 'contactPhone', 'notes'].forEach((k) => {
        if (preferences[k]) { existing[k] = preferences[k]; updated = true; }
      });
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

    const newTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: experienceTitle,
      destination,
      coverImage: experienceData?.image || experienceData?.heroImage || experienceData?.images?.[0] || '/hero-nile.jpg',
      status: 'in-progress',
      days: getPreferenceDays(preferences.duration, preferences.startDate, preferences.endDate),
      duration: preferences.duration || '2 Days / 1 Night',
      dateRange: preferences.dateRange || 'Upcoming',
      startDate: preferences.startDate || null,
      endDate: preferences.endDate || null,
      startTime: preferences.startTime || null,
      endTime: preferences.endTime || null,
      targetBudget: parsedBudget,
      allocatedCost: initialPlaces.reduce((sum, p) => sum + (p.estimatedCost || 0), 0),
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
      updatedAt: new Date().toISOString(),
    };

    this.saveAllTrips([newTrip, ...trips]);
    this.setActiveTripId(newTrip.id);
    return { trip: newTrip, isNew: true };
  },

  saveTrip(updatedTrip) {
    if (!updatedTrip || !updatedTrip.id) return;
    const trips = this.getAllTrips();
    const idx = trips.findIndex((t) => t.id === updatedTrip.id);
    const tripWithTimestamp = { ...updatedTrip, updatedAt: new Date().toISOString() };
    const nextTrips = idx >= 0 ? trips.map((t, i) => (i === idx ? tripWithTimestamp : t)) : [tripWithTimestamp, ...trips];
    this.saveAllTrips(nextTrips);
    this.setActiveTripId(tripWithTimestamp.id);
    return tripWithTimestamp;
  },

  updateActiveTrip(updates = {}) {
    const active = this.getActiveTrip();
    return active ? this.saveTrip({ ...active, ...updates, updatedAt: new Date().toISOString() }) : null;
  },

  updateTripById(id, updates = {}) {
    const trip = this.getTripById(id);
    return trip ? this.saveTrip({ ...trip, ...updates, updatedAt: new Date().toISOString() }) : null;
  },

  saveSelectedServicesForStop(tripId, experienceId, stopId, services = []) {
    if (!tripId || !experienceId || !stopId || !Array.isArray(services)) return null;

    const existing = this.getTripById(String(tripId)) || {
      id: String(tripId),
      apiManaged: true,
      plannedPlaces: [],
      expenses: [],
    };
    const key = `${experienceId}:stop:${stopId}`;
    const previousServices = existing.selectedServicesByStop?.[key] || [];
    const mergedServices = [...previousServices];
    services.forEach((service) => {
      const serviceKey = String(service._id || service.name);
      const existingIndex = mergedServices.findIndex((item) => String(item._id || item.name) === serviceKey);
      if (existingIndex >= 0) mergedServices[existingIndex] = service;
      else mergedServices.push(service);
    });
    const selectedServicesByStop = {
      ...(existing.selectedServicesByStop || {}),
      [key]: mergedServices,
    };
    const plannedPlaces = (existing.plannedPlaces || []).map((place) =>
      String(place.sourceStopId || place.id) === String(stopId)
        ? { ...place, selectedServices: mergedServices }
        : place
    );

    return this.saveTrip({ ...existing, plannedPlaces, selectedServicesByStop });
  },

  deleteTrip(id) {
    const nextTrips = this.getAllTrips().filter((t) => t.id !== id);
    this.saveAllTrips(nextTrips);
    if (this.getActiveTripId() === id) {
      const nextActive = nextTrips.find((t) => t.status === 'in-progress') || nextTrips[0];
      if (nextActive) this.setActiveTripId(nextActive.id);
    }
  },

  addPlaceToTrip(tripId, placeData = {}, fallbackTrip = null) {
    if (!tripId || !placeData?.name) return null;
    const existing = this.getTripById(String(tripId)) || {
      ...(fallbackTrip || {}),
      id: String(tripId),
      apiManaged: true,
      plannedPlaces: [],
      expenses: [],
    };
    const isVisited = placeData.visited !== false;
    const numericPrice = Number(placeData.price) || 0;
    const newPlace = {
      id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: String(placeData.name).trim(),
      location: placeData.location || existing.destination || 'Egypt',
      category: placeData.category || 'Landmark',
      day: 1,
      visited: isVisited,
      visitedAt: isVisited ? (placeData.visitDate ? new Date(placeData.visitDate).toISOString() : new Date().toISOString()) : null,
      plannedDate: placeData.visitDate || '',
      estimatedCost: numericPrice,
      paidAmount: isVisited ? numericPrice : 0,
      whatDid: placeData.notes || '',
      rating: 0,
      review: '',
    };
    const updatedPlaces = [...(existing.plannedPlaces || []), newPlace];
    const allVisited = updatedPlaces.length > 0 && updatedPlaces.every((p) => p.visited);
    const nextStatus = allVisited ? 'confirmed' : 'in-progress';
    return this.saveTrip({
      ...existing,
      plannedPlaces: updatedPlaces,
      allocatedCost: updatedPlaces.reduce((sum, p) => sum + (p.estimatedCost || 0), 0),
      actualExpenses: computeActualExpenses(updatedPlaces, existing.expenses || []),
      status: nextStatus,
    });
  },

  togglePlaceVisited(tripId, placeId, visited, details = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.plannedPlaces)) return null;
    const updatedPlaces = trip.plannedPlaces.map((p) =>
      p.id !== placeId
        ? p
        : {
            ...p,
            visited: Boolean(visited),
            visitedAt: visited ? details.visitedAt || new Date().toISOString() : null,
            whatDid: visited && details.whatDid !== undefined ? details.whatDid : p.whatDid || '',
            paidAmount: visited && typeof details.paidAmount === 'number' ? details.paidAmount : p.paidAmount || 0,
            rating: visited && typeof details.rating === 'number' ? details.rating : p.rating || 0,
            review: visited && details.review !== undefined ? details.review : p.review || '',
            reviewCreatedAt: visited && details.review ? p.reviewCreatedAt || new Date().toISOString() : p.reviewCreatedAt,
          }
    );
    const allVisited = updatedPlaces.length > 0 && updatedPlaces.every((p) => p.visited);
    const newStatus = allVisited ? 'confirmed' : trip.status === 'confirmed' ? 'in-progress' : trip.status;
    return this.updateTripById(tripId, {
      plannedPlaces: updatedPlaces,
      actualExpenses: computeActualExpenses(updatedPlaces, trip.expenses || []),
      status: newStatus,
    });
  },

  updatePlaceReview(tripId, placeId, reviewData = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.plannedPlaces)) return null;
    const updatedPlaces = trip.plannedPlaces.map((p) =>
      p.id !== placeId
        ? p
        : {
            ...p,
            visited: true,
            visitedAt: p.visitedAt || new Date().toISOString(),
            rating: typeof reviewData.rating === 'number' ? reviewData.rating : p.rating || 0,
            review: reviewData.review !== undefined ? reviewData.review : p.review || '',
            whatDid: reviewData.whatDid !== undefined ? reviewData.whatDid : p.whatDid || '',
            paidAmount: typeof reviewData.paidAmount === 'number' ? reviewData.paidAmount : p.paidAmount || 0,
            reviewCreatedAt: p.reviewCreatedAt || new Date().toISOString(),
          }
    );
    return this.updateTripById(tripId, {
      plannedPlaces: updatedPlaces,
      actualExpenses: computeActualExpenses(updatedPlaces, trip.expenses || []),
    });
  },

  addExpense(tripId, expenseData = {}) {
    const trip = this.getTripById(tripId);
    if (!trip) return null;
    const newExpense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: expenseData.title || 'Expense',
      category: expenseData.category || 'Other',
      amount: Number(expenseData.amount) || 0,
      date: expenseData.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };
    const nextExpenses = [newExpense, ...(Array.isArray(trip.expenses) ? trip.expenses : [])];
    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: computeActualExpenses(trip.plannedPlaces || [], nextExpenses),
    });
  },

  updateExpense(tripId, expenseId, updatedFields = {}) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.expenses)) return null;
    const nextExpenses = trip.expenses.map((e) =>
      e.id !== expenseId
        ? e
        : { ...e, ...updatedFields, amount: updatedFields.amount !== undefined ? Number(updatedFields.amount) || 0 : e.amount }
    );
    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: computeActualExpenses(trip.plannedPlaces || [], nextExpenses),
    });
  },

  deleteExpense(tripId, expenseId) {
    const trip = this.getTripById(tripId);
    if (!trip || !Array.isArray(trip.expenses)) return null;
    const nextExpenses = trip.expenses.filter((e) => e.id !== expenseId);
    return this.updateTripById(tripId, {
      expenses: nextExpenses,
      actualExpenses: computeActualExpenses(trip.plannedPlaces || [], nextExpenses),
    });
  },

  createTrip(tripData = {}) {
    const newTrip = {
      id: tripData.id || `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title: tripData.title || 'New Egypt Adventure',
      destination: tripData.destination || 'Egypt',
      status: tripData.status || 'in-progress',
      days: tripData.days || 2,
      duration: tripData.duration || `${tripData.days || 2} Days`,
      dateRange: tripData.dateRange || 'Upcoming',
      startDate: tripData.startDate || null,
      endDate: tripData.endDate || null,
      startTime: tripData.startTime || null,
      endTime: tripData.endTime || null,
      targetBudget: tripData.targetBudget || 3000,
      allocatedCost: tripData.allocatedCost || 0,
      travelers: tripData.travelers || '1 Voyager',
      travelType: tripData.travelType || 'Solo',
      activeModules: tripData.activeModules || [],
      addedSpots: tripData.addedSpots || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.saveAllTrips([newTrip, ...this.getAllTrips()]);
    this.setActiveTripId(newTrip.id);
    return newTrip;
  },
};

export default tripsStorage;
