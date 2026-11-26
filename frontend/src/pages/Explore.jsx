import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Compass, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ExperienceCard from '../components/ExperienceCard';
import MoodSelector from '../components/MoodSelector';
import FilterBar from '../components/FilterBar';
import MapPreview from '../components/MapPreview';
import MemoryCard from '../components/MemoryCard';
import api, { experiencesApi, memoriesApi } from '../services/api';
import { formatExperienceDuration, getExperienceDurationDays } from '../utils/experienceDuration';

const CITY_COORDINATES = {
  cairo: { lat: 30.0444, lng: 31.2357 },
  giza: { lat: 29.9792, lng: 31.1342 },
  luxor: { lat: 25.6872, lng: 32.6396 },
  aswan: { lat: 24.0889, lng: 32.8998 },
  alexandria: { lat: 31.2001, lng: 29.9187 },
  siwa: { lat: 29.2032, lng: 25.5195 },
  dahab: { lat: 28.5097, lng: 34.5135 },
  'sharm el sheikh': { lat: 27.9158, lng: 34.3299 },
  'marsa alam': { lat: 25.0676, lng: 34.8790 },
  fayoum: { lat: 29.3084, lng: 30.8428 },
};

export default function Explore() {
  const navigate = useNavigate();
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [experiencePage, setExperiencePage] = useState(1);
  const [experiencePages, setExperiencePages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);
  const [filters, setFilters] = useState({
    location: 'Egypt Wide',
    budget: null,
    duration: null,
    style: 'Couple',
  });

  // 🔄 Fetch 100% Real Live Data from MongoDB
  useEffect(() => {
    let isMounted = true;
    const fetchLiveData = async () => {
      setLoading(true);
      try {
        const [expRes, memRes] = await Promise.all([
          experiencesApi.getExperiences({ page: 1, limit: 50 }),
          memoriesApi.getMemories({ page: 1, limit: 8 }),
        ]);

        if (isMounted) {
          const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
          const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
          setExperiences(Array.isArray(expList) ? expList : (expRes?.data?.data?.experiences || []));
          setMemories(Array.isArray(memList) ? memList : (memRes?.data?.data?.memories || []));
          setExperiencePage(Number(expRes?.page) || 1);
          setExperiencePages(Number(expRes?.totalPages) || 1);
        }
      } catch (err) {
        console.warn('Failed to load MongoDB data in Explore:', err?.message);
        if (isMounted) {
          setExperiences([]);
          setMemories([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLiveData();
    return () => { isMounted = false; };
  }, []);

  const loadMoreExperiences = async () => {
    if (loadingMore || experiencePage >= experiencePages) return;
    setLoadingMore(true);
    try {
      const nextPage = experiencePage + 1;
      const response = await experiencesApi.getExperiences({ page: nextPage, limit: 50 });
      const next = response?.data?.experiences || [];
      setExperiences((current) => {
        const ids = new Set(current.map((item) => String(item._id || item.id)));
        return [...current, ...next.filter((item) => !ids.has(String(item._id || item.id)))];
      });
      setExperiencePage(Number(response?.page) || nextPage);
      setExperiencePages(Number(response?.totalPages) || experiencePages);
    } catch (error) {
      console.error('Could not load more experiences:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  // 🔍 Filter live MongoDB experiences
  const filteredExperiences = useMemo(() => {
    return experiences.filter((exp) => {
      const title = (exp.name || exp.title || '').toLowerCase();
      const location = (exp.location || '').toLowerCase();
      const desc = (exp.description || '').toLowerCase();
      const expCat = (exp.category || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          title.includes(q) ||
          location.includes(q) ||
          desc.includes(q) ||
          expCat.includes(q) ||
          moods.some((m) => m.includes(q));
        if (!matchesQuery) return false;
      }

      // Mood filter
      if (selectedMood) {
        const target = selectedMood.toLowerCase().trim();
        const matchesMood =
          expCat.includes(target) ||
          target.includes(expCat) ||
          moods.some((m) => {
            const norm = m.toLowerCase().trim();
            return norm.includes(target) || target.includes(norm);
          });
        if (!matchesMood) return false;
      }

      // Location filter
      if (filters.location && filters.location !== 'Egypt Wide') {
        const selectedLocation = filters.location.toLowerCase();
        if (!(exp.governorate || location).toLowerCase().includes(selectedLocation)) {
          return false;
        }
      }

      // Budget filter
      if (filters.budget && exp.price > filters.budget) {
        return false;
      }

      const durationDays = getExperienceDurationDays(exp);
      if (filters.duration === '1 Day' && durationDays !== 1) return false;
      if (filters.duration === '2-3 Days' && !(durationDays >= 2 && durationDays <= 3)) return false;
      if (filters.duration === '4+ Days' && !(durationDays >= 4)) return false;

      return true;
    });
  }, [experiences, searchQuery, selectedMood, filters]);

  // Derive pins for map from real database experiences
  const mapPins = useMemo(() => {
    return experiences
      .map((exp) => {
        const locKey = Object.keys(CITY_COORDINATES).find((city) =>
          (exp.city || exp.location || '').toLowerCase().includes(city)
        );
        const hasCoordinates = Number.isFinite(Number(exp.coordinates?.lat)) && Number.isFinite(Number(exp.coordinates?.lng));
        if (!hasCoordinates && !locKey) return null;
        const coords = hasCoordinates ? exp.coordinates : CITY_COORDINATES[locKey];
        return {
          id: exp._id || exp.id,
          name: exp.name || exp.title || exp.location,
          match: `${exp.rating ? (exp.rating * 20).toFixed(0) : 95}% Match`,
          type: exp.category || 'Heritage & Oasis',
          lat: Number(coords.lat),
          lng: Number(coords.lng),
          title: exp.name || exp.title,
          price: exp.price,
          duration: formatExperienceDuration(exp),
          image: exp.images?.[0] || '/hero-pyramids.jpg',
        };
      })
      .filter(Boolean);
  }, [experiences]);

  const madeForYouExperiences = filteredExperiences.slice(0, 3);
  const trendingExperiences = filteredExperiences.slice(3, 5);

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#1D1C15] selection:bg-[#006375] selection:text-white flex flex-col justify-between font-sans">
      <Navbar />

      {/* Main Container */}
      <div className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-12 md:gap-16">
        
        {/* Discovery Header & Filter Architecture */}
        <section className="flex flex-col gap-6 pt-2">
          {/* Context & Editorial Breadcrumb */}
          <div className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="text-[#765400] tracking-[1.2px] uppercase">EXPLORE EGYPT</span>
            <span className="text-[#bec8cc]">•</span>
            <span className="text-[#3e484c] tracking-[0.48px]">Curated Sanctuaries</span>
          </div>

          {/* Main Headline */}
          <div className="flex flex-col gap-2 max-w-[850px]">
            <h1 className="text-[36px] sm:text-[46px] md:text-[54px] font-bold tracking-tight text-[#1D1C15] leading-[1.1]">
              What do you want to{' '}
              <span className="font-serif italic font-normal text-[#006375]">
                experience?
              </span>
            </h1>
            <p className="text-[#3e484c] text-[16px] md:text-[18px] leading-[28px]">
              Egypt told through living oral histories, verified quiet corners, and authentic local hosts.
            </p>
          </div>

          {/* Search Input Console */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white rounded-[16px] p-2 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex items-center gap-2 transition-shadow focus-within:shadow-[0px_10px_35px_-4px_rgba(0,99,117,0.15)]"
          >
            <div className="flex-1 flex items-center pl-4 gap-3">
              <Search className="w-5 h-5 text-[#3e484c]/60 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by city, temple, mood (e.g. Luxor, Sunset, Felucca, Silence)..."
                className="w-full bg-transparent border-none outline-none text-[#1D1C15] text-[14px] md:text-[15px] placeholder-[#8a857c]"
              />
            </div>

            <button
              type="submit"
              className="bg-[#006375] hover:bg-[#004f5e] text-white text-[14px] font-semibold px-6 py-3 rounded-[12px] transition-colors shrink-0 shadow-xs cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Curated Mood Palette */}
          <MoodSelector
            selectedMood={selectedMood}
            onSelectMood={(mood) => setSelectedMood(mood)}
            onClear={() => setSelectedMood(null)}
          />

          {/* Secondary Filter Toolbar */}
          <FilterBar filters={filters} onFilterChange={handleFilterChange} />
        </section>

        {/* Section 01: 'MADE FOR YOU' (Live Experiences from Database) */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#936C17]" />
                <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight">
                  Curated For You
                </h2>
              </div>
              <p className="text-[#3e484c] text-[15px] mt-0.5">
                Showing {filteredExperiences.length} authentic experience{filteredExperiences.length === 1 ? '' : 's'}
                {selectedMood ? ` matching mood "${selectedMood}"` : ''}.
              </p>
            </div>

            {filteredExperiences.length > 0 && (
              <Link
                to="/search"
                className="text-[#006375] hover:text-[#004f5e] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <span>View search console</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="p-12 text-center bg-white/80 rounded-[20px] border border-[#ede8dd] flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-semibold text-[#006375] uppercase tracking-wider">
                Loading experiences...
              </span>
            </div>
          ) : filteredExperiences.length > 0 ? (
            /* 3-Column Experience Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExperiences.map((exp) => (
                <ExperienceCard key={exp._id || exp.id} experience={exp} />
              ))}
            </div>
          ) : (
            /* Clean Empty State */
            <div className="bg-white rounded-[20px] p-10 md:p-14 text-center border border-[#ede8dd] shadow-2xs flex flex-col items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#f3ede2] text-[#006375] flex items-center justify-center border border-[#ede8dd]">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#1D1C15]">
                No Experiences Found
              </h3>
              <p className="text-[#6e797c] text-sm max-w-md leading-relaxed">
                No experiences match your search criteria. Try adjusting your filters or resetting your search to explore all available journeys.
              </p>
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMood(null);
                    setSearchQuery('');
                    setFilters({ location: 'Egypt Wide', budget: null, duration: null, style: 'Couple' });
                  }}
                  className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
          {!loading && experiencePage < experiencePages && (
            <div className="text-center">
              <button type="button" onClick={loadMoreExperiences} disabled={loadingMore} className="rounded-full border border-[#006375] px-5 py-2.5 text-sm font-semibold text-[#006375] disabled:opacity-60">
                {loadingMore ? 'Loading…' : 'Load more experiences'}
              </button>
            </div>
          )}
        </section>

        {/* Section 02: Trending Experiences (Only if available in database) */}
        {trendingExperiences.length > 0 && (
          <section className="flex flex-col gap-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[#006375] text-[12px] font-bold tracking-[1.2px] uppercase">
                  CURATOR'S LEDGER
                </span>
                <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">
                  Trending Off-Path Journeys
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7">
                <ExperienceCard experience={trendingExperiences[0]} layout="editorial-wide" />
              </div>
              {trendingExperiences[1] && (
                <div className="lg:col-span-5">
                  <ExperienceCard experience={trendingExperiences[1]} layout="editorial-tall" />
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 03: Topographic Map (Interactive from Database Coordinates) */}
        <MapPreview experiences={filteredExperiences} />

        {/* Section 04: Real Memories Feed (Live from Database) */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[#936C17] text-[12px] font-bold tracking-[1.2px] uppercase">
                COMMUNITY CHRONICLES
              </span>
              <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">
                Real Memories from Travelers
              </h2>
            </div>

            <Link
              to="/memories"
              className="text-[#006375] hover:text-[#004f5e] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Read all traveler stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {memories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {memories.slice(0, 4).map((memory) => (
                <MemoryCard key={memory._id || memory.id} memory={memory} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] p-8 text-center border border-[#ede8dd] shadow-2xs space-y-2">
              <p className="text-sm font-semibold text-[#1D1C15]">No memories published yet</p>
              <p className="text-xs text-[#767367]">
                Be the first voyager to immortalize an authentic Egyptian memory.
              </p>
              <Link
                to="/create-memory"
                className="inline-block mt-2 px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl hover:bg-[#004f5e] transition-colors"
              >
                + Share a Memory
              </Link>
            </div>
          )}
        </section>

        {/* Section 05: Looking for a Custom Story Fallback Banner */}
        <section className="bg-[#ede8dd] rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#e7e2d7] shadow-sm">
          <div className="flex items-center gap-4 max-w-[620px]">
            <div className="w-12 h-12 rounded-[16px] bg-[#ffdea6] text-[#765400] flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-6 h-6 text-[#765400]" />
            </div>
            <div>
              <h3 className="text-[#1D1C15] text-[18px] md:text-[20px] font-semibold">
                Looking for an unlisted custom story?
              </h3>
              <p className="text-[#3e484c] text-[14px] md:text-[15px] mt-1 leading-[22px]">
                Our curated archive updates in real-time as guides and voyagers record verified experiences across Egypt.
              </p>
            </div>
          </div>

          <Link
            to="/trips"
            className="bg-[#1D1C15] hover:bg-black text-[#FFF9EE] text-[14px] font-semibold px-6 py-3.5 rounded-[12px] transition-colors shrink-0 shadow-sm"
          >
            Plan in Trip Itineraries
          </Link>
        </section>

      </div>
      <Footer />
    </div>
  );
}
