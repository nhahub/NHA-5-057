const clsx = (...classes) => classes.filter(Boolean).join(' ');
import React, { useState, useEffect } from 'react';
import { Sparkles, Search, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

const HERO_SLIDES = [
  {
    image: '/hero-nile.jpg',
    title: 'Nile Felucca at Sunset',
    location: 'Aswan & Nile Valley',
    alt: 'Traditional Nile Felucca sailing under golden Egyptian sunset',
  },
  {
    image: '/hero-pyramids.jpg',
    title: 'The Great Pyramids of Giza',
    location: 'Giza Plateau, Cairo',
    alt: 'The timeless Great Pyramids of Giza under warm desert sunlight',
  },
  {
    image: '/hero-karnak.jpg',
    title: 'Grand Columns of Karnak Temple',
    location: 'Thebes & Karnak, Luxor',
    alt: 'Ancient monumental pharaonic stone columns of Karnak Temple',
  },
  {
    image: '/hero-abusimbel.jpg',
    title: 'Colossal Temple of Abu Simbel',
    location: 'Nubia, Lake Nasser',
    alt: 'Ancient monumental rock-cut temple of Ramesses II at Abu Simbel',
  },
];

const HomeHero = ({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  categories,
  onScrollToSection,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // 🔄 Automatic Carousel cycling every 5.5 seconds (paused on hover)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const activeSlideData = HERO_SLIDES[currentSlide];

  return (
    <section 
      className={clsx('relative', 'w-full', 'min-h-[600px]', 'lg:min-h-[680px]', 'flex', 'items-center', 'justify-center', 'overflow-hidden', 'bg-[#FFF9EE]')}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 🖼️ Carousel Slides with Luxurious Smooth Cross-Fade */}
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === currentSlide;
        return (
          <div
            key={slide.image}
            className={clsx(
              'absolute', 'inset-0', 'w-full', 'h-full', 'transition-opacity', 'duration-1000', 'ease-in-out',
              isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
            )}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className={clsx(
                'w-full', 'h-full', 'object-cover', 'object-center', 'brightness-100', 'contrast-[1.03]',
                'transition-transform', 'duration-7000', 'ease-out',
                isActive ? 'scale-105' : 'scale-100'
              )}
            />
          </div>
        );
      })}

      {/* 🌤️ Balanced Luminous Overlay (Clear, Crisp & Vivid — NOT washed out) */}
      <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-t', 'from-[#FFF9EE]', 'via-[#FFF9EE]/30', 'to-black/25', 'pointer-events-none')}></div>
      <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-b', 'from-black/15', 'via-transparent', 'to-[#FFF9EE]/85', 'pointer-events-none')}></div>

      {/* 🧭 Carousel Arrow Controls (Visible on hover and touch) */}
      <button
        type="button"
        onClick={handlePrevSlide}
        aria-label="Previous Landmark"
        className={clsx(
          'absolute', 'left-3', 'sm:left-6', 'z-20', 'w-10', 'h-10', 'sm:w-11', 'sm:h-11',
          'rounded-full', 'bg-white/80', 'hover:bg-white', 'text-[#1D1C15]', 'backdrop-blur-md',
          'border', 'border-white/60', 'shadow-md', 'flex', 'items-center', 'justify-center',
          'transition-all', 'cursor-pointer', 'hover:scale-105', 'active:scale-95'
        )}
      >
        <ChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={handleNextSlide}
        aria-label="Next Landmark"
        className={clsx(
          'absolute', 'right-3', 'sm:right-6', 'z-20', 'w-10', 'h-10', 'sm:w-11', 'sm:h-11',
          'rounded-full', 'bg-white/80', 'hover:bg-white', 'text-[#1D1C15]', 'backdrop-blur-md',
          'border', 'border-white/60', 'shadow-md', 'flex', 'items-center', 'justify-center',
          'transition-all', 'cursor-pointer', 'hover:scale-105', 'active:scale-95'
        )}
      >
        <ChevronRight size={20} />
      </button>

      {/* 🏛️ Center Content Container with Crisp Protective Clarity */}
      <div className={clsx('relative', 'z-10', 'max-w-[1180px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'pt-14', 'pb-24', 'text-center', 'flex', 'flex-col', 'items-center', 'space-y-6')}>

        {/* Top Badges Row: Journal Status & Active Landmark Location */}
        <div className={clsx('flex', 'flex-wrap', 'items-center', 'justify-center', 'gap-2.5')}>
          <div className={clsx('inline-flex', 'items-center', 'gap-2', 'px-3.5', 'py-1.5', 'rounded-full', 'bg-white/95', 'backdrop-blur-md', 'border', 'border-[#E7E2D7]', 'shadow-xs', 'text-[10px]', 'sm:text-[11px]', 'font-bold', 'tracking-[0.2em]', 'text-[#1D1C15]', 'uppercase')}>
            <span className={clsx('w-2', 'h-2', 'rounded-full', 'bg-[#936C17]', 'animate-pulse')}></span>
            <span>Authentic Egypt Travel Journal</span>
          </div>

          <div className={clsx('inline-flex', 'items-center', 'gap-2', 'px-3.5', 'py-1.5', 'rounded-full', 'bg-white/95', 'backdrop-blur-md', 'border', 'border-[#E7E2D7]', 'shadow-xs', 'text-xs', 'font-semibold', 'text-[#1D1C15]', 'transition-all', 'duration-500')}>
            <MapPin size={13} className={clsx('text-[#936C17]', 'shrink-0')} />
            <span className={clsx('font-bold', 'text-[#1D1C15]')}>{activeSlideData.title}</span>
            <span className={clsx('text-gray-300')}>•</span>
            <span className={clsx('text-[#006375]', 'font-semibold')}>{activeSlideData.location}</span>
          </div>
        </div>

        {/* Main Headline with Clean Luxury Legibility */}
        <div className={clsx('space-y-3', 'max-w-4xl')}>
          <h1 className={clsx(
            'text-4xl', 'sm:text-5xl', 'md:text-6xl', 'lg:text-[68px]', 'font-bold',
            'text-[#1D1C15]', 'tracking-tight', 'leading-[1.08]'
          )}>
            Don’t Just Visit Egypt. <br className={clsx('hidden', 'sm:inline')} />
            <span className={clsx('text-[#006375]', 'font-serif', 'italic', 'font-normal')}>Live a Story.</span>
          </h1>

          {/* Subtitle Description */}
          <p className={clsx(
            'text-sm', 'sm:text-base', 'md:text-lg', 'text-[#1D1C15]', 'font-semibold',
            'max-w-2xl', 'mx-auto', 'leading-relaxed'
          )}>
            Discover real memories, find experiences that match you, and turn someone else’s story into your own.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className={clsx('flex', 'flex-wrap', 'items-center', 'justify-center', 'gap-3.5', 'pt-2')}>
          <button
            type="button"
            onClick={() => onScrollToSection('transformation-engine')}
            className={clsx('px-6', 'sm:px-7', 'py-3', 'bg-[#006375]', 'hover:bg-[#004f5e]', 'text-white', 'text-xs', 'sm:text-sm', 'font-semibold', 'rounded-xl', 'shadow-md', 'transition-all', 'cursor-pointer', 'transform', 'hover:-translate-y-0.5')}
          >
            Start Exploring
          </button>

          <button
            type="button"
            onClick={() => onScrollToSection('curated-experiences')}
            className={clsx('px-6', 'sm:px-7', 'py-3', 'bg-white/90', 'hover:bg-white', 'text-[#1D1C15]', 'hover:text-[#006375]', 'border', 'border-[#E7E2D7]', 'text-xs', 'sm:text-sm', 'font-semibold', 'rounded-xl', 'shadow-xs', 'transition-all', 'cursor-pointer')}
          >
            Discover Experiences
          </button>
        </div>

        {/* 🔍 Interactive Floating Search Bar */}
        <div className={clsx('w-full', 'max-w-xl', 'pt-4')}>
          <div className={clsx('bg-white/95', 'backdrop-blur-md', 'rounded-full', 'border', 'border-[#E7E2D7]', 'shadow-xl', 'p-1.5', 'sm:p-2', 'flex', 'items-center', 'justify-between', 'transition-all', 'focus-within:ring-2', 'focus-within:ring-[#006375]/30', 'focus-within:border-[#006375]')}>
            <div className={clsx('flex', 'items-center', 'gap-3', 'pl-3', 'sm:pl-4', 'flex-1')}>
              <Sparkles size={16} className={clsx('text-[#936C17]', 'shrink-0')} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What do you want to feel?"
                className={clsx('w-full', 'text-xs', 'sm:text-sm', 'bg-transparent', 'text-[#1D1C15]', 'placeholder:text-gray-400', 'focus:outline-none')}
              />
            </div>
            <button
              type="button"
              onClick={() => onScrollToSection('curated-experiences')}
              className={clsx('px-5', 'sm:px-6', 'py-2.5', 'bg-[#006375]', 'hover:bg-[#004f5e]', 'text-white', 'text-xs', 'sm:text-sm', 'font-semibold', 'rounded-full', 'shadow-xs', 'inline-flex', 'items-center', 'gap-2', 'cursor-pointer', 'transition-all')}
            >
              <Search size={14} />
              <span>Search</span>
            </button>
          </div>
        </div>

        {/* 🏷️ Filter Categories Pill Row */}
        <div className={clsx('w-full', 'max-w-4xl', 'pt-2')}>
          <div className={clsx('flex', 'items-center', 'justify-center', 'gap-2', 'flex-wrap', 'text-xs')}>
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer font-medium ${
                    isActive
                      ? 'bg-[#1D1C15] text-[#FFF9EE] shadow-xs'
                      : 'bg-white/85 hover:bg-white text-[#446271] border border-[#E7E2D7] hover:text-[#1D1C15]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 📍 Interactive Slide Indicators */}
        <div className={clsx('flex', 'items-center', 'justify-center', 'gap-2', 'pt-3')}>
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
              className={clsx(
                'h-2', 'rounded-full', 'transition-all', 'duration-300', 'cursor-pointer',
                idx === currentSlide ? 'w-8 bg-[#006375]' : 'w-2 bg-[#1D1C15]/30 hover:bg-[#1D1C15]/60'
              )}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default HomeHero;
