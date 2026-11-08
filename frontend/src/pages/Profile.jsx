import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authApi, memoriesApi, experiencesApi, tripsApi, weatherApi } from '../services/api';
import { TOURISM_CITIES, getWeatherDescription } from '../data/tourismCities';
import ProfileHero from '../components/profile/ProfileHero';
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import ProfileMemoryCreator from '../components/profile/ProfileMemoryCreator';
import ProfileOverviewTab from '../components/profile/ProfileOverviewTab';
import ProfileMemoriesTab from '../components/profile/ProfileMemoriesTab';
import ProfileExperiencesTab from '../components/profile/ProfileExperiencesTab';

const TABS = [
  { id: 'overview', label: 'Overview & Highlights' },
  { id: 'memories', label: 'Memories' },
  { id: 'experiences', label: 'Experiences Lived' },
];

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Synchronously capture token from OAuth callback if present
  const searchParams = new URLSearchParams(window.location.search);
  const oauthToken = searchParams.get('token');
  const oauthUser = searchParams.get('user');
  if (oauthToken) {
    localStorage.setItem('token', oauthToken);
    if (oauthUser) {
      try {
        localStorage.setItem('user', decodeURIComponent(oauthUser));
      } catch {
        localStorage.setItem('user', oauthUser);
      }
    }
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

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

  // User & collection states
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      const u = raw ? JSON.parse(raw) : {};
      return {
        name: u.name || 'Explorer',
        email: u.email || '',
        role: u.role === 'admin' ? 'Administrator' : (u.badge || 'Verified Slow Voyager'),
        isAdmin: u.role === 'admin',
        location: u.location || '',
        joined: u.createdAt ? `Voyager since ${new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : 'Voyager since Nov 2026',
        bio: u.bio || '',
        image: u.image || null,
        dossierNumber: u.dossierNumber || 'VOYAGER DOSSIER #09-6645',
      };
    } catch {
      return { name: 'Explorer', role: 'Verified Slow Voyager', isAdmin: false };
    }
  });

  const [memories, setMemories] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [rawExperiencesList, setRawExperiencesList] = useState([]);
  const [tripsCount, setTripsCount] = useState(0);

  // Memory Creator modal states
  const createMemoryRef = useRef(null);
  const memoryFileInputRef = useRef(null);
  const [showCreateMemory, setShowCreateMemory] = useState(false);
  const [memTitle, setMemTitle] = useState('');
  const [memDesc, setMemDesc] = useState('');
  const [memExperience, setMemExperience] = useState('');
  const [memRating, setMemRating] = useState(5);
  const [memHoverRating, setMemHoverRating] = useState(0);
  const [memImageFile, setMemImageFile] = useState(null);
  const [memImagePreview, setMemImagePreview] = useState(null);
  const [memImageUrl, setMemImageUrl] = useState('');
  const [useUrlMode, setUseUrlMode] = useState(false);
  const [creatingMemory, setCreatingMemory] = useState(false);
  const [createMemSuccess, setCreateMemSuccess] = useState('');
  const [createMemError, setCreateMemError] = useState('');

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) setCityDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // 🔄 Fetch Database Records (User, Memories, Experiences, Trips)
  useEffect(() => {
    let active = true;
    const loadProfileData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        let currentUserId = null;

        // Current user
        if (token) {
          try {
            const meRes = await authApi.getMe();
            const dbU = meRes?.data?.user;
            if (dbU && active) {
              currentUserId = dbU._id;
              setUser({
                name: dbU.name,
                email: dbU.email,
                role: dbU.role === 'admin' ? 'Administrator' : (dbU.badge || 'Verified Slow Voyager'),
                isAdmin: dbU.role === 'admin',
                location: dbU.location || '',
                joined: dbU.createdAt ? `Voyager since ${new Date(dbU.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : 'Voyager',
                bio: dbU.bio || '',
                image: dbU.image || null,
                dossierNumber: dbU.dossierNumber || 'VOYAGER DOSSIER #09-6645',
              });
              localStorage.setItem('user', JSON.stringify(dbU));
            }
          } catch (err) {
            console.warn('Auth getMe warning:', err?.message);
          }
        }

        // Parallel fetch for memories, experiences, trips
        const [memRes, expRes, tripRes] = await Promise.all([
          memoriesApi.getMemories().catch(() => ({ data: { memories: [] } })),
          experiencesApi.getExperiences().catch(() => ({ data: { experiences: [] } })),
          token ? tripsApi.getTrips().catch(() => ({ data: { trips: [] } })) : Promise.resolve({ data: { trips: [] } }),
        ]);

        if (!active) return;

        // Process Memories
        const allMems = memRes?.data?.memories || memRes?.memories || [];
        const myMems = allMems.filter((m) => {
          const authId = m.user?._id || m.user;
          return currentUserId && authId && String(authId) === String(currentUserId);
        });
        setMemories(myMems.map((m) => ({
          id: m._id,
          title: m.title,
          description: m.description,
          location: m.experience?.location || m.location || 'Egypt',
          date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recent',
          platesCount: m.images?.length || 1,
          likes: m.likes?.length || 0,
          author: { name: m.user?.name || user.name, avatar: m.user?.image || user.image, badge: m.user?.badge },
          image: m.images?.[0] || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80',
        })));

        // Process Experiences
        const rawExps = expRes?.data?.experiences || expRes?.experiences || [];
        setRawExperiencesList(rawExps);
        if (rawExps.length > 0 && !memExperience) setMemExperience(rawExps[0]._id);

        setExperiences(rawExps
          .filter((e) => myMems.some((m) => String(m.experience?._id || m.experience) === String(e._id)))
          .map((e) => ({
            id: e._id,
            tag: e.category,
            tagColor: e.category === 'Cultural' ? 'bg-[#C7E7F8] text-[#006375]' : 'bg-[#FFDEA6] text-[#765400]',
            date: e.duration ? `${e.duration} Days Residency` : 'Curated',
            title: e.name,
            host: e.guide?.name || 'Local Guide',
            snippet: e.description,
            sector: e.location,
            coverImage: e.images?.[0],
          }))
        );

        // Process Trips Count
        const trips = tripRes?.data?.trips || tripRes?.trips || [];
        setTripsCount(trips.length);

      } catch (err) {
        console.warn('Profile background data sync:', err?.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfileData();
    return () => { active = false; };
  }, []);

  // 🌤️ Live Weather Sync for Selected City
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

  // Memory file selection handler
  const handleMemoryImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setCreateMemError('Please select a valid image (PNG, JPG, WebP).');
    if (file.size > 8 * 1024 * 1024) return setCreateMemError('Image size must be less than 8MB.');
    setMemImageFile(file);
    setMemImagePreview(URL.createObjectURL(file));
    setMemImageUrl('');
    setCreateMemError('');
  };

  // Memory creation submit
  const handleCreateMemorySubmit = async (e) => {
    e.preventDefault();
    setCreateMemError('');
    setCreateMemSuccess('');

    if (!memTitle.trim() || !memDesc.trim()) return setCreateMemError('Please fill in title and story reflections.');
    const expId = memExperience || rawExperiencesList[0]?._id;
    if (!expId) return setCreateMemError('Please select an associated sanctuary.');

    const finalImg = useUrlMode ? memImageUrl.trim() : memImagePreview;
    if (!memImageFile && !finalImg) return setCreateMemError('Please provide a photograph or image link.');

    try {
      setCreatingMemory(true);
      let payload;
      if (memImageFile) {
        payload = new FormData();
        payload.append('title', memTitle.trim());
        payload.append('description', memDesc.trim());
        payload.append('experience', expId);
        payload.append('image', memImageFile);
      } else {
        payload = { title: memTitle.trim(), description: memDesc.trim(), experience: expId, images: [finalImg] };
      }

      const created = await memoriesApi.createMemory(payload);
      const memObj = created?.data?.memory || created?.data || created;

      setMemories((prev) => [{
        id: memObj._id || Date.now().toString(),
        title: memTitle.trim(),
        description: memDesc.trim(),
        location: rawExperiencesList.find((ex) => ex._id === expId)?.location || 'Egypt',
        date: 'Just now',
        platesCount: 1,
        likes: 0,
        author: { name: user.name, avatar: user.image, badge: user.role },
        image: memObj.images?.[0] || finalImg,
      }, ...prev]);

      setCreateMemSuccess('Memory archived successfully!');
      setMemTitle(''); setMemDesc(''); setMemImageFile(null); setMemImagePreview(null);
      setTimeout(() => { setShowCreateMemory(false); setCreateMemSuccess(''); }, 1200);
    } catch (err) {
      setCreateMemError(err.message || 'Failed to archive memory.');
    } finally {
      setCreatingMemory(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="w-full flex-1">
        {/* 1. Hero & Atmospheric Destination Bar */}
        <ProfileHero
          selectedCity={selectedCity}
          tourismCities={TOURISM_CITIES}
          cityDropdownOpen={cityDropdownOpen}
          setCityDropdownOpen={setCityDropdownOpen}
          cityDropdownRef={cityDropdownRef}
          handleSelectCity={(c) => { setSelectedCity(c); localStorage.setItem('selected_tourism_city', c.id); setCityDropdownOpen(false); }}
          weatherLoading={weatherLoading}
          weatherData={weatherData}
          dossierNumber={user.dossierNumber}
        />

        {/* 2. Floating User Header */}
        <ProfileHeaderCard
          user={user}
          handleLogout={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); }}
        />

        {/* 3. Navigation Tabs & Share Action */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E7E2D7]">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id ? 'bg-[#006375] text-white shadow-xs' : 'text-[#446271] hover:text-[#1D1C15] hover:bg-[#F3EDE2]'
                  }`}
                >
                  {tab.id === 'memories' ? `Memories (${memories.length})` : tab.id === 'experiences' ? `Experiences Lived (${experiences.length})` : tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowCreateMemory((prev) => !prev);
                if (!showCreateMemory) setTimeout(() => createMemoryRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
              }}
              className="self-start sm:self-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus size={15} />
              <span>{showCreateMemory ? 'Close Creator' : 'Share a Memory'}</span>
            </button>
          </div>
        </div>

        {/* 4. Active Tab Content */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
          {loading && (
            <div className="p-4 bg-[#F3EDE2] text-[#006375] rounded-xl flex items-center gap-2 text-xs font-medium">
              <RefreshCw size={14} className="animate-spin" />
              <span>Syncing living ledger...</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-amber-50 text-amber-800 rounded-xl flex items-center gap-2 text-xs border border-amber-200">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          {/* Modal / Memory Creator */}
          <ProfileMemoryCreator
            createMemoryRef={createMemoryRef}
            showCreateMemory={showCreateMemory}
            setShowCreateMemory={setShowCreateMemory}
            handleCreateMemorySubmit={handleCreateMemorySubmit}
            createMemSuccess={createMemSuccess}
            createMemError={createMemError}
            rawExperiencesList={rawExperiencesList}
            memExperience={memExperience}
            setMemExperience={setMemExperience}
            memTitle={memTitle}
            setMemTitle={setMemTitle}
            useUrlMode={useUrlMode}
            setUseUrlMode={setUseUrlMode}
            memoryFileInputRef={memoryFileInputRef}
            handleMemoryImageChange={handleMemoryImageChange}
            memImagePreview={memImagePreview}
            setMemImageFile={setMemImageFile}
            setMemImagePreview={setMemImagePreview}
            memImageUrl={memImageUrl}
            setMemImageUrl={setMemImageUrl}
            memDesc={memDesc}
            setMemDesc={setMemDesc}
            memRating={memRating}
            setMemRating={setMemRating}
            memHoverRating={memHoverRating}
            setMemHoverRating={setMemHoverRating}
            creatingMemory={creatingMemory}
          />

          {activeTab === 'memories' ? (
            <ProfileMemoriesTab memories={memories} />
          ) : activeTab === 'experiences' ? (
            <ProfileExperiencesTab experiences={experiences} />
          ) : (
            <ProfileOverviewTab user={user} memories={memories} tripsCount={tripsCount} experiences={experiences} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
