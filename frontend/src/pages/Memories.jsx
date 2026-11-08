import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Filter, Search, Plus, Compass, 
  ChevronRight, MapPin, Layers, ArrowUpRight 
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MemoryCard from '../components/MemoryCard';

export const INITIAL_MEMORIES = [
  {
    id: 1,
    title: 'Ras Abu Galum Twilight Embers',
    location: 'Dahab, South Sinai',
    date: 'Oct 2025',
    badge: 'Verified Journey',
    platesCount: 3,
    snippet: 'Three uninterrupted days without cellular waves. Cooking lentil stew on acacia logs under the constellation of Orion while the Gulf of Aqaba laps the reef edge.',
    coverImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1000&q=80',
    likes: 142,
    comments: 19,
    author: {
      name: 'Karim Nour',
      role: 'Slow Wayfarer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Sinai & Red Sea',
  },
  {
    id: 2,
    title: 'Corniche Morning Mist & Vintage Trams',
    location: 'Alexandria, Mediterranean',
    date: 'Nov 2025',
    badge: 'Slow Transit',
    platesCount: 2,
    snippet: 'The nostalgic aroma of sea salt blending with roasted charcoal corn along the Stanley Bridge as vintage blue trams rattle across San Stefano at dawn.',
    coverImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80',
    likes: 98,
    comments: 14,
    author: {
      name: 'Salma Helmy',
      role: 'Heritage Chronicler',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Mediterranean Coast',
  },
  {
    id: 3,
    title: 'Silence of Old Shali at Sunset',
    location: 'Siwa Oasis, Western Desert',
    date: 'Dec 2025',
    badge: 'Desert Solitude',
    platesCount: 5,
    snippet: 'Floating weightlessly in hyper-saline springs before watching golden hour ignite the Kershef mud-brick fortress into an ancient amber monolith.',
    coverImage: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80',
    likes: 215,
    comments: 31,
    author: {
      name: 'Tarek Zaki',
      role: 'Desert Cartographer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Western Oases',
  },
  {
    id: 4,
    title: 'Dawn Over the West Bank Tombs',
    location: 'Luxor, Upper Egypt',
    date: 'Jan 2026',
    badge: 'Ancient Echoes',
    platesCount: 4,
    snippet: 'Rising silently in a hot air balloon over Hatshepsut’s terraced limestone colonnade as sugar cane fields catch the earliest pink amber light.',
    coverImage: 'https://images.unsplash.com/photo-1608889476561-6242cfdbf622?auto=format&fit=crop&w=1000&q=80',
    likes: 184,
    comments: 26,
    author: {
      name: 'Nouran El-Shenawy',
      role: 'Archaeological Guide',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Nile Valley',
  },
  {
    id: 5,
    title: 'Evening Breeze on a Felucca at Elephantine',
    location: 'Aswan, Nubia',
    date: 'Feb 2026',
    badge: 'Nile Rhythm',
    platesCount: 3,
    snippet: 'Granite boulders polished by millennia of dark green waters. Listening to oud strings echo from the Nubian village on the western dune slope.',
    coverImage: 'https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?auto=format&fit=crop&w=1000&q=80',
    likes: 167,
    comments: 22,
    author: {
      name: 'Youssef Mansour',
      role: 'River Historian',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Nubia & Aswan',
  },
  {
    id: 6,
    title: 'Midnight Lanterns of Khan el-Khalili',
    location: 'Islamic Cairo',
    date: 'Feb 2026',
    badge: 'Living Heritage',
    platesCount: 6,
    snippet: 'The scent of cardamom coffee boiling over hot sand in El-Fishawy alleyway while copper artisans hammer intricate Mamluk geometric lamps.',
    coverImage: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1000&q=80',
    likes: 249,
    comments: 48,
    author: {
      name: 'Dina Farag',
      role: 'Cultural Purist',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    },
    category: 'Cairo & Delta',
  },
];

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
  const [selectedCategory, setSelectedCategory] = useState('All Archives');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMemories = INITIAL_MEMORIES.filter((memory) => {
    const matchesCategory =
      selectedCategory === 'All Archives' || memory.category === selectedCategory;
    const matchesSearch =
      memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.snippet.toLowerCase().includes(searchQuery.toLowerCase());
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
            VISUAL ARCHIVES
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
              from sacred desert wadis to vibrant coastal alleyways.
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

        {/* Memories Grid (3 Columns matching Figma) */}
        {filteredMemories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredMemories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#EFE8DA] max-w-lg mx-auto my-12">
            <Compass size={36} className="text-[#936C17] mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-[#1D1C15]">No memories found</h3>
            <p className="text-xs text-[#446271] mt-1 mb-4">
              We couldn't find any memories matching your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All Archives');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#006375] text-white text-xs font-medium rounded-full"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Memories;
