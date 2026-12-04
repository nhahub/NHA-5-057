import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PlacesHeader from '../components/places/PlacesHeader';
import PlacesContent from '../components/places/PlacesContent';
import PlaceDetailsModal from '../components/places/PlaceDetailsModal';
import { usePlacesPage } from '../hooks/places/usePlacesPage';

export default function StaysAndPlaces() {
  const {
    section,
    isRestaurants,
    isAttractions,
    activeStyleList,
    viewMode,
    setViewMode,
    governorate,
    setGovernorate,
    style,
    setStyle,
    searchInput,
    setSearchInput,
    places,
    mappablePlaces,
    loading,
    error,
    source,
    selectedPlace,
    setSelectedPlace,
    addingTripId,
    addedTripIds,
    savedPlaceIds,
    fetchPlaces,
    handleSectionChange,
    handleSearchSubmit,
    resetFilters,
    handleToggleSavePlace,
    handleAddToTrip,
  } = usePlacesPage();

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#1D1C15] selection:bg-[#006375] selection:text-white flex flex-col justify-between font-sans">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-8">
        <PlacesHeader
          section={section}
          viewMode={viewMode}
          setViewMode={setViewMode}
          governorate={governorate}
          setGovernorate={setGovernorate}
          style={style}
          setStyle={setStyle}
          activeStyleList={activeStyleList}
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          mappableCount={mappablePlaces.length}
          source={source}
          loading={loading}
          onRefresh={() => fetchPlaces(true)}
          onSectionChange={handleSectionChange}
          onSearchSubmit={handleSearchSubmit}
        />

        <PlacesContent
          loading={loading}
          error={error}
          places={places}
          mappablePlaces={mappablePlaces}
          viewMode={viewMode}
          section={section}
          isRestaurants={isRestaurants}
          isAttractions={isAttractions}
          savedPlaceIds={savedPlaceIds}
          addingTripId={addingTripId}
          addedTripIds={addedTripIds}
          onRetry={() => fetchPlaces(false)}
          onResetFilters={resetFilters}
          onSelectPlace={setSelectedPlace}
          onToggleSavePlace={handleToggleSavePlace}
          onAddToTrip={handleAddToTrip}
        />
      </main>

      <PlaceDetailsModal
        place={selectedPlace}
        section={section}
        isRestaurants={isRestaurants}
        isAttractions={isAttractions}
        isSaved={Boolean(selectedPlace && savedPlaceIds[selectedPlace.placeId])}
        isAddingTrip={Boolean(selectedPlace && addingTripId === selectedPlace.placeId)}
        isAddedToTrip={Boolean(selectedPlace && addedTripIds[selectedPlace.placeId])}
        onClose={() => setSelectedPlace(null)}
        onToggleSave={handleToggleSavePlace}
        onAddToTrip={handleAddToTrip}
      />

      <div className="bg-[#1d1c15]">
        <Footer />
      </div>
    </div>
  );
}
