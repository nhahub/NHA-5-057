import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { tripsApi } from '../services/api';
import { savedManager } from '../services/savedManager';
import { tripManager } from '../services/tripManager';
import { tripsStorage } from '../services/tripsStorage';
import { formatExperienceDuration } from '../utils/experienceDuration';
import { getGoogleMapsUrl } from '../utils/experienceDetailsHelpers';

/**
 * Encapsulates data fetching, saved/trip state, modal controls, and derived view models
 * for the ExperienceDetails page.
 */
export default function useExperienceDetails(id) {
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [relatedExperiences, setRelatedExperiences] = useState([]);
  const [experienceMemories, setExperienceMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(() => savedManager.isExperienceSaved(id));
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(id));
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '' });
  const [, setSelectedPhoto] = useState(null);
  const [milestoneViewMode, setMilestoneViewMode] = useState('map');

  const triggerToast = useCallback((msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3200);
  }, []);

  const handleToggleSave = useCallback(() => {
    if (!experience) return;
    const res = savedManager.toggleSaveExperience(experience);
    setIsSaved(res.saved);
    triggerToast(res.saved ? 'Preserved in your Saved Sanctuaries!' : 'Removed from Saved collection');
  }, [experience, triggerToast]);

  const handlePlanCreated = useCallback(
    async (newTrip) => {
      tripManager.markExperienceInTrip(experience?._id || experience?.id || id);
      setIsAdded(true);
      triggerToast('Trip saved. Opening your itinerary...');
      const targetId = newTrip?.id || newTrip?._id;
      if (targetId) {
        setTimeout(() => navigate(`/trips/${targetId}/progress`), 900);
      }
    },
    [experience, id, navigate, triggerToast]
  );

  // Sync trip state across tabs/components
  useEffect(() => {
    const handleTripChanged = (e) => {
      const expId = e?.detail?.expId;
      const targetId = experience?._id || experience?.id || id;
      if (!expId || String(expId) === String(targetId)) {
        setIsAdded(tripManager.isExperienceInTrip(targetId));
      }
    };
    window.addEventListener('echo:trip-changed', handleTripChanged);
    return () => window.removeEventListener('echo:trip-changed', handleTripChanged);
  }, [id, experience]);

  // Fetch main experience record
  useEffect(() => {
    let isMounted = true;
    const fetchExperience = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/experiences/${id}`);
        const item = res?.data?.experience || res?.experience || res?.data?.data?.experience || res?.data || null;
        const resolved = item?.experience || item;
        if (isMounted) {
          setExperience(resolved);
          if (resolved) {
            const expId = resolved._id || resolved.id || id;
            setIsSaved(savedManager.isExperienceSaved(expId));
            setIsAdded(tripManager.isExperienceInTrip(expId));
          }
        }
      } catch {
        if (isMounted) setExperience(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchExperience();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Fetch related experiences & traveler memories
  useEffect(() => {
    let isMounted = true;
    const fetchRelatedAndMemories = async () => {
      try {
        const [expRes, memRes] = await Promise.all([
          api.get('/experiences').catch(() => ({ data: { experiences: [] } })),
          api.get('/memories', { params: { experience: id, page: 1, limit: 6 } }).catch(() => ({ data: { memories: [] } })),
        ]);
        if (!isMounted) return;

        const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
        if (Array.isArray(expList)) {
          setRelatedExperiences(expList.filter((exp) => String(exp._id || exp.id) !== String(id)).slice(0, 3));
        }

        const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
        setExperienceMemories(Array.isArray(memList) ? memList : []);
      } catch {
        if (isMounted) {
          setRelatedExperiences([]);
          setExperienceMemories([]);
        }
      }
    };
    if (id) fetchRelatedAndMemories();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (!experience) {
    return { experience: null, loading };
  }

  const title = experience.name || experience.title || 'Untitled Experience';
  const matchPercentage =
    experience.matchPercentage !== undefined &&
    experience.matchPercentage !== null &&
    Number.isFinite(Number(experience.matchPercentage))
      ? Number(experience.matchPercentage)
      : null;
  const location = experience.location || 'Egypt';
  const duration = formatExperienceDuration(experience, { fallback: 'Flexible' });
  const price = experience.price || 0;
  const heroImage = experience.images?.[0] || experience.heroImage || experience.image || '/hero-pyramids.jpg';
  const moodTags = Array.isArray(experience.moods) ? experience.moods : [];
  const matchDna = Array.isArray(experience.matchDna) ? experience.matchDna : [];

  const rawNarrative = experience.description || experience.editorialNarrative || '';
  const editorialNarrative =
    typeof rawNarrative === 'string'
      ? { chapter: 'EXPERIENCE DETAILS', headline: title, text1: rawNarrative, text2: '', quote: '', quoteAuthor: '' }
      : {
          chapter: rawNarrative?.chapter || 'EXPERIENCE DETAILS',
          headline: rawNarrative?.headline || title,
          text1: rawNarrative?.text1 || rawNarrative?.description || '',
          text2: rawNarrative?.text2 || '',
          quote: rawNarrative?.quote,
          quoteAuthor: rawNarrative?.quoteAuthor || 'Echo Egypt Archive',
        };

  const places = Array.isArray(experience.places) && experience.places.length > 0 ? experience.places : [];
  const mapUrlFor = (place) => getGoogleMapsUrl(place, location);

  const activeStops = (Array.isArray(experience.stops) ? experience.stops : [])
    .filter((stop) => stop && stop.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const milestones = activeStops.map((stop, index) => ({
    id: stop._id || index + 1,
    number: index + 1,
    title: stop.name,
    time: stop.time || '',
    desc: stop.description || '',
    lat: Number(stop.coordinates?.lat),
    lng: Number(stop.coordinates?.lng),
    mapUrl: mapUrlFor({
      mapUrl: stop.mapUrl,
      lat: stop.coordinates?.lat,
      lng: stop.coordinates?.lng,
      name: stop.name,
      address: stop.shortName,
    }),
    address: stop.shortName || '',
    allowCustomRequest: Boolean(stop.allowCustomRequest),
    services: Array.isArray(stop.services) ? stop.services.filter((s) => s && s.isActive !== false) : [],
    images: Array.isArray(stop.images) ? stop.images : [],
  }));

  const includedItems =
    milestones.length > 0
      ? milestones.map((stop) => ({
          id: stop.id,
          name: stop.title,
          description: stop.desc,
          allowCustomRequest: stop.allowCustomRequest,
          services: stop.services,
          address: stop.address,
          image: stop.images[0]?.url || stop.images[0] || '',
          images: stop.images.map((img) => img?.url || img).filter(Boolean),
          mapUrl: stop.mapUrl,
          label: `Stop #${stop.number}`,
        }))
      : places.map((place, index) => ({
          id: place._id || `venue-${index + 1}`,
          name: place.name,
          description: place.details || '',
          address: place.address || '',
          image: place.photo || '',
          images: place.photo ? [place.photo] : [],
          mapUrl: mapUrlFor(place),
          label: 'Venue',
        }));

  const hasExperienceCoordinates =
    Number.isFinite(Number(experience.coordinates?.lat)) && Number.isFinite(Number(experience.coordinates?.lng));
  const firstStopWithCoordinates = milestones.find((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng));
  const hasMapCoordinates = hasExperienceCoordinates || Boolean(firstStopWithCoordinates);
  const coordsLat = hasExperienceCoordinates ? Number(experience.coordinates.lat) : firstStopWithCoordinates?.lat ?? 26.8;
  const coordsLng = hasExperienceCoordinates ? Number(experience.coordinates.lng) : firstStopWithCoordinates?.lng ?? 30.8;
  const experienceMapUrl = mapUrlFor({
    mapUrl: experience.mapUrl,
    lat: experience.coordinates?.lat,
    lng: experience.coordinates?.lng,
    name: title,
    address: location,
  });

  const tripItineraryPlaces = [
    ...places.map((place, index) => ({
      id: place._id || `venue-${index + 1}`,
      kind: 'venue',
      name: place.name,
      address: place.address || '',
      description: place.details || '',
      photos: place.photo ? [place.photo] : [],
      mapUrl: getGoogleMapsUrl(place, location),
      experienceId: experience._id || experience.id,
    })),
    ...milestones.map((stop) => ({
      id: stop.id,
      kind: 'stop',
      name: stop.title,
      address: stop.address || '',
      description: stop.desc || '',
      photos: stop.images.map((image) => image.url || image).filter(Boolean),
      coordinates: Number.isFinite(stop.lat) && Number.isFinite(stop.lng) ? { lat: stop.lat, lng: stop.lng } : null,
      services: stop.services,
      experienceId: experience._id || experience.id,
    })),
  ];

  const handleAddStopServices = async ({ stopId, services }) => {
    const experienceId = experience?._id || experience?.id || id;
    if (!experienceId || !stopId || !services?.length) return false;

    let tripId;
    if (localStorage.getItem('token')) {
      const result = await tripManager.addExperienceToTrip(experience);
      if (!result.success) {
        triggerToast(result.message || 'Could not add this experience to your trip.');
        return false;
      }
      tripId = result.tripId;
    } else {
      const result = tripsStorage.createOrGetInProgressTrip(
        {
          id: experienceId,
          title,
          location,
          image: heroImage,
          price,
          itinerary: { places: tripItineraryPlaces },
        },
        {}
      );
      tripId = result?.trip?.id || result?.id;
    }

    if (!tripId) {
      triggerToast('Your trip could not be opened. Please try again.');
      return false;
    }

    const savedTrip = tripsStorage.saveSelectedServicesForStop(tripId, experienceId, stopId, services);
    if (localStorage.getItem('token') && savedTrip) {
      try {
        await tripsApi.updateTrip(tripId, { selectedServicesByStop: savedTrip.selectedServicesByStop });
      } catch (error) {
        triggerToast(error.message || 'Services were saved locally, but could not sync to your account.');
        return false;
      }
    }
    triggerToast('Selected paid services were added to your trip.');
    navigate(`/trips/${tripId}/progress`);
    return true;
  };

  const memories =
    experienceMemories.length > 0 ? experienceMemories : Array.isArray(experience.memories) ? experience.memories : [];

  return {
    experience,
    loading,
    relatedExperiences,
    memories,
    title,
    matchPercentage,
    location,
    duration,
    price,
    heroImage,
    moodTags,
    matchDna,
    editorialNarrative,
    milestones,
    activeStopsCount: activeStops.length,
    includedItems,
    hasMapCoordinates,
    coordsLat,
    coordsLng,
    experienceMapUrl,
    tripItineraryPlaces,
    isSaved,
    isAdded,
    setIsAdded,
    isReportModalOpen,
    setIsReportModalOpen,
    isPreferencesModalOpen,
    setIsPreferencesModalOpen,
    isBookingModalOpen,
    setIsBookingModalOpen,
    toast,
    triggerToast,
    setSelectedPhoto,
    milestoneViewMode,
    setMilestoneViewMode,
    handleToggleSave,
    handlePlanCreated,
    handleAddStopServices,
  };
}
