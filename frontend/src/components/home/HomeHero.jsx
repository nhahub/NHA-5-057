import { ChevronLeft, ChevronRight, Compass, MapPin, Search, Sparkles, X } from 'lucide-react';
import HeroSuggestionsDropdown from './HeroSuggestionsDropdown';
import { useHomeHero } from '../../hooks/useHomeHero';

/**
 * Full-bleed homepage hero with landmark carousel, headline, and live search bar.
 */
export default function HomeHero({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  experiences = [],
  onScrollToSection,
}) {
  const h = useHomeHero({ searchQuery, setSearchQuery, setActiveCategory, experiences, onScrollToSection });

  return (
    <section
      className="relative w-full min-h-[600px] lg:min-h-[680px] flex items-center justify-center bg-[#FFF9EE] z-20"
      onMouseEnter={() => h.setIsPaused(true)}
      onMouseLeave={() => h.setIsPaused(false)}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {h.slides.map((s, idx) => (
          <div key={s.id || s.image} className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${idx === h.currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'}`}>
            <img src={s.image} alt={s.alt} className="w-full h-full object-cover object-center scale-105 transition-transform duration-7000" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFF9EE] via-[#FFF9EE]/30 to-black/25 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#FFF9EE]/85 pointer-events-none" />
      </div>

      {h.slides.length > 1 && (
        <>
          <button type="button" onClick={() => h.setCurrentSlide((p) => (p === 0 ? h.slides.length - 1 : p - 1))} aria-label="Previous Landmark" className="absolute left-3 sm:left-6 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#1D1C15] backdrop-blur-md border border-white/60 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => h.setCurrentSlide((p) => (p + 1) % h.slides.length)} aria-label="Next Landmark" className="absolute right-3 sm:right-6 z-20 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#1D1C15] backdrop-blur-md border border-white/60 shadow-md flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95">
            <ChevronRight size={20} />
          </button>
        </>
      )}

      <div className="relative z-10 max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-12 text-center flex flex-col items-center space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-[11px] font-bold tracking-[0.2em] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#B47B10] animate-pulse" />
            <span>{h.hero.eyebrow}</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E7E2D7] shadow-xs text-xs font-semibold text-[#1D1C15]">
            <MapPin size={13} className="text-[#B47B10]" />
            {h.slide.title && <span className="font-bold">{h.slide.title}</span>}
            {h.slide.title && h.slide.location && <span className="text-gray-300">•</span>}
            {h.slide.location && <span className="text-[#006375]">{h.slide.location}</span>}
          </div>
        </div>

        <div className="space-y-2 max-w-4xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-bold text-[#1D1C15] tracking-tight leading-[1.1]">
            {h.hero.headline} <br className="hidden sm:inline" />
            <span className="text-[#006375] font-serif italic font-normal">{h.hero.accentHeadline}</span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[#1D1C15] font-semibold max-w-2xl mx-auto leading-relaxed">
            {h.hero.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
          <button type="button" onClick={() => onScrollToSection('curated-experiences')} className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all cursor-pointer hover:-translate-y-0.5 inline-flex items-center gap-2">
            <Compass size={15} /><span>Curated Sanctuaries</span>
          </button>
          <button type="button" onClick={() => onScrollToSection('curated-experiences')} className="px-6 py-2.5 bg-white/90 hover:bg-white text-[#1D1C15] hover:text-[#006375] border border-[#E7E2D7] text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-2">
            <Sparkles size={14} className="text-[#B47B10]" /><span>Explore by Mood</span>
          </button>
        </div>

        <div ref={h.searchContainerRef} className="w-full max-w-xl pt-1 relative z-40">
          <form onSubmit={h.handleSearchSubmit} className="bg-white/95 backdrop-blur-md rounded-full border border-[#E7E2D7] shadow-xl p-1.5 sm:p-2 flex items-center justify-between transition-all focus-within:ring-2 focus-within:ring-[#006375]/30 relative z-30">
            <div className="flex items-center gap-3 pl-3 sm:pl-4 flex-1">
              <Sparkles size={16} className="text-[#B47B10] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => h.setShowSuggestions(true)}
                onChange={(e) => { setSearchQuery(e.target.value); h.setShowSuggestions(true); }}
                placeholder="What do you want to feel? (e.g. Sunset, Dahab, Silence)..."
                className="w-full text-xs sm:text-sm bg-transparent text-[#1D1C15] placeholder:text-gray-400 focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-[#1D1C15] p-1 cursor-pointer transition-colors" aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>
            <button type="submit" className="px-5 sm:px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95 shrink-0">
              <Search size={14} /><span>Search</span>
            </button>
          </form>

          {h.showSuggestions && (
            <HeroSuggestionsDropdown
              trimmedQ={h.trimmedQ}
              searchQuery={searchQuery}
              matchedMoods={h.matchedMoods}
              matchedExperiences={h.matchedExperiences}
              onSelectMood={h.handleSelectMoodSuggestion}
              onSelectExperience={h.handleSelectExperienceSuggestion}
              onSubmitSearch={h.handleSearchSubmit}
              onClose={() => h.setShowSuggestions(false)}
            />
          )}
        </div>

        <div className="flex items-center justify-center gap-2 pt-2">
          {h.slides.map((s, idx) => (
            <button key={s.id || s.image} type="button" onClick={() => h.setCurrentSlide(idx)} aria-label={`Go to slide ${idx + 1}`} className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${idx === h.currentSlide ? 'w-8 bg-[#006375]' : 'w-2 bg-[#1D1C15]/30 hover:bg-[#1D1C15]/60'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
