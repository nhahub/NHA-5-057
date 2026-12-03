import { useEffect, useState } from 'react';
import { tripsApi } from '../../services/api';
import { savedManager } from '../../services/savedManager';

function mapSavedPlaceIds() {
  return Object.fromEntries(savedManager.getSavedPlaces().map((p) => [p.placeId || p.id, true]));
}

export function usePlaceActions({ section, onError }) {
  const [addingTripId, setAddingTripId] = useState('');
  const [addedTripIds, setAddedTripIds] = useState({});
  const [savedPlaceIds, setSavedPlaceIds] = useState(mapSavedPlaceIds);

  useEffect(() => {
    const syncSaved = () => setSavedPlaceIds(mapSavedPlaceIds());
    window.addEventListener('echo:saved-changed', syncSaved);
    return () => window.removeEventListener('echo:saved-changed', syncSaved);
  }, []);

  const handleToggleSavePlace = (place) => {
    const res = savedManager.toggleSavePlace(place, section);
    setSavedPlaceIds((prev) => ({ ...prev, [place.placeId]: res.saved }));
  };

  const handleAddToTrip = async (place) => {
    setAddingTripId(place.placeId);
    try {
      const today = new Date();
      const tomorrow = new Date(today.getTime() + 86400000);
      const notes = [
        place.address ? `Address: ${place.address}` : '',
        place.summary ? `Highlights: ${place.summary}` : '',
        place.googleMapsUri ? `Google Maps: ${place.googleMapsUri}` : '',
        place.websiteUri ? `Website: ${place.websiteUri}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await tripsApi.createTrip({
        title: place.name,
        destination:
          place.governorate && place.governorate !== 'Egypt' ? `${place.governorate}, Egypt` : 'Egypt',
        startDate: today.toISOString(),
        endDate: tomorrow.toISOString(),
        budget: 0,
        travelType:
          section === 'hotels' ? 'Stay & Retreat' : section === 'restaurants' ? 'Culinary' : 'Cultural Discovery',
        coverImage: place.imageUrl || '/echo-logo.svg',
        notes,
      });
      setAddedTripIds((prev) => ({ ...prev, [place.placeId]: true }));
    } catch (err) {
      onError?.(err.message || 'Please sign in to save this place to your trips.');
    } finally {
      setAddingTripId('');
    }
  };

  return {
    addingTripId,
    addedTripIds,
    savedPlaceIds,
    handleToggleSavePlace,
    handleAddToTrip,
  };
}
