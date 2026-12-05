import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { memoriesApi, experiencesApi, tripsApi, weatherApi } from '../services/api';
import { TOURISM_CITIES, getWeatherDescription } from '../data/tourismCities';
import { savedManager } from '../services/savedManager';
import { tripsStorage } from '../services/tripsStorage';
import { useMaintenance } from '../maintenance/maintenanceContext';

export const PROFILE_TABS = [
  { id: 'overview', label: 'Overview & Highlights' },
  { id: 'memories', label: 'Memories' },
  { id: 'experiences', label: 'Experiences Lived' },
  { id: 'saved', label: 'Saved Sanctuaries' },
];

export function useProfileData() {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const { platformSettings } = useMaintenance();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected city & real-time weather
  const [selectedCity, setSelectedCity] = useState(() => {
    const cached = localStorage.getItem('selected_tourism_city') || 'alexandria';
    return TOURISM_CITIES.find((c) => c.id === cached) || TOURISM_CITIES[0];
  });
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherData, setWeatherData] = useState({
    coords: selectedCity.coords,
    locationName: selectedCity.name,
    temp: 22,
    condition: 'Clear Sky',
    wind: 8,
  });
  const cityDropdownRef = useRef(null);

  // Formatted Profile User Model
  const profileUser = {
    name: authUser?.name || 'Explorer',
    email: authUser?.email || '',
    role:
      authUser?.role === 'admin'
        ? 'Administrator'
        : authUser?.role === 'reporter'
          ? 'Reporter'
          : authUser?.badge || 'Verified Slow Voyager',
    isAdmin: authUser?.role === 'admin',
    isReporter: authUser?.role === 'reporter',
    isStaff: authUser?.role === 'admin' || authUser?.role === 'reporter',
    location: authUser?.location || '',
    joined: authUser?.createdAt
      ? `Voyager since ${new Date(authUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
      : 'Voyager since Nov 2026',
    bio: authUser?.bio || '',
    image: authUser?.image || null,
    coverImage: authUser?.coverImage || platformSettings?.profileCover?.image || '',
    dossierNumber: authUser?.dossierNumber || 'VOYAGER DOSSIER #09-6645',
  };

  const [memories, setMemories] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [rawExperiencesList, setRawExperiencesList] = useState([]);
  const [tripsCount, setTripsCount] = useState(0);
  const [savedExperiences, setSavedExperiences] = useState(() => savedManager.getSavedExperiences());
  const [showCreateMemory, setShowCreateMemory] = useState(false);
  const createMemoryRef = useRef(null);

  // Saved events listener
  useEffect(() => {
    const handleSaved = () => setSavedExperiences(savedManager.getSavedExperiences());
    window.addEventListener('echo:saved-changed', handleSaved);
    return () => window.removeEventListener('echo:saved-changed', handleSaved);
  }, []);

  // Dropdown outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Fetch Collections (Memories, Experiences, Trips) with direct user-scoped endpoints
  const loadProfileData = async () => {
    try {
      setLoading(true);
      setError(null);
      const currentUserId = authUser?._id || authUser?.id;

      const [memResult, expResult, tripResult] = await Promise.allSettled([
        currentUserId ? memoriesApi.getUserMemories(currentUserId) : memoriesApi.getMemories({ limit: 100 }),
        experiencesApi.getExperiences({ limit: 100 }),
        tripsApi.getTrips({ limit: 100 }),
      ]);

      // Check for partial or total failures
      const errors = [];
      if (memResult.status === 'rejected') errors.push('memories');
      if (tripResult.status === 'rejected') errors.push('trips');
      if (expResult.status === 'rejected') errors.push('experiences');

      if (errors.length === 3) {
        setError('Failed to sync profile archive. Please check your connection and retry.');
        return;
      } else if (errors.length > 0) {
        setError(`Notice: Could not sync latest ${errors.join(', ')}.`);
      }

      // Process Memories (user-dedicated list)
      const memData = memResult.status === 'fulfilled' ? memResult.value : null;
      const rawUserMemories = memData?.data?.memories || memData?.memories || [];
      const userMemories = Array.isArray(rawUserMemories) ? rawUserMemories : [];

      setMemories(
        userMemories.map((m) => ({
          id: m._id,
          title: m.title,
          description: m.description,
          location: m.experience?.location || m.location || 'Egypt',
          date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recent',
          platesCount: m.images?.length || 1,
          likes: m.likes?.length || 0,
          author: { name: m.user?.name || profileUser.name, avatar: m.user?.image || profileUser.image, badge: m.user?.badge },
          image: m.images?.[0] || '/hero-pyramids.jpg',
          experience: m.experience,
        }))
      );

      // Process Trips first so trip experiences also populate the ledger
      const tripsData = tripResult.status === 'fulfilled' ? tripResult.value : null;
      const tripsList = tripsData?.data?.trips || tripsData?.trips || [];
      const backendTotal = typeof tripsData?.total === 'number' ? tripsData.total : (Array.isArray(tripsList) ? tripsList.length : 0);

      const localTrips = tripsStorage.getAllTrips() || [];
      const uniqueTrips = new Set();
      (Array.isArray(tripsList) ? tripsList : []).forEach((t) => uniqueTrips.add(t._id || t.id || t.title));
      localTrips.forEach((t) => uniqueTrips.add(t.id || t.title));

      setTripsCount(uniqueTrips.size || backendTotal);

      // Process Experiences & Experiences Lived (from memories + added trips)
      const expData = expResult.status === 'fulfilled' ? expResult.value : null;
      const rawExps = expData?.data?.experiences || expData?.experiences || [];
      const expList = Array.isArray(rawExps) ? rawExps : [];
      setRawExperiencesList(expList);

      const expById = new Map(expList.map((e) => [String(e._id), e]));
      const livedMap = new Map();

      const addExperienceToLedger = (expRef) => {
        if (!expRef) return;
        const expId = String(expRef._id || expRef.id || expRef);
        const fullExp = typeof expRef === 'object' && expRef.name ? expRef : expById.get(expId);
        if (fullExp && !livedMap.has(expId)) {
          livedMap.set(expId, fullExp);
        }
      };

      userMemories.forEach((m) => addExperienceToLedger(m.experience));

      (Array.isArray(tripsList) ? tripsList : []).forEach((trip) => {
        const tripExps = Array.isArray(trip.experiences) ? trip.experiences : [];
        if (tripExps.length > 0) {
          tripExps.forEach((expRef) => addExperienceToLedger(expRef));
        } else if (trip._id || trip.id) {
          const tripId = `trip-${trip._id || trip.id}`;
          if (!livedMap.has(tripId)) {
            livedMap.set(tripId, {
              _id: tripId,
              name: trip.title || 'Planned Expedition',
              category: trip.travelType || 'Expedition',
              duration: trip.duration,
              description: trip.notes || `Scheduled itinerary to ${trip.destination || 'Egypt'}.`,
              location: trip.destination || 'Egypt',
              images: trip.coverImage ? [trip.coverImage] : [],
              dateLabel: trip.dateRange || (trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Planned'),
            });
          }
        }
      });

      const tripLedgerEntries = (Array.isArray(tripsList) ? tripsList : []).map((trip) => {
        const tid = String(trip._id || trip.id);
        const cached = tripsStorage.getTripById(tid);
        const tripExps = Array.isArray(trip.experiences) ? trip.experiences : [];
        const firstExp = tripExps.find((e) => e && typeof e === 'object');
        const visitedCount = (cached?.plannedPlaces || []).filter((p) => p.visited).length;
        const totalPlaces = (cached?.plannedPlaces || []).length;
        const isDone = cached?.status === 'confirmed' || (totalPlaces > 0 && visitedCount === totalPlaces);

        return {
          id: `trip-${tid}`,
          tripId: tid,
          tag: isDone ? 'Completed' : (firstExp?.category || trip.travelType || 'Expedition'),
          tagColor: isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-[#FFDEA6] text-[#765400]',
          date: trip.dateRange || (trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Curated'),
          title: trip.title || firstExp?.name || 'Egypt Expedition',
          host: totalPlaces > 0 ? `${visitedCount}/${totalPlaces} Stops Visited` : 'Echo Concierge',
          snippet: trip.notes || firstExp?.description || `Journey archive for ${trip.destination || 'Egypt'}.`,
          sector: trip.destination || firstExp?.location || 'Egypt',
          coverImage:
            trip.coverImage ||
            cached?.coverImage ||
            firstExp?.images?.[0]?.url ||
            firstExp?.images?.[0] ||
            firstExp?.image ||
            '/hero-pyramids.jpg',
        };
      });

      const memoryOnlyEntries = Array.from(livedMap.values())
        .filter((e) => !String(e._id).startsWith('trip-'))
        .filter((e) => !(Array.isArray(tripsList) && tripsList.some((t) => (t.experiences || []).some((te) => String(te?._id || te) === String(e._id)))))
        .map((e) => ({
          id: e._id,
          tag: e.category || 'Cultural',
          tagColor: e.category === 'Cultural' ? 'bg-[#C7E7F8] text-[#006375]' : 'bg-[#FFDEA6] text-[#765400]',
          date: e.dateLabel || (e.duration ? `${e.duration} Days Residency` : 'Curated'),
          title: e.name,
          host: e.guide?.name || 'Echo Concierge',
          snippet: e.description,
          sector: e.location,
          coverImage: e.images?.[0] || e.image || '/hero-pyramids.jpg',
        }));

      setExperiences([...tripLedgerEntries, ...memoryOnlyEntries]);

    } catch (err) {
      setError(err.message || 'Failed to sync profile archive.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    loadProfileData();
    return () => { active = false; };
  }, [authUser]);

  // Live Weather Sync
  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        setWeatherLoading(true);
        let resData = null;
        try {
          const res = await weatherApi.getWeather({ lat: selectedCity.lat, lon: selectedCity.lon });
          if (res?.data) resData = res.data;
        } catch {
          const direct = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current=temperature_2m,weather_code,wind_speed_10m`);
          if (direct.ok) {
            const json = await direct.json();
            if (json?.current) resData = { temp: Math.round(json.current.temperature_2m), code: json.current.weather_code, wind: Math.round(json.current.wind_speed_10m) };
          }
        }
        if (active && resData) {
          setWeatherData({
            coords: selectedCity.coords,
            locationName: selectedCity.name,
            temp: resData.temp ?? 21,
            condition: getWeatherDescription(resData.code || 0),
            wind: resData.wind ?? 8,
          });
        }
      } catch {
        if (active) setWeatherData((prev) => ({ ...prev, temp: 21, condition: 'Clear Sky' }));
      } finally {
        if (active) setWeatherLoading(false);
      }
    };
    fetchWeather();
    return () => { active = false; };
  }, [selectedCity]);

  const handleSelectCity = (c) => {
    setSelectedCity(c);
    localStorage.setItem('selected_tourism_city', c.id);
    setCityDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleCreateMemory = () => {
    setShowCreateMemory((prev) => !prev);
    if (!showCreateMemory) {
      setTimeout(() => createMemoryRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleMemoryCreated = (newMem) => {
    setMemories((prev) => [newMem, ...prev]);
  };

  return {
    navigate,
    authUser,
    profileUser,
    activeTab,
    setActiveTab,
    loading,
    error,
    selectedCity,
    cityDropdownOpen,
    setCityDropdownOpen,
    cityDropdownRef,
    weatherLoading,
    weatherData,
    handleSelectCity,
    memories,
    experiences,
    rawExperiencesList,
    tripsCount,
    savedExperiences,
    showCreateMemory,
    setShowCreateMemory,
    createMemoryRef,
    toggleCreateMemory,
    handleMemoryCreated,
    handleLogout,
    retryProfileData: loadProfileData,
  };
}
