// Normalizes a persisted MongoDB trip record with locally cached visit notes,
// ratings, and expenses for the TripProgress tracking view.
export function toProgressTrip(apiTrip, savedTrip) {
  const experiences = Array.isArray(apiTrip.experiences)
    ? apiTrip.experiences.filter((item) => item && typeof item === 'object')
    : [];
  const previousPlaces = new Map((savedTrip?.plannedPlaces || []).map((place) => [String(place.id), place]));

  const plannedPlaces = experiences
    .flatMap((experience) => {
      const experienceId = String(experience._id || experience.id);
      const stops = (Array.isArray(experience.stops) ? experience.stops : [])
        .filter((stop) => stop && stop.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((stop, index) => ({
          id: `${experienceId}:stop:${stop._id || index}`,
          experienceId,
          experienceName: experience.name,
          kind: 'stop',
          order: index + 1,
          name: stop.name || '',
          address: stop.shortName || '',
          description: stop.description || '',
          coordinates: stop.coordinates || null,
          photos: (stop.images || []).map((image) => image?.url || image).filter(Boolean),
          services: (stop.services || []).filter((service) => service && service.isActive !== false),
          selectedServices: savedTrip?.selectedServicesByStop?.[`${experienceId}:stop:${stop._id || index}`] || [],
        }));

      return stops;
    })
    .map((place) => {
      const previous = previousPlaces.get(place.id);
      return {
        ...previous,
        ...place,
        visited: previous?.visited || false,
        visitedAt: previous?.visitedAt || null,
        whatDid: previous?.whatDid || '',
        paidAmount: previous?.paidAmount || 0,
        rating: previous?.rating || 0,
        review: previous?.review || '',
        notes: previous?.notes || '',
      };
    });

  const customPlaces = (savedTrip?.plannedPlaces || []).filter((place) =>
    String(place?.id || '').startsWith('place-')
  );

  const formatTripDateRange = (start, end) => {
    if (!start) return '';
    const startDate = new Date(start);
    if (Number.isNaN(startDate.getTime())) return '';
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (!end) return fmt(startDate);
    const endDate = new Date(end);
    if (Number.isNaN(endDate.getTime())) return fmt(startDate);
    return `${fmt(startDate)} – ${fmt(endDate)}`;
  };

  return {
    ...savedTrip,
    id: String(apiTrip._id || apiTrip.id),
    title: apiTrip.title || '',
    destination: apiTrip.destination || '',
    coverImage:
      apiTrip.coverImage ||
      savedTrip?.coverImage ||
      experiences.find((e) => e?.images?.[0])?.images?.[0]?.url ||
      experiences.find((e) => e?.images?.[0])?.images?.[0] ||
      '',
    dateRange: apiTrip.dateRange || savedTrip?.dateRange || formatTripDateRange(apiTrip.startDate, apiTrip.endDate),
    startDate: apiTrip.startDate || null,
    endDate: apiTrip.endDate || null,
    startTime: apiTrip.startTime || '',
    endTime: apiTrip.endTime || '',
    duration: apiTrip.duration || '',
    travelers: apiTrip.travelers || '',
    travelType: apiTrip.travelType || '',
    budget: Number(apiTrip.budget) || 0,
    targetBudget: Number(apiTrip.budget) || 0,
    notes: apiTrip.notes || '',
    experiences,
    memories: Array.isArray(apiTrip.memories) ? apiTrip.memories : [],
    plannedPlaces: [...plannedPlaces, ...customPlaces],
    expenses: savedTrip?.expenses || [],
    actualExpenses: savedTrip?.actualExpenses || 0,
    allocatedCost: customPlaces.reduce((sum, p) => sum + (Number(p.estimatedCost) || 0), 0),
    apiManaged: true,
    status: savedTrip?.status || 'in-progress',
  };
}
