export const TRIPS_COLLECTION_KEY = 'echo_trips_collection';
export const ACTIVE_TRIP_ID_KEY = 'echo_active_trip_id';

export function getPreferenceDays(duration, startDate, endDate) {
  const parsedDays = Number.parseInt(String(duration || ''), 10);
  if (Number.isInteger(parsedDays) && parsedDays > 0) return parsedDays;
  if (startDate && endDate) {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
    }
  }
  return 2;
}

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

export function getTripsCollectionKey() {
  const uid = getUserId();
  return uid ? `echo_trips_collection_${uid}` : 'echo_trips_collection_guest';
}

export function getActiveTripIdKey() {
  const uid = getUserId();
  return uid ? `echo_active_trip_id_${uid}` : 'echo_active_trip_id_guest';
}

export function computeActualExpenses(plannedPlaces = [], expenses = []) {
  const placesPaid = plannedPlaces.reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
  const expTotal = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  return placesPaid + expTotal;
}

export function normalizeStoredTrip(t) {
  const plannedPlaces = Array.isArray(t.plannedPlaces)
    ? t.plannedPlaces.map((p, idx) => ({
        ...p,
        id: p.id || `place-${idx + 1}`,
        order: p.order || idx + 1,
        name: p.name || '',
        address: p.address || '',
        duration: p.duration || '',
        timeSlot: p.timeSlot || '',
        photos: Array.isArray(p.photos) ? p.photos : [],
        estimatedCost: Number.isFinite(Number(p.estimatedCost)) ? Number(p.estimatedCost) : 0,
        visited: Boolean(p.visited),
        visitedAt: p.visitedAt || null,
        whatDid: p.whatDid || '',
        paidAmount: typeof p.paidAmount === 'number' ? p.paidAmount : Number(p.paidAmount) || 0,
        rating: typeof p.rating === 'number' ? p.rating : Number(p.rating) || 0,
        review: p.review || '',
        reviewCreatedAt: p.reviewCreatedAt || null,
        notes: p.notes || '',
      }))
    : [];

  const expenses = Array.isArray(t.expenses)
    ? t.expenses.map((e, eIdx) => ({
        id: e.id || `exp-${t.id}-${eIdx + 1}`,
        title: e.title || 'Expense',
        category: e.category || 'Other',
        amount: typeof e.amount === 'number' ? e.amount : Number(e.amount) || 0,
        date: e.date || new Date().toISOString().split('T')[0],
        createdAt: e.createdAt || new Date().toISOString(),
      }))
    : [];

  const computedActual = computeActualExpenses(plannedPlaces, expenses);

  return {
    id: t.id || t._id || `trip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    title: t.title || '',
    destination: t.destination || '',
    status: t.status === 'confirmed' ? 'confirmed' : 'in-progress',
    days: typeof t.days === 'number' ? t.days : 0,
    duration: t.duration || '',
    dateRange: t.dateRange || '',
    targetBudget: typeof t.targetBudget === 'number' ? t.targetBudget : Number(t.budget) || 0,
    allocatedCost: typeof t.allocatedCost === 'number' ? t.allocatedCost : 0,
    actualExpenses: computedActual > 0 ? computedActual : typeof t.actualExpenses === 'number' ? t.actualExpenses : 0,
    travelers: t.travelers || '',
    travelType: t.travelType || '',
    experiences: Array.isArray(t.experiences) ? t.experiences : [],
    memories: Array.isArray(t.memories) ? t.memories : [],
    notes: t.notes || '',
    coverImage: t.coverImage || '',
    budget: Number(t.budget) || 0,
    apiManaged: Boolean(t.apiManaged || t._id),
    activeModules: Array.isArray(t.activeModules) ? t.activeModules : [],
    addedSpots: Array.isArray(t.addedSpots) ? t.addedSpots : [],
    plannedPlaces,
    selectedServicesByStop: t.selectedServicesByStop && typeof t.selectedServicesByStop === 'object' ? t.selectedServicesByStop : {},
    expenses,
    startDate: t.startDate || null,
    endDate: t.endDate || null,
    startTime: t.startTime || null,
    endTime: t.endTime || null,
    createdAt: t.createdAt || new Date().toISOString(),
    updatedAt: t.updatedAt || new Date().toISOString(),
  };
}

export function buildInitialPlaces(experienceData, destination, parsedBudget) {
  if (!Array.isArray(experienceData?.itinerary?.places) || experienceData.itinerary.places.length === 0) {
    return [];
  }
  const fallbackImg =
    experienceData.image ||
    experienceData.heroImage ||
    '/hero-nile.jpg';
  return experienceData.itinerary.places.map((p, idx) => ({
    id: `place-${Date.now()}-${idx + 1}`,
    sourceStopId: p.id || p.stopId || null,
    order: p.order || idx + 1,
    name: p.name || p.title || `Milestone ${idx + 1}`,
    address: p.address || `${destination} • Stop ${idx + 1}`,
    duration: p.duration || '2.5 Hours',
    timeSlot: p.timeSlot || p.time || '10:00 AM',
    photos: Array.isArray(p.photos) && p.photos.length > 0 ? p.photos : [fallbackImg],
    services: Array.isArray(p.services) ? p.services : [],
    estimatedCost: p.estimatedCost || Math.round(parsedBudget / Math.max(1, experienceData.itinerary.places.length)),
    visited: false,
    actualCost: 0,
    rating: 0,
    notes: '',
  }));
}
