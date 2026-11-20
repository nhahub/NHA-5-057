import React, { useState, useEffect } from 'react';
import { Sparkles, Search, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';

const HERO_SLIDES = [
  { image: '/hero-nile.jpg', title: 'Nile Felucca at Sunset', location: 'Aswan & Nile Valley', alt: 'Nile Felucca under golden Egyptian sunset' },
  { image: '/hero-pyramids.jpg', title: 'The Great Pyramids of Giza', location: 'Giza Plateau, Cairo', alt: 'Great Pyramids under warm sunlight' },
  { image: '/hero-karnak.jpg', title: 'Grand Columns of Karnak Temple', location: 'Thebes & Karnak, Luxor', alt: 'Columns of Karnak Temple' },
  { image: '/hero-abusimbel.jpg', title: 'Colossal Temple of Abu Simbel', location: 'Nubia, Lake Nasser', alt: 'Abu Simbel rock-cut temple' },
];

export default function HomeHero({ searchQuery, setSearchQuery, activeCategory, setActiveCategory, categories, onScrollToSection }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = HERO_SLIDES[currentSlide];

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (onScrollToSection) {
      onScrollToSection('curated-experiences');
    }
  };

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    if (onScrollToSection) {
      onScrollToSection('curated-experiences');
    }
  };

  return (
    <section 
      className="relative w-full min-h-[580px] lg:min-h-[660px] flex items-center justify-center overflow-hidden bg-[#FFF9EE]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Cross-fade Carousel */}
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
      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 text-center flex flex-col items-center space-y-6">
        {/* Badges Row */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-[11px] font-bold tracking-[0.2em] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#936C17] animate-pulse" />
            <span>Authentic Egypt Travel Journal</span>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-xs font-semibold text-[#1D1C15]">
            <MapPin size={13} className="text-[#936C17]" />
            <span className="font-bold">{slide.title}</span>
            <span className="text-gray-300">•</span>
            <span className="text-[#006375]">{slide.location}</span>
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-3 max-w-4xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-bold text-[#1D1C15] tracking-tight leading-[1.08]">
            Don’t Just Visit Egypt. <br className="hidden sm:inline" />
            <span className="text-[#006375] font-serif italic font-normal">Live a Story.</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-[#1D1C15] font-semibold max-w-2xl mx-auto leading-relaxed">
            Discover real memories, find experiences that match you, and turn someone else’s story into your own.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
          <button
            type="button"
            onClick={() => onScrollToSection('transformation-engine')}
            className="px-7 py-3 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer hover:-translate-y-0.5"
          >
            Start Exploring
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('curated-experiences')}
            className="px-7 py-3 bg-white/90 hover:bg-white text-[#1D1C15] hover:text-[#006375] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Discover Experiences
          </button>
        </div>

        {/* Floating Search Bar */}
        <div className="w-full max-w-xl pt-2">
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white/95 backdrop-blur-md rounded-full border border-[#E7E2D7] shadow-xl p-1.5 sm:p-2 flex items-center justify-between transition-all focus-within:ring-2 focus-within:ring-[#006375]/30"
          >
            <div className="flex items-center gap-3 pl-3 sm:pl-4 flex-1">
              <Sparkles size={16} className="text-[#936C17] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
              className="px-5 sm:px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Search size={14} />
              <span>Search</span>
            </button>
          </form>
        </div>

        {/* Categories / Moods Pills */}
        <div className="w-full max-w-4xl pt-1">
          <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
            {categories.map((cat) => {
              const isSelected =
                activeCategory === cat ||
                (activeCategory?.startsWith('All') && cat.startsWith('All'));
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-medium active:scale-95 ${
                    isSelected
                      ? 'bg-[#1D1C15] text-[#FFF9EE] shadow-md ring-2 ring-[#1D1C15]/20 font-semibold scale-105'
                      : 'bg-white/85 hover:bg-white text-[#446271] hover:text-[#1D1C15] border border-[#E7E2D7]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="flex items-center justify-center gap-2 pt-1">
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
