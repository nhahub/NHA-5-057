import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Filter, Search, Plus, Compass, 
  ChevronRight, MapPin, Layers, ArrowUpRight, RefreshCw 
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MemoryCard from '../components/MemoryCard';
import { memoriesApi } from '../services/api';

const CATEGORIES = [
  'All Archives',
  'Sinai & Red Sea',
  'Mediterranean Coast',
  'Western Oases',
  'Nile Valley',
  'Nubia & Aswan',
  'Cairo & Delta',
];

const Memories = () => {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All Archives');
  const [searchQuery, setSearchQuery] = useState('');

  // 🔄 Fetch 100% Live Memories directly from MongoDB backend
  useEffect(() => {
    let isMounted = true;
    const fetchMemories = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await memoriesApi.getMemories({ limit: 50 });
        const list = res?.data?.memories || res?.memories || res?.data || [];
        if (isMounted) {
          setMemories(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.warn('Failed to load memories from MongoDB:', err?.message);
        if (isMounted) {
          setError('Unable to load archives from database.');
          setMemories([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMemories();
    return () => { isMounted = false; };
  }, []);

  const filteredMemories = memories.filter((memory) => {
    const memoryLocation = memory.location || memory.experience?.location || '';
    const memoryTitle = memory.title || '';
    const memoryDesc = memory.description || memory.snippet || '';
    const memoryCategory = memory.category || memory.experience?.category || '';

    const matchesCategory =
      selectedCategory === 'All Archives' ||
      memoryCategory.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      memoryLocation.toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase());

    const matchesSearch =
      !searchQuery.trim() ||
      memoryTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memoryLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memoryDesc.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb / Kicker */}
        <div className="flex items-center gap-2 mb-3">
          <span className="w-5 h-[1.5px] bg-[#006375]"></span>
          <span className="text-xs font-semibold tracking-[0.2em] text-[#006375] uppercase">
            VISUAL ARCHIVES • LIVING CHRONICLES
          </span>
        </div>

        {/* Page Heading & Action */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-5xl font-serif text-[#1D1C15] tracking-tight">
              Curated Egyptian Memories
            </h1>
            <p className="text-sm sm:text-base text-[#446271] mt-2 max-w-2xl leading-relaxed">
              Explore unfiltered traveler perspectives, visual plates, and personal chronicles 
              from sacred desert wadis to vibrant coastal alleyways, pulled live from the database.
            </p>
          </div>

          <Link
            to="/memories/create"
            className="self-start md:self-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus size={15} />
            <span>Contribute Memory</span>
          </Link>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#E7E2D7]">
          {/* Categories Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#006375] text-white shadow-xs'
                    : 'bg-white hover:bg-[#F3EDE2] text-[#446271] border border-[#EFE8DA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A857C]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories or locations..."
              className="w-full pl-9 pr-4 py-2 bg-white rounded-full border border-[#EFE8DA] text-xs text-[#1D1C15] placeholder-[#8A857C] focus:outline-hidden focus:border-[#006375] transition-colors"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="p-8 text-center bg-white/70 rounded-2xl border border-[#E7E2D7] my-8 flex items-center justify-center gap-2.5 text-[#006375] text-xs font-semibold">
            <RefreshCw size={16} className="animate-spin" />
            <span>Loading live traveler memories from database...</span>
          </div>
        )}

        {/* Memories Grid or Empty State */}
        {!loading && filteredMemories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredMemories.map((memory) => (
              <MemoryCard key={memory._id || memory.id} memory={memory} />
            ))}
          </div>
        )}

        {!loading && filteredMemories.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12 space-y-3">
            <Compass size={40} className="text-[#936C17] mx-auto opacity-70" />
            <h3 className="text-lg font-serif font-bold text-[#1D1C15]">No memories recorded in database yet</h3>
            <p className="text-xs text-[#446271] leading-relaxed max-w-sm mx-auto">
              {searchQuery || selectedCategory !== 'All Archives'
                ? `No published memories matched your filter criteria for "${searchQuery || selectedCategory}".`
                : 'The living archive is awaiting its first personal chronicles. Document your journey through Egypt and publish the first memory.'}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              {(searchQuery || selectedCategory !== 'All Archives') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All Archives');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-white border border-[#E7E2D7] text-[#1D1C15] hover:bg-[#F3EDE2] text-xs font-semibold rounded-full cursor-pointer transition-colors"
                >
                  Reset Filters
                </button>
              )}
              <Link
                to="/memories/create"
                className="px-5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors inline-flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>Publish First Memory</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Memories;
