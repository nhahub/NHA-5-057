const clsx = (...classes) => classes.filter(Boolean).join(' ');
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authApi, memoriesApi, experiencesApi, tripsApi, weatherApi } from '../services/api';
import { TOURISM_CITIES, getWeatherDescription } from '../data/tourismCities';

// Modular Profile Components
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

const Profile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Synchronously parse token & user from URL if arriving from Google OAuth redirect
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
  }

  // Active Egyptian Tourism Destination & Weather States
  const [selectedCity, setSelectedCity] = useState(() => {
    const cachedId = localStorage.getItem('selected_tourism_city') || 'alexandria';
    const found = TOURISM_CITIES.find((c) => c.id === cachedId);
    return found || TOURISM_CITIES[0];
  });
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const cityDropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (city) => {
    setSelectedCity(city);
    localStorage.setItem('selected_tourism_city', city.id);
    setCityDropdownOpen(false);
  };

  // Real-time Weather Data from Open-Meteo
  const [weatherData, setWeatherData] = useState({
    coords: "31°12'N 29°54'E",
    locationName: "Alexandria",
    temp: null,
    condition: "Loading weather...",
    code: 0,
    wind: null,
  });

  // Database States - Instantly initialized from cached user or OAuth payload
  const [user, setUser] = useState(() => {
    try {
      const raw = oauthUser ? decodeURIComponent(oauthUser) : localStorage.getItem('user');
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return {
          name: parsed.name,
          email: parsed.email,
          role: parsed.badge || 'Verified Slow Voyager',
          location: parsed.location || '',
          joined: parsed.createdAt
            ? `Voyager since ${new Date(parsed.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
            : 'Voyager since Nov 2026',
          bio: parsed.bio || '',
          image: parsed.image || null,
          dossierNumber: parsed.dossierNumber,
        };
      }
    } catch {
      // fallback
    }
  });

  const [memories, setMemories] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [rawExperiencesList, setRawExperiencesList] = useState([]);
  const [tripsCount, setTripsCount] = useState(0);

  // In-profile Memory Creation States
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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // ========================================================
  // 🔄 Fetch Real Data from MongoDB Database via APIs
  // ========================================================
  useEffect(() => {
    const fetchDatabaseData = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem('token');
        let currentUserId = null;

        if (token) {
          try {
            const meRes = await authApi.getMe();
            const dbUser = meRes?.data?.user;
            if (dbUser) {
              currentUserId = dbUser._id;
              setUser({
                name: dbUser.name,
                email: dbUser.email,
                role: dbUser.badge,
                location: dbUser.location || '',
                joined: dbUser.createdAt
                  ? `Voyager since ${new Date(dbUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
                  : 'Voyager since Nov 2026',
                bio: dbUser.bio || '',
                image: dbUser.image || null,
                dossierNumber: dbUser.dossierNumber || 'VOYAGER DOSSIER #09-6645',
              });
              localStorage.setItem('user', JSON.stringify(dbUser));
            }
          } catch (err) {
            console.warn('Failed to fetch from /api/auth/me:', err);
          }
        }

        // 2. Fetch User's Memories from MongoDB
        const memoriesRes = await memoriesApi.getMemories();
        const allMemories = memoriesRes?.data?.memories || memoriesRes?.data || [];

        const myMemories = allMemories.filter((m) => {
          const authorId = m.user?._id || m.user || m.author?._id || m.author;
          return currentUserId && authorId && String(authorId) === String(currentUserId);
        });

        const formattedMemories = myMemories.map((m) => ({
          id: m._id,
          title: m.title,
          description: m.description,
          location: m.experience?.location || m.location || 'Siwa Oasis, Western Desert',
          date: m.createdAt
            ? new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            : 'Oct 2026',
          platesCount: m.images?.length || 1,
          likes: m.likes?.length || 0,
          author: {
            name: m.user?.name || user.name || 'Explorer',
            avatar: m.user?.image || user.image,
            badge: m.user?.badge || 'Verified Slow Voyager',
            level: '600',
          },
          image: m.images?.[0] || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80',
        }));

        setMemories(formattedMemories);

        // 3. Fetch Experiences
        const experiencesRes = await experiencesApi.getExperiences();
        const rawExperiences = experiencesRes?.data?.experiences || experiencesRes?.data || [];
        setRawExperiencesList(rawExperiences);

        if (rawExperiences.length > 0 && !memExperience) {
          setMemExperience(rawExperiences[0]._id);
        }

        const formattedExperiences = rawExperiences
          .filter((e) => {
            return myMemories.some(
              (m) => String(m.experience?._id || m.experience) === String(e._id)
            );
          })
          .map((e) => ({
            id: e._id,
            tag: e.category,
            tagColor: e.category === 'Cultural' ? 'bg-[#C7E7F8] text-[#006375]' : 'bg-[#FFDEA6] text-[#765400]',
            date: e.duration ? `${e.duration} Days Residency` : '4 Days Residency',
            title: e.name,
            host: e.guide?.name,
            snippet: e.description,
            sector: e.location,
            coverImage: e.images?.[0],
          }));
        setExperiences(formattedExperiences);

        // 4. Fetch User's Trips from MongoDB
        if (token) {
          try {
            const tripsRes = await tripsApi.getTrips();
            const realTripsCount = tripsRes?.results !== undefined
              ? tripsRes.results
              : (tripsRes?.data?.trips?.length || 0);
            setTripsCount(realTripsCount);
          } catch {
            setTripsCount(0);
          }
        } else {
          setTripsCount(0);
        }

      } catch (err) {
        console.warn('Profile background data sync:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDatabaseData();
  }, []);

  // ========================================================
  // 🌤️ Fetch Real-Time Weather for Selected Tourism City
  // ========================================================
  useEffect(() => {
    let isMounted = true;

    const fetchLiveWeather = async () => {
      try {
        setWeatherLoading(true);
        let liveData = null;

        // Try backend weather proxy first
        try {
          const res = await weatherApi.getWeather({ lat: selectedCity.lat, lon: selectedCity.lon });
          if (res?.data) liveData = res.data;
        } catch {
          // Direct Open-Meteo fallback
          const direct = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current=temperature_2m,weather_code,wind_speed_10m`
          );
          if (direct.ok) {
            const json = await direct.json();
            if (json?.current) {
              liveData = {
                temp: Math.round(json.current.temperature_2m),
                code: json.current.weather_code || 0,
                wind: Math.round(json.current.wind_speed_10m || 6),
              };
            }
          }
        }

        if (liveData && isMounted) {
          setWeatherData({
            coords: selectedCity.coords,
            locationName: selectedCity.name,
            temp: liveData.temp !== undefined ? liveData.temp : 21,
            condition: getWeatherDescription(liveData.code || 0),
            code: liveData.code || 0,
            wind: liveData.wind || 6,
          });
        }
      } catch {
        if (isMounted) {
          setWeatherData((prev) => ({
            ...prev,
            temp: 21,
            condition: 'Clear Sky',
          }));
        }
      } finally {
        if (isMounted) setWeatherLoading(false);
      }
    };

    fetchLiveWeather();
    const weatherTimer = setInterval(fetchLiveWeather, 15 * 60 * 1000);
    return () => {
      isMounted = false;
      clearInterval(weatherTimer);
    };
  }, [selectedCity]);

  // ========================================================
  // 📸 Memory Creation Handlers
  // ========================================================
  const handleMemoryImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setCreateMemError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setCreateMemError('Image size must be less than 8MB.');
      return;
    }

    setMemImageFile(file);
    setMemImagePreview(URL.createObjectURL(file));
    setMemImageUrl('');
    setCreateMemError('');
  };

  const handleCreateMemorySubmit = async (e) => {
    e.preventDefault();
    setCreateMemError('');
    setCreateMemSuccess('');

    if (!memTitle.trim()) {
      setCreateMemError('Please enter a descriptive title for this memory.');
      return;
    }

    if (!memDesc.trim() || memDesc.trim().length < 10) {
      setCreateMemError('Please write at least 10 characters describing your experience.');
      return;
    }

    const expId = memExperience || rawExperiencesList[0]?._id;
    if (!expId) {
      setCreateMemError('Please select an associated sanctuary or experience.');
      return;
    }

    const finalImage = useUrlMode ? memImageUrl.trim() : memImagePreview;
    if (!memImageFile && !finalImage) {
      setCreateMemError('Please upload a visual plate (photo) or provide an image link.');
      return;
    }

    try {
      setCreatingMemory(true);

      let createdMemory;
      if (memImageFile) {
        const formData = new FormData();
        formData.append('title', memTitle.trim());
        formData.append('description', memDesc.trim());
        formData.append('experience', expId);
        formData.append('image', memImageFile);
        createdMemory = await memoriesApi.createMemory(formData);
      } else {
        createdMemory = await memoriesApi.createMemory({
          title: memTitle.trim(),
          description: memDesc.trim(),
          experience: expId,
          images: [finalImage],
        });
      }

      const memData = createdMemory?.data?.memory || createdMemory?.data || createdMemory;
      const matchedExp = rawExperiencesList.find((ex) => ex._id === expId);

      const newMemoryObj = {
        id: memData._id || Date.now().toString(),
        title: memTitle.trim(),
        description: memDesc.trim(),
        location: matchedExp?.location || 'Sanctuary, Egypt',
        date: 'Just now',
        platesCount: 1,
        likes: 0,
        author: {
          name: user.name,
          avatar: user.image,
          badge: user.role,
          level: '600',
        },
        image: memData.images?.[0] || finalImage,
      };

      setMemories((prev) => [newMemoryObj, ...prev]);
      setCreateMemSuccess('Sacred memory archived successfully to your profile!');

      setMemTitle('');
      setMemDesc('');
      setMemImageFile(null);
      setMemImagePreview(null);
      setMemImageUrl('');
      if (memoryFileInputRef.current) memoryFileInputRef.current.value = '';

      setTimeout(() => {
        setShowCreateMemory(false);
        setCreateMemSuccess('');
      }, 1500);

    } catch (err) {
      console.error('Failed to create memory:', err);
      setCreateMemError(err.message || 'Failed to archive memory. Please verify your connection.');
    } finally {
      setCreatingMemory(false);
    }
  };

  return (
    <div className={clsx('min-h-screen', 'bg-[#FFF9EE]', 'flex', 'flex-col', 'justify-between', 'font-sans', 'selection:bg-[#006375]', 'selection:text-white')}>
      <Navbar />

      <main className={clsx('w-full', 'flex-1')}>
        {/* 1. Hero Cover Banner & Voyager Meta with Live Weather */}
        <ProfileHero
          selectedCity={selectedCity}
          tourismCities={TOURISM_CITIES}
          cityDropdownOpen={cityDropdownOpen}
          setCityDropdownOpen={setCityDropdownOpen}
          cityDropdownRef={cityDropdownRef}
          handleSelectCity={handleSelectCity}
          weatherLoading={weatherLoading}
          weatherData={weatherData}
          dossierNumber={user.dossierNumber}
        />

        {/* 2. Floating White Profile Card */}
        <ProfileHeaderCard
          user={user}
          handleLogout={handleLogout}
        />

        {/* 3. Tabs Navigation & Share Memory Button */}
        <div className={clsx('max-w-[1280px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'pt-8', 'pb-4')}>
          <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-center', 'justify-between', 'gap-4', 'pb-2', 'border-b', 'border-[#E7E2D7]')}>
            <div className={clsx('flex', 'items-center', 'gap-2', 'overflow-x-auto', 'pb-2', 'sm:pb-0', 'scrollbar-none')}>
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${activeTab === tab.id
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'bg-transparent text-[#446271] hover:text-[#1D1C15] hover:bg-[#F3EDE2]'
                    }`}
                >
                  {tab.id === 'memories' ? `Memories (${memories.length})` :
                    tab.id === 'experiences' ? `Experiences Lived (${experiences.length})` :
                      tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowCreateMemory((prev) => !prev);
                if (!showCreateMemory) {
                  setTimeout(() => {
                    createMemoryRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }
              }}
              className={clsx('self-start', 'sm:self-auto', 'px-5', 'py-2.5', 'bg-[#006375]', 'hover:bg-[#004f5e]', 'text-white', 'text-xs', 'font-semibold', 'rounded-full', 'shadow-xs', 'transition-all', 'inline-flex', 'items-center', 'gap-2', 'cursor-pointer')}
            >
              <Plus size={15} />
              <span>{showCreateMemory ? 'Close Creator' : 'Share a Memory'}</span>
            </button>
          </div>
        </div>

        {/* 4. Main Content Container (Tabs & Sub-components) */}
        <div className={clsx('max-w-[1280px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-6', 'space-y-12')}>
          {loading && (
            <div className={clsx('p-4', 'bg-[#F3EDE2]', 'text-[#006375]', 'rounded-xl', 'flex', 'items-center', 'gap-2', 'text-xs', 'font-medium')}>
              <RefreshCw size={14} className="animate-spin" />
              <span>Syncing data in real-time from MongoDB database...</span>
            </div>
          )}

          {error && (
            <div className={clsx('p-4', 'bg-amber-50', 'text-amber-800', 'rounded-xl', 'flex', 'items-center', 'gap-2', 'text-xs', 'border', 'border-amber-200')}>
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}

          {/* In-Profile Memory Creation Modal / Form */}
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

          {/* Tab Content Display */}
          {activeTab === 'memories' ? (
            <ProfileMemoriesTab memories={memories} />
          ) : activeTab === 'experiences' ? (
            <ProfileExperiencesTab experiences={experiences} />
          ) : (
            <ProfileOverviewTab
              user={user}
              memories={memories}
              tripsCount={tripsCount}
              experiences={experiences}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
