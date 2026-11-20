import React, { useState, useEffect, useRef } from 'react';
import MoodSelector from '../MoodSelector';
import {
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
  ArrowRight,
  Compass,
  Sunset,
  Waves,
  Camera,
  Coffee,
  Scroll,
  SunMedium,
  Sparkle,
} from 'lucide-react';

const HERO_SLIDES = [
  { image: '/hero-nile.jpg', title: 'Nile Felucca at Sunset', location: 'Aswan & Nile Valley', alt: 'Nile Felucca under golden Egyptian sunset' },
  { image: '/hero-pyramids.jpg', title: 'The Great Pyramids of Giza', location: 'Giza Plateau, Cairo', alt: 'Great Pyramids under warm sunlight' },
  { image: '/hero-karnak.jpg', title: 'Grand Columns of Karnak Temple', location: 'Thebes & Karnak, Luxor', alt: 'Columns of Karnak Temple' },
  { image: '/hero-abusimbel.jpg', title: 'Colossal Temple of Abu Simbel', location: 'Nubia, Lake Nasser', alt: 'Abu Simbel rock-cut temple' },
];

const MOOD_ICONS = {
  Sunset: Sunset,
  Beach: Waves,
  Photography: Camera,
  Adventure: Compass,
  Nature: SunMedium,
  Relaxation: Coffee,
  History: Scroll,
  Food: Coffee,
  'Slow Travel': Sparkles,
  'Golden Hour': Sunset,
  'Quiet Corners': Sparkle,
};

const ARABIC_KEYWORDS = {
  'دهب': 'dahab',
  'سيوة': 'siwa',
  'اسوان': 'aswan',
  'أسوان': 'aswan',
  'الاقصر': 'luxor',
  'الأقصر': 'luxor',
  'قاهرة': 'cairo',
  'القاهرة': 'cairo',
  'اسكندرية': 'alexandria',
  'الإسكندرية': 'alexandria',
  'بحر': 'beach',
  'شاطئ': 'beach',
  'غروب': 'sunset',
  'مغامرة': 'adventure',
  'تاريخ': 'history',
  'استرخاء': 'relaxation',
  'تصوير': 'photography',
  'طبيعة': 'nature',
};

export default function HomeHero({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  experiences = [],
  onScrollToSection,
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Close suggestions on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    if (onScrollToSection) {
      onScrollToSection('curated-experiences');
    }
  };

  const handleSelectExperienceSuggestion = (exp) => {
    setSearchQuery(exp.name || exp.title || '');
    setActiveCategory('All');
    setShowSuggestions(false);
    if (onScrollToSection) {
      onScrollToSection('curated-experiences');
    }
  };

  const handleSelectMoodSuggestion = (mood) => {
    setActiveCategory(mood);
    setSearchQuery('');
    setShowSuggestions(false);
    if (onScrollToSection) {
      onScrollToSection('curated-experiences');
    }
  };

  // Derive dynamic live suggestions (supports English & Arabic keywords)
  const trimmedQ = searchQuery.toLowerCase().trim();
  const mappedArabic = ARABIC_KEYWORDS[trimmedQ] || '';

  const matchedExperiences = (experiences.length > 0 ? experiences : []).filter((exp) => {
    if (!trimmedQ) return true;
    const title = (exp.name || exp.title || '').toLowerCase();
    const loc = (exp.location || '').toLowerCase();
    const cat = (exp.category || '').toLowerCase();
    const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());
    
    const matchesEn = title.includes(trimmedQ) || loc.includes(trimmedQ) || cat.includes(trimmedQ) || moods.some((m) => m.includes(trimmedQ));
    const matchesAr = mappedArabic ? (title.includes(mappedArabic) || loc.includes(mappedArabic) || cat.includes(mappedArabic) || moods.some((m) => m.includes(mappedArabic))) : false;

    return matchesEn || matchesAr;
  }).slice(0, trimmedQ ? 6 : 4);

  const matchedMoods = [
    'Sunset', 'Beach', 'Photography', 'Adventure', 'Nature', 'Relaxation', 'History', 'Food', 'Slow Travel', 'Golden Hour', 'Quiet Corners'
  ].filter((m) => {
    if (!trimmedQ) return true;
    const norm = m.toLowerCase();
    return norm.includes(trimmedQ) || (mappedArabic && norm.includes(mappedArabic));
  }).slice(0, trimmedQ ? 6 : 8);

  return (
    <section 
      className="relative w-full min-h-[600px] lg:min-h-[680px] flex items-center justify-center bg-[#FFF9EE] z-20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Cross-fade Carousel (Isolated inside strictly clipped container) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {HERO_SLIDES.map((s, idx) => (
          <div
            key={s.image}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${idx === currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'}`}
          >
            <img src={s.image} alt={s.alt} className="w-full h-full object-cover object-center scale-105 transition-transform duration-7000" />
          </div>
        ))}

        {/* Luminous Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFF9EE] via-[#FFF9EE]/30 to-black/25 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#FFF9EE]/85 pointer-events-none" />
      </div>

      {/* Arrow Controls */}
      <button
        type="button"
        onClick={() => setCurrentSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1))}
        aria-label="Previous Landmark"
        className="absolute left-3 sm:left-6 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#1D1C15] backdrop-blur-md border border-white/60 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
        aria-label="Next Landmark"
        className="absolute right-3 sm:right-6 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#1D1C15] backdrop-blur-md border border-white/60 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95"
      >
        <ChevronRight size={20} />
      </button>

      {/* Hero Center Text & Actions */}
      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-12 text-center flex flex-col items-center space-y-3.5 sm:space-y-4">
        {/* Badges Row */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-[11px] font-bold tracking-[0.2em] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#B47B10] animate-pulse" />
            <span>Authentic Egypt Travel Journal</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-xs font-semibold text-[#1D1C15]">
            <MapPin size={13} className="text-[#B47B10]" />
            <span className="font-bold">{slide.title}</span>
            <span className="text-gray-300">•</span>
            <span className="text-[#006375]">{slide.location}</span>
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-2 max-w-4xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-bold text-[#1D1C15] tracking-tight leading-[1.1]">
            Don’t Just Visit Egypt. <br className="hidden sm:inline" />
            <span className="text-[#006375] font-serif italic font-normal">Live a Story.</span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[#1D1C15] font-semibold max-w-2xl mx-auto leading-relaxed">
            Discover real memories, find experiences that match you, and turn someone else’s story into your own.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
          <button
            type="button"
            onClick={() => onScrollToSection('curated-experiences')}
            className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer hover:-translate-y-0.5 inline-flex items-center gap-2"
          >
            <Compass size={15} />
            <span>Curated Sanctuaries</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('hero-mood-selector');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-6 py-2.5 bg-white/90 hover:bg-white text-[#1D1C15] hover:text-[#006375] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles size={14} className="text-[#B47B10]" />
            <span>Curated Moods</span>
          </button>
        </div>

        {/* Floating Search Bar with Live Suggestions Dropdown */}
        <div ref={searchContainerRef} className="w-full max-w-xl pt-1 relative z-40">
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white/95 backdrop-blur-md rounded-full border border-[#E7E2D7] shadow-xl p-1.5 sm:p-2 flex items-center justify-between transition-all focus-within:ring-2 focus-within:ring-[#006375]/30 relative z-30"
          >
            <div className="flex items-center gap-3 pl-3 sm:pl-4 flex-1">
              <Sparkles size={16} className="text-[#B47B10] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="What do you want to feel? (e.g. Sunset, Dahab, Silence)..."
                className="w-full text-xs sm:text-sm bg-transparent text-[#1D1C15] placeholder:text-gray-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-gray-400 hover:text-[#1D1C15] p-1 cursor-pointer transition-colors"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-5 sm:px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Search size={14} />
              <span>Search</span>
            </button>
          </form>

          {/* 🌟 Polished Live Search Suggestions Dropdown */}
          {showSuggestions && (
            <div className="absolute left-0 right-0 top-full mt-2.5 bg-white/98 backdrop-blur-2xl border border-[#E7E2D7] rounded-3xl shadow-2xl p-4 sm:p-5 z-50 text-left animate-in fade-in zoom-in-95 duration-150 space-y-4 max-h-[min(480px,75vh)] overflow-hidden flex flex-col">
              
              {/* Suggestions Header */}
              <div className="flex items-center justify-between border-b border-[#F3EDE2] pb-2 shrink-0">
                <span className="text-[11px] font-bold text-[#765400] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#B47B10]" />
                  <span>{trimmedQ ? 'Matching Results & Suggestions' : 'Popular Destinations & Moods'}</span>
                </span>
                <span className="text-[10px] text-gray-400">Click to filter directly</span>
              </div>

              {/* Mood Quick Chips */}
              {matchedMoods.length > 0 && (
                <div className="space-y-1.5 shrink-0">
                  <span className="text-[10px] font-bold text-[#6E797C] uppercase tracking-wider block">
                    Curated Moods
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedMoods.map((mood) => {
                      const IconComp = MOOD_ICONS[mood] || Sparkles;
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => handleSelectMoodSuggestion(mood)}
                          className="px-3 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#006375] hover:text-white text-[#1D1C15] text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 group"
                        >
                          <IconComp size={12} className="text-[#B47B10] group-hover:text-white transition-colors" />
                          <span>{mood}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Matching Sanctuaries / Experiences with Real Thumbnails & Badges */}
              <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto pr-1">
                <span className="text-[10px] font-bold text-[#6E797C] uppercase tracking-wider block sticky top-0 bg-white/95 backdrop-blur-sm py-1 z-10">
                  {trimmedQ ? `Matching Egyptian Sanctuaries (${matchedExperiences.length})` : 'Suggested Egyptian Sanctuaries'}
                </span>
                <div className="space-y-1">
                  {matchedExperiences.map((exp) => {
                    const expImg = exp.images?.[0] || exp.image || '/hero-pyramids.jpg';
                    return (
                      <button
                        key={exp._id || exp.id || exp.name}
                        type="button"
                        onClick={() => handleSelectExperienceSuggestion(exp)}
                        className="w-full text-left p-2.5 hover:bg-[#F7F2E7] rounded-2xl transition-all cursor-pointer flex items-center justify-between group border border-transparent hover:border-[#E7E2D7]/70"
                      >
                        <div className="flex items-center gap-3 min-w-0 pr-2">
                          <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#EFE8DA] border border-[#E7E2D7]">
                            <img
                              src={expImg}
                              alt={exp.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-[#1D1C15] group-hover:text-[#006375] truncate transition-colors">
                              {exp.name || exp.title}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-[#767367] mt-0.5 truncate">
                              <span className="flex items-center gap-1 text-[#006375] font-semibold">
                                <MapPin size={11} />
                                <span>{exp.location}</span>
                              </span>
                              <span>•</span>
                              <span>{exp.category || 'Curated'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {exp.price && (
                            <span className="text-[11px] font-bold text-[#006375] bg-[#E6F3F5] px-2.5 py-1 rounded-lg whitespace-nowrap">
                              {Number(exp.price).toLocaleString()} EGP
                            </span>
                          )}
                          <ArrowRight size={14} className="text-gray-400 group-hover:text-[#006375] group-hover:translate-x-1 transition-all" />
                        </div>
                      </button>
                    );
                  })}

                  {matchedExperiences.length === 0 && (
                    <div className="py-6 text-center text-xs text-gray-500 space-y-1">
                      <p className="font-semibold text-[#1D1C15]">No sanctuaries found for "{searchQuery}"</p>
                      <p className="text-gray-400 text-[11px]">Try searching by destination (e.g. Dahab, Aswan) or mood (Sunset, Silence)</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Quick Action */}
              <div className="pt-2 border-t border-[#F3EDE2] flex items-center justify-between text-[11px] shrink-0">
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="text-[#006375] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>Search all experiences for "{searchQuery || 'all'}"</span>
                  <ArrowRight size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSuggestions(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  Close
                </button>
              </div>

            </div>
          )}
        </div>

        {/* 🌟 Curated Mood Selector in Hero - Instant Access on Home */}
        <div id="hero-mood-selector" className="w-full max-w-2xl pt-1 relative z-20">
          <div className="bg-white/92 backdrop-blur-md px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl border border-white/80 shadow-md">
            <MoodSelector
              selectedMood={activeCategory === 'All' ? null : activeCategory}
              onSelectMood={(mood) => {
                if (!mood || mood === activeCategory) {
                  setActiveCategory('All');
                } else {
                  setActiveCategory(mood);
                }
                setSearchQuery('');
                if (onScrollToSection) {
                  onScrollToSection('curated-experiences');
                }
              }}
              onClear={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
            />
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="flex items-center justify-center gap-2 pt-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.image}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${idx === currentSlide ? 'w-8 bg-[#006375]' : 'w-2 bg-[#1D1C15]/30 hover:bg-[#1D1C15]/60'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
