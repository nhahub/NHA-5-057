import { useCallback, useEffect, useMemo, useState } from 'react';
import { hotelsApi } from '../../services/api';

export function usePlacesQuery({ section, governorate, style, activeSearch }) {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  const mappablePlaces = useMemo(
    () =>
      places.filter(
        (p) => Number.isFinite(Number(p.location?.lat)) && Number.isFinite(Number(p.location?.lng))
      ),
    [places]
  );

  const fetchPlaces = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setError('');
      try {
        const res = await hotelsApi.getHotels({
          type: section,
          governorate,
          style,
          search: activeSearch,
          ...(forceRefresh ? { refresh: 'true' } : {}),
        });
        setPlaces(res?.data?.hotels || []);
        setSource(res?.source || '');
      } catch (err) {
        setError(err.message || 'Could not load results at the moment.');
        setPlaces([]);
      } finally {
        setLoading(false);
      }
    },
    [section, governorate, style, activeSearch]
  );

  useEffect(() => {
    fetchPlaces(false);
  }, [fetchPlaces]);

  return {
    places,
    mappablePlaces,
    loading,
    error,
    setError,
    source,
    fetchPlaces,
  };
}
