import { useState } from 'react';
import { usePlacesFilters } from './places/usePlacesFilters';
import { usePlacesQuery } from './places/usePlacesQuery';
import { usePlaceActions } from './places/usePlaceActions';

export function useStaysAndPlaces() {
  const [selectedPlace, setSelectedPlace] = useState(null);
  const filters = usePlacesFilters();
  const query = usePlacesQuery({
    section: filters.section,
    governorate: filters.governorate,
    style: filters.style,
    activeSearch: filters.activeSearch,
  });
  const actions = usePlaceActions({
    section: filters.section,
    onError: query.setError,
  });

  return {
    ...filters,
    ...query,
    ...actions,
    selectedPlace,
    setSelectedPlace,
  };
}
