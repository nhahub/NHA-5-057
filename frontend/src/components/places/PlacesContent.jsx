import PlacesGrid from './PlacesGrid';
import PlacesMapView from './PlacesMapView';
import {
  PlacesEmptyState,
  PlacesErrorBanner,
  PlacesLoadingSkeleton,
} from './PlacesStates';

export default function PlacesContent({
  loading,
  error,
  places,
  mappablePlaces,
  viewMode,
  section,
  isRestaurants,
  isAttractions,
  savedPlaceIds,
  addingTripId,
  addedTripIds,
  onRetry,
  onResetFilters,
  onSelectPlace,
  onToggleSavePlace,
  onAddToTrip,
}) {
  return (
    <>
      <PlacesErrorBanner error={error} onRetry={onRetry} />

      {loading && <PlacesLoadingSkeleton />}

      {!loading && !error && places.length === 0 && (
        <PlacesEmptyState
          isRestaurants={isRestaurants}
          isAttractions={isAttractions}
          onReset={onResetFilters}
        />
      )}

      {!loading && places.length > 0 && viewMode === 'map' && (
        <PlacesMapView
          places={mappablePlaces}
          section={section}
          onSelectPlace={onSelectPlace}
        />
      )}

      {!loading && places.length > 0 && viewMode === 'grid' && (
        <PlacesGrid
          places={places}
          section={section}
          isAttractions={isAttractions}
          savedPlaceIds={savedPlaceIds}
          addingTripId={addingTripId}
          addedTripIds={addedTripIds}
          onSelectPlace={onSelectPlace}
          onToggleSavePlace={onToggleSavePlace}
          onAddToTrip={onAddToTrip}
        />
      )}
    </>
  );
}
