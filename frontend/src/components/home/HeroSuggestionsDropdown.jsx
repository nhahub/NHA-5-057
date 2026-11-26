import {
  ArrowRight,
  Camera,
  Coffee,
  Compass,
  MapPin,
  Scroll,
  Sparkle,
  Sparkles,
  SunMedium,
  Sunset,
  Waves,
} from 'lucide-react';

const MOOD_ICONS = {
  Sunset, Beach: Waves, Photography: Camera, Adventure: Compass, Nature: SunMedium,
  Relaxation: Coffee, History: Scroll, Food: Coffee, 'Slow Travel': Sparkles,
  'Golden Hour': Sunset, 'Quiet Corners': Sparkle,
};

/**
 * Live search suggestions dropdown for HomeHero (mood chips + matching experiences).
 */
export default function HeroSuggestionsDropdown({
  trimmedQ,
  searchQuery,
  matchedMoods,
  matchedExperiences,
  onSelectMood,
  onSelectExperience,
  onSubmitSearch,
  onClose,
}) {
  return (
    <div className="absolute left-0 right-0 top-full mt-2.5 bg-white/98 backdrop-blur-2xl border border-[#E7E2D7] rounded-3xl shadow-2xl p-4 sm:p-5 z-50 text-left animate-in fade-in zoom-in-95 duration-150 space-y-4 max-h-[min(480px,75vh)] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between border-b border-[#F3EDE2] pb-2 shrink-0">
        <span className="text-[11px] font-bold text-[#765400] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles size={13} className="text-[#B47B10]" />
          <span>{trimmedQ ? 'Matching Results & Suggestions' : 'Popular Destinations & Moods'}</span>
        </span>
        <span className="text-[10px] text-gray-400">Click to filter directly</span>
      </div>

      {matchedMoods.length > 0 && (
        <div className="space-y-1.5 shrink-0">
          <span className="text-[10px] font-bold text-[#6E797C] uppercase tracking-wider block">Curated Moods</span>
          <div className="flex flex-wrap gap-1.5">
            {matchedMoods.map((mood) => {
              const IconComp = MOOD_ICONS[mood] || Sparkles;
              return (
                <button
                  key={mood}
                  type="button"
                  onClick={() => onSelectMood(mood)}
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
                onClick={() => onSelectExperience(exp)}
                className="w-full text-left p-2.5 hover:bg-[#F7F2E7] rounded-2xl transition-all cursor-pointer flex items-center justify-between group border border-transparent hover:border-[#E7E2D7]/70"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#EFE8DA] border border-[#E7E2D7]">
                    <img src={expImg} alt={exp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-[#1D1C15] group-hover:text-[#006375] truncate transition-colors">
                      {exp.name || exp.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-[#767367] mt-0.5 truncate">
                      <span className="flex items-center gap-1 text-[#006375] font-semibold">
                        <MapPin size={11} /><span>{exp.location}</span>
                      </span>
                      <span>•</span><span>{exp.category || 'Curated'}</span>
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
              <p className="font-semibold text-[#1D1C15]">No sanctuaries found for &ldquo;{searchQuery}&rdquo;</p>
              <p className="text-gray-400 text-[11px]">Try searching by destination (e.g. Dahab, Aswan) or mood (Sunset, Silence)</p>
            </div>
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-[#F3EDE2] flex items-center justify-between text-[11px] shrink-0">
        <button type="button" onClick={onSubmitSearch} className="text-[#006375] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1">
          <span>Search all experiences for &ldquo;{searchQuery || 'all'}&rdquo;</span>
          <ArrowRight size={11} />
        </button>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
          Close
        </button>
      </div>
    </div>
  );
}
