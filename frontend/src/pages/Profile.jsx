import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { memoriesApi, experiencesApi, tripsApi, weatherApi } from '../services/api';
import { TOURISM_CITIES, getWeatherDescription } from '../data/tourismCities';
import ProfileHero from '../components/profile/ProfileHero';
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import ProfileMemoryCreator from '../components/profile/ProfileMemoryCreator';
import ProfileOverviewTab from '../components/profile/ProfileOverviewTab';
import ProfileMemoriesTab from '../components/profile/ProfileMemoriesTab';
import ProfileExperiencesTab from '../components/profile/ProfileExperiencesTab';
import { savedManager } from '../services/savedManager';

const TABS = [
  { id: 'overview', label: 'Overview & Highlights' },
  { id: 'memories', label: 'Memories' },
  { id: 'experiences', label: 'Experiences Lived' },
  { id: 'saved', label: 'Saved Sanctuaries' },
];

export default function Profile() {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();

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
    role: authUser?.role === 'admin' ? 'Administrator' : (authUser?.badge || 'Verified Slow Voyager'),
    isAdmin: authUser?.role === 'admin',
    location: authUser?.location || '',
    joined: authUser?.createdAt
      ? `Voyager since ${new Date(authUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
      : 'Voyager since Nov 2026',
    bio: authUser?.bio || '',
    image: authUser?.image || null,
    dossierNumber: authUser?.dossierNumber || 'VOYAGER DOSSIER #09-6645',
  };

  // Profile collections
  const [memories, setMemories] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [rawExperiencesList, setRawExperiencesList] = useState([]);
  const [tripsCount, setTripsCount] = useState(0);
  const [savedExperiences, setSavedExperiences] = useState(() => savedManager.getSavedExperiences());

  useEffect(() => {
    const handleSaved = () => setSavedExperiences(savedManager.getSavedExperiences());
    window.addEventListener('echo:saved-changed', handleSaved);
    return () => window.removeEventListener('echo:saved-changed', handleSaved);
  }, []);

  // Memory Creator modal state
  const [showCreateMemory, setShowCreateMemory] = useState(false);
  const createMemoryRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // 🔄 Fetch Collections (Memories, Experiences, Trips)
  useEffect(() => {
    let active = true;
    const loadProfileData = async () => {
      try {
        setLoading(true);
        const currentUserId = authUser?._id;

        const [memRes, expRes, tripRes] = await Promise.all([
          memoriesApi.getMemories().catch(() => ({ data: { memories: [] } })),
          experiencesApi.getExperiences().catch(() => ({ data: { experiences: [] } })),
          tripsApi.getTrips().catch(() => ({ data: { trips: [] } })),
        ]);

        if (!active) return;

        // Process Memories
        const allMems = memRes?.data?.memories || memRes?.memories || [];
        const myMems = allMems.filter((m) => {
          const authId = m.user?._id || m.user;
          return currentUserId && authId && String(authId) === String(currentUserId);
        });

        setMemories(
          myMems.map((m) => ({
            id: m._id,
            title: m.title,
            description: m.description,
            location: m.experience?.location || m.location || 'Egypt',
            date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recent',
            platesCount: m.images?.length || 1,
            likes: m.likes?.length || 0,
            author: { name: m.user?.name || profileUser.name, avatar: m.user?.image || profileUser.image, badge: m.user?.badge },
            image: m.images?.[0] || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80',
          }))
        );

        // Process Experiences
        const rawExps = expRes?.data?.experiences || expRes?.experiences || [];
        setRawExperiencesList(rawExps);

        setExperiences(
          rawExps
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
        if (active) setError(err.message || 'Failed to sync profile archive.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfileData();
    return () => { active = false; };
  }, [authUser]);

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
          const direct = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current=temperature_2m,weather_code,wind_speed_10m`
          );
          if (direct.ok) {
            const json = await direct.json();
            if (json?.current) {
              resData = { temp: Math.round(json.current.temperature_2m), code: json.current.weather_code, wind: Math.round(json.current.wind_speed_10m) };
            }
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <MainLayout>
      {/* 1. Hero & Atmospheric Destination Bar */}
      <ProfileHero
        selectedCity={selectedCity}
        tourismCities={TOURISM_CITIES}
        cityDropdownOpen={cityDropdownOpen}
        setCityDropdownOpen={setCityDropdownOpen}
        cityDropdownRef={cityDropdownRef}
        handleSelectCity={(c) => {
          setSelectedCity(c);
          localStorage.setItem('selected_tourism_city', c.id);
          setCityDropdownOpen(false);
        }}
        weatherLoading={weatherLoading}
        weatherData={weatherData}
        dossierNumber={profileUser.dossierNumber}
      />

      {/* 2. Floating User Header */}
      <ProfileHeaderCard user={profileUser} handleLogout={handleLogout} />

      {/* 3. Navigation Tabs & Share Action */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E7E2D7]">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'text-[#446271] hover:text-[#1D1C15] hover:bg-[#F3EDE2]'
                }`}
              >
                {tab.id === 'memories'
                  ? `Memories (${memories.length})`
                  : tab.id === 'experiences'
                  ? `Experiences Lived (${experiences.length})`
                  : tab.id === 'saved'
                  ? `Saved (${savedExperiences.length})`
                  : tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowCreateMemory((prev) => !prev);
              if (!showCreateMemory) {
                setTimeout(() => createMemoryRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
              }
            }}
            className="self-start sm:self-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus size={15} />
            <span>{showCreateMemory ? 'Close Creator' : 'Share a Memory'}</span>
          </button>
        </div>
      </div>

      {/* 4. Active Tab Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 w-full">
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
          rawExperiencesList={rawExperiencesList}
          user={profileUser}
          onMemoryCreated={(newMem) => setMemories((prev) => [newMem, ...prev])}
        />

        {activeTab === 'memories' ? (
          <ProfileMemoriesTab memories={memories} />
        ) : activeTab === 'experiences' ? (
          <ProfileExperiencesTab experiences={experiences} />
        ) : activeTab === 'saved' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E2D7]">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#1D1C15]">Your Preserved Sanctuaries</h3>
                <p className="text-xs text-[#446271]">Bookmarked journeys stored in your personal explorer ledger.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/saved')}
                className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                View Full Saved Page →
              </button>
            </div>
            {savedExperiences.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedExperiences.map((exp) => (
                  <div key={exp._id || exp.id} className="bg-white rounded-2xl border border-[#EFE8DA] p-4 flex flex-col justify-between hover:shadow-md transition-all group">
                    <div className="h-40 overflow-hidden rounded-xl mb-3 bg-[#F5EFE6]">
                      <img src={exp.images?.[0] || exp.image} alt={exp.name || exp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#936C17] uppercase">{exp.category}</span>
                      <h4 className="font-serif font-bold text-[#1D1C15] mt-1 group-hover:text-[#006375] transition-colors">{exp.name || exp.title}</h4>
                      <p className="text-xs text-[#626053] line-clamp-2 mt-1">{exp.description}</p>
                    </div>
                    <div className="pt-3 border-t border-[#EFE8DA] mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#006375]">{Number(exp.price).toLocaleString()} EGP</span>
                      <button onClick={() => navigate(`/experiences/${exp._id || exp.id}`)} className="text-xs font-semibold text-[#006375] hover:underline cursor-pointer">
                        Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-3xl border border-[#EFE8DA] space-y-3">
                <p className="text-xs text-[#767367]">No saved sanctuaries in your ledger yet.</p>
                <button onClick={() => navigate('/experiences')} className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl cursor-pointer">
                  Explore Sanctuaries
                </button>
              </div>
            )}
          </div>
        ) : (
          <ProfileOverviewTab user={profileUser} memories={memories} tripsCount={tripsCount} experiences={experiences} />
        )}
      </div>
    </MainLayout>
  );
}
