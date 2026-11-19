import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Compass,
  RefreshCw,
  X,
  SlidersHorizontal,
  Sparkles,
  MapPin,
  ArrowRight,
  Star,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MemoryCard from '../components/MemoryCard';
import { memoriesApi } from '../services/api';
import {
  DEFAULT_FALLBACK_IMAGE,
  sanitizeUrl,
  formatSafeDate,
  safeText,
} from '../utils/security';

const CATEGORIES = [
  'All Archives',
  'Cairo & Giza',
  'Luxor & Nile Valley',
  'Aswan & Nubia',
  'Sinai & Red Sea',
  'Western Oases & Siwa',
  'Alexandria & North Coast',
];

const SORT_OPTIONS = [
  { label: 'Latest Chronicles', value: 'latest' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Most Appreciated', value: 'likes' },
];

export default function Memories() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All Archives');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');

  // Defensive fetch with network error recovery and clean unmount cancellation
  const fetchMemories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await memoriesApi.getMemories({ limit: 50 });
      const rawList = res?.data?.memories || res?.memories || res?.data;
      const cleanList = Array.isArray(rawList)
        ? rawList.filter((m) => m && typeof m === 'object')
        : [];
      setMemories(cleanList);
    } catch (err) {
      console.warn('Failed to load memories from MongoDB:', err?.message);
      setError('Unable to load archives. Please check your connection and try again.');
      setMemories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    memoriesApi
      .getMemories({ limit: 50 })
      .then((res) => {
        if (!isMounted) return;
        const rawList = res?.data?.memories || res?.memories || res?.data;
        const cleanList = Array.isArray(rawList)
          ? rawList.filter((m) => m && typeof m === 'object')
          : [];
        setMemories(cleanList);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('Failed to load memories from MongoDB:', err?.message);
        setError('Unable to load archives. Please check your connection and try again.');
        setMemories([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Defensive search & category filtering
  const cleanSearch = searchQuery.trim().slice(0, 100).toLowerCase();

  const filteredMemories = memories
    .filter((memory) => {
      if (!memory || typeof memory !== 'object') return false;

      const memoryLocation = safeText(
        memory.location || (typeof memory.experience === 'object' ? memory.experience?.location : null)
      ).toLowerCase();
      const memoryTitle = safeText(memory.title).toLowerCase();
      const memoryDesc = safeText(memory.description || memory.snippet).toLowerCase();
      const memoryExpName = safeText(
        typeof memory.experience === 'object' ? memory.experience?.name : null
      ).toLowerCase();
      const memoryCategory = safeText(
        memory.category || (typeof memory.experience === 'object' ? memory.experience?.category : null)
      ).toLowerCase();

      // Category matching
      let matchesCategory = selectedCategory === 'All Archives';
      if (!matchesCategory) {
        const catKey = selectedCategory.toLowerCase();
        if (
          catKey.includes('cairo') &&
          (memoryLocation.includes('cairo') ||
            memoryLocation.includes('giza') ||
            memoryTitle.includes('cairo') ||
            memoryTitle.includes('pyramid'))
        ) {
          matchesCategory = true;
        } else if (
          catKey.includes('luxor') &&
          (memoryLocation.includes('luxor') ||
            memoryLocation.includes('thebes') ||
            memoryLocation.includes('karnak') ||
            memoryTitle.includes('luxor'))
        ) {
          matchesCategory = true;
        } else if (
          catKey.includes('aswan') &&
          (memoryLocation.includes('aswan') ||
            memoryLocation.includes('nubia') ||
            memoryLocation.includes('simbel') ||
            memoryTitle.includes('aswan'))
        ) {
          matchesCategory = true;
        } else if (
          catKey.includes('sinai') &&
          (memoryLocation.includes('sinai') ||
            memoryLocation.includes('dahab') ||
            memoryLocation.includes('sharm') ||
            memoryLocation.includes('red sea') ||
            memoryTitle.includes('dahab'))
        ) {
          matchesCategory = true;
        } else if (
          catKey.includes('siwa') &&
          (memoryLocation.includes('siwa') ||
            memoryLocation.includes('oasis') ||
            memoryLocation.includes('desert') ||
            memoryTitle.includes('siwa'))
        ) {
          matchesCategory = true;
        } else if (
          catKey.includes('alexandria') &&
          (memoryLocation.includes('alexandria') ||
            memoryLocation.includes('coast') ||
            memoryTitle.includes('alexandria'))
        ) {
          matchesCategory = true;
        } else {
          matchesCategory =
            memoryCategory.includes(catKey) ||
            memoryLocation.includes(selectedCategory.split(' ')[0].toLowerCase());
        }
      }

      // Safe substring search (prevents Regex injection)
      const matchesSearch =
        !cleanSearch ||
        memoryTitle.includes(cleanSearch) ||
        memoryLocation.includes(cleanSearch) ||
        memoryDesc.includes(cleanSearch) ||
        memoryExpName.includes(cleanSearch);

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') {
        const rateA = Number(a?.rating) || 0;
        const rateB = Number(b?.rating) || 0;
        return rateB - rateA;
      }
      if (sortBy === 'likes') {
        const likesA = Array.isArray(a?.likes)
          ? a.likes.length
          : Number(a?.likes ?? a?.likesCount ?? 0) || 0;
        const likesB = Array.isArray(b?.likes)
          ? b.likes.length
          : Number(b?.likes ?? b?.likesCount ?? 0) || 0;
        return likesB - likesA;
      }
      // Default: latest first
      const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return (isNaN(dateB) ? 0 : dateB) - (isNaN(dateA) ? 0 : dateA);
    });

  // Featured memory for spotlight banner
  const featuredMemory = !loading && filteredMemories.length > 0 ? filteredMemories[0] : null;
  const remainingMemories = featuredMemory ? filteredMemories.slice(1) : filteredMemories;

  const handleResetFilters = () => {
    setSelectedCategory('All Archives');
    setSearchQuery('');
    setSortBy('latest');
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Editorial Header Section */}
        <section className="mb-10 sm:mb-12">
          {/* Breadcrumb kicker */}
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-[1.5px] bg-[#006375]"></span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#006375] uppercase">
              VOYAGER CHRONICLES • LIVING ARCHIVES
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#1D1C15] font-bold tracking-tight leading-tight">
                Curated Egyptian Memories & Travel Stories
              </h1>
              <p className="text-sm sm:text-base text-[#446271] mt-3 leading-relaxed">
                Discover unfiltered perspectives, visual plates, and personal memoirs recorded by travelers across Egypt's ancient sanctuaries, oasis salt pools, and coastal shores.
              </p>

              {/* Highlight Pillars */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 mt-5 text-[11px] sm:text-xs font-semibold text-[#446271]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E7E2D7]">
                  <Sparkles size={12} className="text-[#936C17]" />
                  <span>Authentic Reflections</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E7E2D7]">
                  <MapPin size={12} className="text-[#006375]" />
                  <span>Mapped Sanctuaries</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E7E2D7]">
                  <Star size={12} className="text-[#936C17]" />
                  <span>Wayfarer Ratings</span>
                </span>
              </div>
            </div>

            {/* CTA: Contribute Button */}
            <div className="shrink-0 flex items-center gap-3">
              <Link
                to="/memories/create"
                className="px-6 py-3 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer hover:shadow-md"
              >
                <Plus size={16} />
                <span>Share a Memory</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Featured Memory Spotlight Banner (When memories are available and not searching) */}
        {!loading && featuredMemory && !searchQuery && selectedCategory === 'All Archives' && (
          <section className="mb-12 bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all">
            <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8">
              {/* Featured Cover Photo */}
              <div className="w-full lg:w-1/2 h-64 sm:h-80 rounded-2xl overflow-hidden relative bg-[#F3EDE2] group">
                <img
                  src={sanitizeUrl(
                    featuredMemory.coverImage ||
                      featuredMemory.images?.[0] ||
                      featuredMemory.image,
                    DEFAULT_FALLBACK_IMAGE
                  )}
                  alt={safeText(featuredMemory.title, 'Featured Memory')}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#1D1C15]/80 text-[#FFDEA6] backdrop-blur-xs text-[11px] font-semibold tracking-wider uppercase flex items-center gap-1.5">
                  <Sparkles size={12} />
                  <span>Spotlight Chronicle</span>
                </div>
                <div className="absolute bottom-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-xs rounded-full text-white text-xs flex items-center gap-1.5 max-w-[80%]">
                  <MapPin size={12} className="text-[#FFDEA6] shrink-0" />
                  <span className="truncate">
                    {safeText(
                      featuredMemory.location ||
                        (typeof featuredMemory.experience === 'object'
                          ? featuredMemory.experience?.location
                          : null),
                      'Egypt'
                    )}
                  </span>
                </div>
              </div>

              {/* Featured Details */}
              <div className="w-full lg:w-1/2 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#936C17] uppercase tracking-wider mb-2">
                    <span>
                      {safeText(
                        typeof featuredMemory.experience === 'object'
                          ? featuredMemory.experience?.name
                          : null,
                        'Curated Expedition'
                      )}
                    </span>
                    {featuredMemory.createdAt && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span className="text-[#446271] font-normal lowercase first-letter:uppercase">
                          {formatSafeDate(featuredMemory.createdAt, {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </>
                    )}
                  </div>

                  <Link to={`/memories/${featuredMemory._id || featuredMemory.id}`}>
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] hover:text-[#006375] transition-colors leading-tight break-words">
                      {safeText(featuredMemory.title, 'Sacred Chronicle')}
                    </h2>
                  </Link>

                  <p className="mt-3 text-xs sm:text-sm text-[#446271] leading-relaxed line-clamp-3 break-words">
                    {safeText(featuredMemory.description || featuredMemory.snippet, '')}
                  </p>
                </div>

                {/* Author and Action */}
                <div className="pt-4 border-t border-[#F3EDE2] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#006375] text-white flex items-center justify-center font-serif font-bold text-sm overflow-hidden shrink-0">
                      {typeof featuredMemory.user === 'object' && featuredMemory.user?.image ? (
                        <img
                          src={sanitizeUrl(featuredMemory.user.image, null)}
                          alt={safeText(featuredMemory.user.name, 'Author')}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {(
                            safeText(
                              typeof featuredMemory.user === 'object'
                                ? featuredMemory.user?.name
                                : null,
                              'W'
                            ).charAt(0) || 'W'
                          ).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1D1C15]">
                        {safeText(
                          (typeof featuredMemory.user === 'object'
                            ? featuredMemory.user?.name
                            : null) ||
                            (typeof featuredMemory.author === 'object'
                              ? featuredMemory.author?.name
                              : null),
                          'Wayfarer'
                        )}
                      </p>
                      <p className="text-[10px] text-[#8A857C]">
                        {typeof featuredMemory.user === 'object' &&
                        featuredMemory.user?.role === 'admin'
                          ? 'Heritage Keeper'
                          : 'Verified Traveler'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/memories/${featuredMemory._id || featuredMemory.id}`}
                    className="px-5 py-2.5 bg-[#F9F3E8] hover:bg-[#F3EDE2] text-[#006375] text-xs font-bold rounded-full transition-all inline-flex items-center gap-1.5"
                  >
                    <span>Read Full Chronicle</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filter Bar & Search Controls */}
        <section className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-[#E7E2D7]">
            {/* Search Input Box */}
            <div className="relative flex-1 max-w-md">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A857C]"
              />
              <input
                type="text"
                value={searchQuery}
                maxLength={100}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by story, sanctuary, or destination..."
                className="w-full pl-10 pr-9 py-2.5 bg-white rounded-full border border-[#EFE8DA] text-xs sm:text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-hidden focus:border-[#006375] transition-colors shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A857C] hover:text-[#1D1C15] p-1 cursor-pointer"
                  title="Clear search"
                  aria-label="Clear search input"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end md:self-auto">
              <SlidersHorizontal size={14} className="text-[#8A857C]" />
              <span className="text-xs text-[#446271] font-medium hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2 bg-white border border-[#EFE8DA] rounded-full text-xs font-semibold text-[#1D1C15] focus:outline-hidden focus:border-[#006375] transition-colors cursor-pointer shadow-2xs"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Tabs (Scrollable on small screens) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'bg-white hover:bg-[#F3EDE2] text-[#446271] border border-[#EFE8DA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Filter Counter & Quick Reset */}
          <div className="flex items-center justify-between text-xs text-[#446271] pt-1">
            <span>
              Showing <strong className="text-[#1D1C15]">{filteredMemories.length}</strong>{' '}
              {filteredMemories.length === 1 ? 'memory chronicle' : 'memory chronicles'}
            </span>

            {(searchQuery || selectedCategory !== 'All Archives' || sortBy !== 'latest') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[#006375] hover:underline font-semibold cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        </section>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 my-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl overflow-hidden border border-[#EFE8DA] p-4 space-y-4 animate-pulse"
              >
                <div className="w-full h-64 bg-[#F3EDE2] rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 bg-[#F3EDE2] rounded-md w-3/4" />
                  <div className="h-3 bg-[#F3EDE2] rounded-md w-1/2" />
                  <div className="h-3 bg-[#F3EDE2] rounded-md w-full" />
                </div>
                <div className="pt-3 border-t border-[#F3EDE2] flex items-center justify-between">
                  <div className="w-8 h-8 rounded-full bg-[#F3EDE2]" />
                  <div className="w-20 h-4 bg-[#F3EDE2] rounded-md" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white rounded-3xl p-10 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12 space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <RefreshCw size={22} />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#1D1C15]">Unable to Load Memories</h3>
            <p className="text-xs text-[#446271] leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={fetchMemories}
              className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <RefreshCw size={14} />
              <span>Retry Connection</span>
            </button>
          </div>
        )}

        {/* Main Grid of Memories */}
        {!loading && !error && filteredMemories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {(!searchQuery && selectedCategory === 'All Archives'
              ? remainingMemories
              : filteredMemories
            ).map((memory) => (
              <MemoryCard key={memory._id || memory.id} memory={memory} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredMemories.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12 space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#F3EDE2] text-[#765400] flex items-center justify-center mx-auto border border-[#E7E2D7]">
              <Compass size={32} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No memories found</h3>
            <p className="text-xs sm:text-sm text-[#446271] leading-relaxed max-w-sm mx-auto">
              {searchQuery || selectedCategory !== 'All Archives'
                ? `No published memories matched your search criteria. Try exploring other regions or clearing search.`
                : 'The living archive is awaiting its first personal chronicles. Share your Egyptian journey and contribute to the cultural ledger.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {(searchQuery || selectedCategory !== 'All Archives') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 bg-white border border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F3EDE2] text-xs font-semibold rounded-full cursor-pointer transition-colors"
                >
                  Clear Filters
                </button>
              )}
              <Link
                to="/memories/create"
                className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors inline-flex items-center gap-2"
              >
                <Plus size={15} />
                <span>Share a Memory</span>
              </Link>
            </div>
          </div>
        )}

        {/* Bottom Editorial Callout Banner */}
        <section className="mt-16 sm:mt-20 bg-gradient-to-r from-[#006375] to-[#004f5e] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-md">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-[11px] font-semibold tracking-[0.25em] text-[#FFDEA6] uppercase block">
              CONTRIBUTE TO THE LIVING CHRONICLES
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold leading-tight">
              Every sunset on the Nile holds a story waiting to be remembered.
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
              Record personal impressions, photographic plates, and acoustic notes from your Egyptian travels. Your memories inspire fellow voyagers to explore sacred sanctuaries with respect and curiosity.
            </p>
            <div className="pt-2">
              <Link
                to="/memories/create"
                className="px-7 py-3 bg-[#FFF9EE] hover:bg-white text-[#006375] text-xs sm:text-sm font-bold rounded-full shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus size={16} />
                <span>Publish Your Memory</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
