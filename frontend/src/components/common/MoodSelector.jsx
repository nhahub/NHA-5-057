import {
  X,
  Moon,
  Coffee,
  Scroll,
  Sunset,
  Compass,
  Waves,
  SunMedium,
  Camera,
  Sun,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

const MOOD_OPTIONS = [
  { id: 'sunset', label: 'Sunset', icon: Sunset },
  { id: 'beach', label: 'Beach', icon: Waves },
  { id: 'photography', label: 'Photography', icon: Camera },
  { id: 'adventure', label: 'Adventure', icon: Compass },
  { id: 'nature', label: 'Nature', icon: SunMedium },
  { id: 'relaxation', label: 'Relaxation', icon: Coffee },
  { id: 'history', label: 'History', icon: Scroll },
  { id: 'golden-hour', label: 'Golden Hour', icon: Sun },
  { id: 'quiet-corners', label: 'Quiet Corners', icon: Moon },
  { id: 'slow-travel', label: 'Slow Travel', icon: Sparkles },
  { id: 'food', label: 'Food', icon: UtensilsCrossed },
];

export default function MoodSelector({ selectedMood, onSelectMood, onClear }) {
  return (
    <div className="w-full flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#765400]" />
          <span className="text-[#5E6B6E] text-[12px] font-semibold tracking-[0.6px] uppercase">
            CURATED MOOD PALETTE
          </span>
        </div>

        {selectedMood && (
          <button
            type="button"
            onClick={onClear}
            className="text-[#006375] hover:text-[#0e5c6b] text-[12px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear mood ({selectedMood})</span>
          </button>
        )}
      </div>

      {/* Mood Chips Palette */}
      <div className="flex flex-wrap gap-2 items-center pt-0.5">
        <button
          type="button"
          onClick={() => onSelectMood(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
            !selectedMood
              ? 'bg-[#006375] text-white shadow-xs'
              : 'bg-white/80 hover:bg-white text-[#3E484C] border border-[#E7E2D7]'
          }`}
        >
          All Moods
        </button>

        {MOOD_OPTIONS.map((mood) => {
          const isSelected =
            selectedMood?.toLowerCase() === mood.label.toLowerCase() ||
            selectedMood?.toLowerCase() === mood.id.toLowerCase();
          const IconComponent = mood.icon;

          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => onSelectMood(isSelected ? null : mood.label)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer ${
                isSelected
                  ? 'bg-[#006375] text-white shadow-xs ring-2 ring-[#006375]/25'
                  : 'bg-white/80 hover:bg-white text-[#1d1c15] border border-[#E7E2D7]/90'
              }`}
            >
              <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#765400]'}`} />
              <span>{mood.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
