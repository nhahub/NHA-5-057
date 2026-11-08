import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Compass, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ExperienceCard from '../components/ExperienceCard';
import MoodSelector from '../components/MoodSelector';
import FilterBar from '../components/FilterBar';
import MapPreview from '../components/MapPreview';
import MemoryCard from '../components/MemoryCard';
import { EXPERIENCES, REAL_MEMORIES } from '../data/experiencesData';

export default function Explore() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Experiences');
  const [selectedMood, setSelectedMood] = useState(null);
  const [filters, setFilters] = useState({
    location: 'Egypt Wide',
    budget: null,
    duration: null,
    match: null,
    style: 'Couple',
  });

  const categories = [
    { name: 'All Experiences', count: 184 },
    { name: 'Real Memories', count: null },
    { name: 'Destinations', count: null },
    { name: 'Travelers & Guides', count: null },
  ];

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

  // Filter experiences
  const filteredExperiences = useMemo(() => {
    return EXPERIENCES.filter((exp) => {
      // Mood filter
      if (selectedMood && !exp.moodTags.some((tag) => tag.toLowerCase().includes(selectedMood.toLowerCase()))) {
        return false;
      }
      // Location filter
      if (filters.location && filters.location !== 'Egypt Wide') {
        if (!exp.location.toLowerCase().includes(filters.location.toLowerCase()) &&
            !exp.governorate.toLowerCase().includes(filters.location.toLowerCase())) {
          return false;
        }
      }
      // Budget filter
      if (filters.budget && exp.price > filters.budget) {
        return false;
      }
      // Match filter
      if (filters.match && exp.matchPercentage < filters.match) {
        return false;
      }
      return true;
    });
  }, [selectedMood, filters]);

  const madeForYouExperiences = filteredExperiences.slice(0, 3);
  const trendingExperiences = EXPERIENCES.slice(3, 5);

  return (
    <div className="min-h-screen bg-[#fff9ee] text-[#1d1c15] selection:bg-[#ffdea6] flex flex-col justify-between font-sans">
      <Navbar />
      {/* Main Container */}
      <div className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-12 md:gap-16">
        
        {/* Discovery Header & Filter Architecture */}
        <section className="flex flex-col gap-6 pt-2">
          {/* Context & Editorial Breadcrumb */}
          <div className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="text-[#765400] tracking-[1.2px] uppercase">EXPLORE EGYPT</span>
            <span className="text-[#bec8cc]">•</span>
            <span className="text-[#3e484c] tracking-[0.48px]">Seasonal highlights</span>
          </div>

          {/* Main Headline */}
          <div className="flex flex-col gap-2 max-w-[850px]">
            <h1 className="text-[36px] sm:text-[46px] md:text-[54px] font-bold tracking-tight text-[#1d1c15] leading-[1.1]">
              What do you want to{' '}
              <span className="font-serif italic font-normal text-[#147d92]">
                experience?
              </span>
            </h1>
            <p className="text-[#3e484c] text-[16px] md:text-[18px] leading-[28px]">
              Egypt told through living oral histories, verified quiet corners, and authentic local hosts.
            </p>
          </div>

          {/* Search Input Console (Matching Figma #1:1375) */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white rounded-[16px] p-2 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex items-center gap-2 transition-shadow focus-within:shadow-[0px_10px_35px_-4px_rgba(20,125,146,0.15)]"
          >
            <div className="flex-1 flex items-center pl-4 gap-3">
              <Search className="w-5 h-5 text-[#3e484c]/60 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories, experiences, or places (e.g. Dahab stargazing, Cairo hidden alleys)..."
                className="w-full bg-transparent text-[#1d1c15] placeholder-[#3e484c]/60 text-[15px] md:text-[16px] py-3 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-[#147d92] hover:bg-[#0e6374] text-white font-semibold text-[14px] px-6 md:px-8 py-3.5 rounded-[12px] shadow-[0px_4px_8px_rgba(20,125,146,0.25)] flex items-center gap-2 transition-all shrink-0 active:scale-95"
            >
              <Compass className="w-4 h-4" />
              <span>Find Journey</span>
            </button>
          </form>

          {/* Category Navigation Toggles */}
          <div className="border-b border-[#ede8dd] flex items-center gap-6 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`pb-2.5 px-1 text-[14px] font-semibold flex items-center gap-2 whitespace-nowrap transition-all border-b-2 ${
                    isActive
                      ? 'border-[#147d92] text-[#147d92] font-bold'
                      : 'border-transparent text-[#3e484c] hover:text-[#1d1c15]'
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat.count && (
                    <span className="bg-[#c4e4f6] text-[#496775] text-[11px] font-bold px-2 py-0.5 rounded-full">
                      {cat.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Curated Mood Palette */}
          <MoodSelector
            selectedMood={selectedMood}
            onSelectMood={(mood) => setSelectedMood(mood)}
            onClear={() => setSelectedMood(null)}
          />

          {/* Secondary Filter Toolbar */}
          <FilterBar filters={filters} onFilterChange={handleFilterChange} />
        </section>

        {/* Section 01: 'MADE FOR YOU' (Personalized Experiences) */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#936c17]" />
                <h2 className="text-[#1d1c15] text-[24px] md:text-[28px] font-semibold tracking-tight">
                  Made For You
                </h2>
              </div>
              <p className="text-[#3e484c] text-[15px] mt-0.5">
                Calibrated against your quiet-nature aesthetic and couple pacing DNA.
              </p>
            </div>

            <Link
              to="/search"
              className="text-[#147d92] hover:text-[#0e5c6b] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Explore all 24 curated matches</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 3-Column Experience Grid */}
          {madeForYouExperiences.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {madeForYouExperiences.map((exp) => (
                <ExperienceCard key={exp.id} experience={exp} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[16px] p-8 text-center border border-[#ede8dd] flex flex-col items-center gap-3">
              <p className="text-[#3e484c] text-[16px]">No experiences match the selected filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedMood(null);
                  setFilters({ location: 'Egypt Wide', budget: null, duration: null, match: null, style: 'Couple' });
                }}
                className="text-[#147d92] font-semibold text-[14px] underline"
              >
                Reset all filters
              </button>
            </div>
          )}
        </section>

        {/* Section 02: 'TRENDING EXPERIENCES' (Asymmetric Editorial Layout) */}
        <section className="flex flex-col gap-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[#147d92] text-[12px] font-bold tracking-[1.2px] uppercase">
                CURATOR'S LEDGER
              </span>
              <h2 className="text-[#1d1c15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">
                Trending Off-Path Journeys
              </h2>
            </div>
            <span className="text-[#6e797c] text-[12px] font-semibold hidden sm:inline">
              Updated 4 hours ago
            </span>
          </div>

          {/* Asymmetric Editorial Grid matching Figma spec */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7">
              <ExperienceCard experience={trendingExperiences[0]} layout="editorial-wide" />
            </div>
            <div className="lg:col-span-5">
              <ExperienceCard experience={trendingExperiences[1]} layout="editorial-tall" />
            </div>
          </div>
        </section>

        {/* Section 03: 'REAL MEMORIES FEED' */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[#936c17] text-[12px] font-bold tracking-[1.2px] uppercase">
                COMMUNITY CHRONICLES
              </span>
              <h2 className="text-[#1d1c15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">
                Real Memories from Travelers
              </h2>
            </div>

            <Link
              to="/memories"
              className="text-[#147d92] hover:text-[#0e5c6b] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Read all traveler stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Feed Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {REAL_MEMORIES.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        </section>

        {/* Section 04: 'EXPERIENCES NEAR YOU' & INTERACTIVE MAP PREVIEW */}
        <MapPreview />

        {/* Section 05: Looking for a Custom Story Fallback Banner */}
        <section className="bg-[#ede8dd] rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#e7e2d7] shadow-sm">
          <div className="flex items-center gap-4 max-w-[620px]">
            <div className="w-12 h-12 rounded-[16px] bg-[#ffdea6] text-[#765400] flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-6 h-6 text-[#765400]" />
            </div>
            <div>
              <h3 className="text-[#1d1c15] text-[18px] md:text-[20px] font-semibold">
                Looking for a custom story?
              </h3>
              <p className="text-[#3e484c] text-[14px] md:text-[15px] mt-1 leading-[22px]">
                Adjust your personal Travel DNA parameters to unlock over 40+ private Bedouin expeditions and hidden archival sanctuaries across Egypt.
              </p>
            </div>
          </div>

          <Link
            to="/search"
            className="bg-[#1d1c15] hover:bg-black text-[#fff9ee] text-[14px] font-semibold px-6 py-3.5 rounded-[12px] transition-colors shrink-0 shadow-sm"
          >
            Personalize Travel DNA
          </Link>
        </section>

      </div>
      <Footer />
    </div>
  );
}
