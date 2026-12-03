import PlaceCard from './PlaceCard';

export default function PlacesGrid({
  places,
  section,
  isAttractions,
  savedPlaceIds,
  addingTripId,
  addedTripIds,
  onSelectPlace,
  onToggleSavePlace,
  onAddToTrip,
}) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8">
      {places.map((place) => (
        <PlaceCard
          key={place.placeId}
          place={place}
          section={section}
          isAttractions={isAttractions}
          isSaved={Boolean(savedPlaceIds[place.placeId])}
          isAddingTrip={addingTripId === place.placeId}
          isAddedToTrip={Boolean(addedTripIds[place.placeId])}
          onSelect={onSelectPlace}
          onToggleSave={onToggleSavePlace}
          onAddToTrip={onAddToTrip}
        />
      ))}
    </section>
  );
}
