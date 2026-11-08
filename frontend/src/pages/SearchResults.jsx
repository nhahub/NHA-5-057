import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Sparkles,
  X,
  ArrowRight,
  Check,
  Compass,
  MapPin,
  MessageSquare,
  User,
  Heart,
  RefreshCw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ExperienceCard from '../components/ExperienceCard';
import MemoryCard from '../components/MemoryCard';
import { experiencesApi, memoriesApi } from '../services/api';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  const [activeTab, setActiveTab] = useState('All');
  const [activeDnaFilters, setActiveDnaFilters] = useState([]);
  
  // Real Database Data
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  const dnaChips = [
    'Quiet Pacing',
    'Coastal',
    'Bedouin Tea',
    'Under 3,000 EGP',
    '90%+ DNA Match',
  ];

  // 🔄 Fetch Live Data from Backend Database on Mount or Query change
  useEffect(() => {
    let isMounted = true;
    const fetchSearchData = async () => {
      try {
        setLoading(true);
        const [expRes, memRes] = await Promise.all([
          experiencesApi.getExperiences({ limit: 50, search: query.trim() || undefined }).catch(() => ({ data: { experiences: [] } })),
          memoriesApi.getMemories({ limit: 50, search: query.trim() || undefined }).catch(() => ({ data: { memories: [] } })),
        ]);

        if (isMounted) {
          const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
          const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
          setExperiences(Array.isArray(expList) ? expList : []);
          setMemories(Array.isArray(memList) ? memList : []);
        }
      } catch (err) {
        console.warn('Failed to load search data:', err?.message);
        if (isMounted) {
          setExperiences([]);
          setMemories([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSearchData();
    return () => { isMounted = false; };
  }, [query]);

  const toggleDnaChip = (chip) => {
    setActiveDnaFilters((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  // Filter experiences based on query & DNA filters
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return experiences.filter((exp) => {
      const title = (exp.name || exp.title || '').toLowerCase();
      const location = (exp.location || '').toLowerCase();
      const desc = (exp.description || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());

      const matchesSearch =
        !q ||
        title.includes(q) ||
        location.includes(q) ||
        desc.includes(q) ||
        moods.some((m) => m.includes(q));

      return matchesSearch;
    });
  }, [experiences, query]);

  const tabs = [
    { name: 'All', count: searchResults.length + memories.length },
    { name: 'Experiences', count: searchResults.length },
    { name: 'Memories', count: memories.length },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#1D1C15] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-10 md:gap-14">
        {/* Section 1: Omnipresent Search & Discovery Hero */}
        <section className="flex flex-col items-center text-center gap-6 pt-4">
          <div className="inline-flex items-center gap-2 bg-[#FFDEA6]/60 text-[#765400] text-[12px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#765400]" />
            <span>SEARCH ECHO EGYPT</span>
          </div>

          <div className="max-w-[760px] flex flex-col gap-3">
            <h1 className="text-[36px] sm:text-[44px] md:text-[50px] font-bold tracking-tight text-[#1D1C15] leading-[1.15] font-serif">
              Find What You Want to Remember
            </h1>
            <p className="text-[#3E484C] text-[15px] md:text-[17px] leading-relaxed">
              Search across Egypt's lived memories, curated sacred rituals, secret coastal sanctuaries, and unfiltered chronicles.
            </p>
          </div>

          {/* Hero Multi-Facet Search Apparatus */}
          <div className="w-full max-w-[920px] bg-white rounded-3xl p-4 md:p-6 shadow-xs border border-[#EDE8DD] flex flex-col gap-5">
            {/* Search Input Bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full bg-[#F9F3E8] border border-[#EDE8DD] rounded-2xl px-4 py-2 flex items-center gap-3 focus-within:border-[#006375]">
                <Search className="w-5 h-5 text-[#3E484C]/60 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type anything (e.g. sunset photography, Siwa silence, Dahab coast)..."
                  className="w-full bg-transparent text-[#1D1C15] placeholder-[#6E797C] text-[15px] py-2 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSearchParams({});
                    }}
                    className="text-[#6E797C] hover:text-[#1D1C15] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#006375] hover:bg-[#004f5e] text-white text-[14px] font-semibold px-8 py-3.5 rounded-2xl shadow-xs flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Dynamic Category Counts (Pill Nav) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#F3EDE2] pt-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.name;
                return (
                  <button
                    key={tab.name}
                    type="button"
                    onClick={() => setActiveTab(tab.name)}
                    className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#006375] text-white shadow-xs'
                        : 'bg-[#F3EDE2] hover:bg-[#EBDCC8] text-[#3E484C]'
                    }`}
                  >
                    <span>{tab.name}</span>
                    <span className={isActive ? 'text-white/80' : 'text-[#6E797C]'}>
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant DNA Filters */}
            <div className="flex flex-wrap items-center gap-2 text-left">
              <span className="text-[#6E797C] text-[11px] font-bold tracking-wider uppercase mr-1">
                FILTER DNA:
              </span>
              {dnaChips.map((chip) => {
                const isSelected = activeDnaFilters.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleDnaChip(chip)}
                    className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C4E4F6] text-[#006375] border border-[#006375]/30'
                        : 'bg-white border border-[#EDE8DD] text-[#3E484C] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-[#006375]" />}
                    <span>{chip}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Loading Spinner */}
        {loading && (
          <div className="p-8 text-center bg-white/70 rounded-2xl border border-[#EDE8DD] my-4 flex items-center justify-center gap-2.5 text-[#006375] text-xs font-semibold">
            <RefreshCw size={16} className="animate-spin" />
            <span>Searching live MongoDB database...</span>
          </div>
        )}

        {/* Section 2: Results Display */}
        {!loading && (
          <section className="flex flex-col gap-10">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#EDE8DD] pb-4 gap-2">
              <div>
                <span className="text-[#6E797C] text-[12px] font-bold uppercase tracking-wider">
                  LIVE DATABASE SEARCH RESULTS
                </span>
                <h2 className="text-[#1D1C15] text-[24px] md:text-[30px] font-semibold tracking-tight mt-1 font-serif">
                  {query.trim() ? `Results for "${query}"` : 'All Available Records'}
                </h2>
              </div>
              <span className="text-[#6E797C] text-[13px] font-semibold">
                Found {searchResults.length} experiences and {memories.length} memories
              </span>
            </div>

            {/* Subsection A: Curated Experiences */}
            {(activeTab === 'All' || activeTab === 'Experiences') && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[#1D1C15] text-[20px] font-semibold flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#006375]" />
                    Curated Experiences
                    <span className="text-[#6E797C] text-[13px] font-normal">
                      ({searchResults.length})
                    </span>
                  </h3>
                  <Link to="/experiences" className="text-[#006375] hover:underline text-[13px] font-semibold">
                    See catalog →
                  </Link>
                </div>

                {searchResults.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {searchResults.map((exp) => (
                      <ExperienceCard key={exp._id || exp.id} experience={exp} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#EDE8DD] flex flex-col items-center gap-2.5">
                    <Compass className="w-8 h-8 text-[#006375]/60" />
                    <p className="text-[#1D1C15] text-[15px] font-bold">
                      No experiences matching {query ? `"${query}"` : 'your filters'} found in database
                    </p>
                    <p className="text-[#6E797C] text-[12px] max-w-md">
                      Try searching with broader terms or add new experiences via the Admin Portal.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Subsection B: Traveler Memories */}
            {(activeTab === 'All' || activeTab === 'Memories') && (
              <div className="flex flex-col gap-5 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[#1D1C15] text-[20px] font-semibold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-[#936C17]" />
                    Lived Traveler Memories
                    <span className="text-[#6E797C] text-[13px] font-normal">
                      ({memories.length})
                    </span>
                  </h3>
                  <Link to="/memories" className="text-[#006375] hover:underline text-[13px] font-semibold">
                    Browse all memories →
                  </Link>
                </div>

                {memories.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {memories.map((mem) => (
                      <MemoryCard key={mem._id || mem.id} memory={mem} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#EDE8DD] flex flex-col items-center gap-2.5">
                    <MessageSquare className="w-8 h-8 text-[#936C17]/60" />
                    <p className="text-[#1D1C15] text-[15px] font-bold">
                      No memories matching {query ? `"${query}"` : 'your search'} found in database
                    </p>
                    <p className="text-[#6E797C] text-[12px] max-w-md">
                      Contribute your personal impressions and publish the first memory.
                    </p>
                    <Link
                      to="/memories/create"
                      className="mt-1 px-4 py-2 bg-[#006375] text-white rounded-xl text-[12px] font-semibold hover:bg-[#004f5e] transition-colors"
                    >
                      Publish Memory
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
