import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripsApi } from '../services/api';
import { tripsStorage } from '../services/tripsStorage';

// Manages Trips page loading (API + local fallback), pagination, and plan creation.
export function useTrips() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadTrips = useCallback(async ({ requestedPage = 1, append = false } = {}) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      if (localStorage.getItem('token')) {
        const res = await tripsApi.getTrips({ page: requestedPage, limit: 12 });
        const data = res?.data || {};
        const backendTrips = Array.isArray(data.trips) ? data.trips : [];
        const normalizedTrips = backendTrips.map((trip) => {
          const cached = tripsStorage.getTripById(String(trip._id));
          const experiences = Array.isArray(trip.experiences) ? trip.experiences : [];
          const plannedPlaces = cached?.plannedPlaces || [];
          return {
            ...trip,
            id: String(trip._id),
            status: cached?.status === 'confirmed' ? 'Completed' : 'Planned',
            coverImage: trip.coverImage || experiences.find((exp) => exp?.images?.[0])?.images?.[0] || '/echo-logo.svg',
            visitedCount: plannedPlaces.filter((place) => place.visited).length,
            totalPlaces: plannedPlaces.length,
          };
        });
        setTrips((current) => (append ? [...current, ...normalizedTrips] : normalizedTrips));
        setPage(Number(res?.page) || requestedPage);
        setTotalPages(Number(res?.totalPages) || 1);
      } else {
        const localTrips = (tripsStorage.getAllTrips() || []).map((trip) => ({
          ...trip,
          _id: trip.id,
          status: trip.status === 'confirmed' ? 'Completed' : 'Planned',
          budget: trip.targetBudget || 0,
          coverImage: trip.coverImage || trip.plannedPlaces?.find((p) => p.photos?.[0])?.photos?.[0] || '',
          visitedCount: (trip.plannedPlaces || []).filter((p) => p.visited).length,
          totalPlaces: (trip.plannedPlaces || []).length,
          isLocal: true,
        }));
        setTrips(localTrips);
        setPage(1);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Could not load trips:', err);
      if (!append) setTrips([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  const loadMoreTrips = () => {
    if (page < totalPages && !loadingMore) loadTrips({ requestedPage: page + 1, append: true });
  };

  const handlePlanCreated = (newTrip) => {
    loadTrips();
    const targetId = newTrip?.id || newTrip?._id;
    if (targetId) navigate(`/trips/${targetId}/progress`);
  };

  return {
    trips,
    loading,
    loadingMore,
    page,
    totalPages,
    isModalOpen,
    setIsModalOpen,
    loadTrips,
    loadMoreTrips,
    handlePlanCreated,
  };
}
