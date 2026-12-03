import { useState } from 'react';
import { usePlacesFilters } from './usePlacesFilters';
import { usePlacesQuery } from './usePlacesQuery';
import { usePlaceActions } from './usePlaceActions';

export function usePlacesPage() {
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
  const [selectedPlace, setSelectedPlace] = useState(null);

  return {
    ...filters,
    ...query,
    ...actions,
    selectedPlace,
    setSelectedPlace,
  };
}
