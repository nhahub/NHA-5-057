import { ChevronLeft, ChevronRight, MapPin, Search, Sparkles, X } from 'lucide-react';
import HeroSuggestionsDropdown from './HeroSuggestionsDropdown';
import { useHomeHero } from '../../hooks/useHomeHero';

// Full-bleed homepage hero with landmark carousel, headline, and live search bar.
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
      className="relative w-full min-h-[600px] lg:min-h-[680px] flex items-center justify-center bg-[#0B2D3A] z-20"
      onMouseEnter={() => h.setIsPaused(true)}
      onMouseLeave={() => h.setIsPaused(false)}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {h.slides.map((s, idx) => (
          <div key={s.id || s.image} className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${idx === h.currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'}`}>
            <img src={s.image} alt={s.alt} className="w-full h-full object-cover object-center scale-105 transition-transform duration-7000" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B2D3A]/50 via-[#0B2D3A]/35 to-[#0B2D3A]/65 pointer-events-none" />
      </div>

      {h.slides.length > 1 && (
        <>
          <button type="button" onClick={() => h.setCurrentSlide((p) => (p === 0 ? h.slides.length - 1 : p - 1))} aria-label="Previous Landmark" className="hidden sm:flex absolute left-4 lg:left-8 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-md border border-white/25 shadow-md items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => h.setCurrentSlide((p) => (p + 1) % h.slides.length)} aria-label="Next Landmark" className="hidden sm:flex absolute right-4 lg:right-8 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-md border border-white/25 shadow-md items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95">
            <ChevronRight size={20} />
          </button>
        </>
      )}

      <div className="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center flex flex-col items-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FFF9EE]">
          <span className="w-2 h-2 rounded-full bg-[#D6A84F]" />
          <span>{h.hero.eyebrow}</span>
        </div>

        <div className="space-y-3 max-w-4xl">
          <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-bold text-[#FFF9EE] tracking-tight leading-[1.12] drop-shadow-sm">
            {h.hero.headline}
            <span className="block text-[#D6A84F] font-serif italic font-semibold mt-1">{h.hero.accentHeadline}</span>
          </h1>
          <p className="text-sm sm:text-base text-[#FFF9EE]/90 font-normal max-w-xl mx-auto leading-relaxed">
            {h.hero.description}
          </p>
        </div>

        <div ref={h.searchContainerRef} className="w-full max-w-xl relative z-40">
          <form onSubmit={h.handleSearchSubmit} className="bg-[#FFF9EE] rounded-full border border-[#E7E2D7] shadow-2xl p-1.5 sm:p-2 flex items-center justify-between transition-all focus-within:ring-2 focus-within:ring-[#D6A84F]/60 relative z-30">
            <div className="flex items-center gap-3 pl-3 sm:pl-4 flex-1">
              <Sparkles size={16} className="text-[#765400] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => h.setShowSuggestions(true)}
                onChange={(e) => { setSearchQuery(e.target.value); h.setShowSuggestions(true); }}
                placeholder="What do you want to feel? (e.g. Sunset, Dahab, Silence)..."
                className="w-full text-xs sm:text-sm bg-transparent text-[#1D1C15] placeholder:text-[#5E6B6E] focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="text-[#5E6B6E] hover:text-[#1D1C15] p-1 cursor-pointer transition-colors" aria-label="Clear search">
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

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => onScrollToSection('curated-experiences')} className="px-5 py-2 bg-white/15 hover:bg-white/25 text-[#FFF9EE] border border-white/25 backdrop-blur-md text-xs font-semibold rounded-full transition-all cursor-pointer inline-flex items-center gap-2">
            <Sparkles size={13} className="text-[#D6A84F]" /><span>Explore by Mood</span>
          </button>
          {(h.slide.title || h.slide.location) && (
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/25 backdrop-blur-md border border-white/15 text-xs font-medium text-[#FFF9EE]">
              <MapPin size={13} className="text-[#D6A84F]" />
              {h.slide.title && <span className="font-semibold">{h.slide.title}</span>}
              {h.slide.title && h.slide.location && <span className="text-white/50">•</span>}
              {h.slide.location && <span className="text-[#D6A84F] font-semibold">{h.slide.location}</span>}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 pt-1">
          {h.slides.map((s, idx) => (
            <button key={s.id || s.image} type="button" onClick={() => h.setCurrentSlide(idx)} aria-label={`Go to slide ${idx + 1}`} className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${idx === h.currentSlide ? 'w-8 bg-[#D6A84F]' : 'w-2 bg-white/40 hover:bg-white/70'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
