import React from 'react';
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

export const MOOD_OPTIONS = [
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
          <span className="w-2 h-2 rounded-full bg-[#936c17]" />
          <span className="text-[#6e797c] text-[12px] font-semibold tracking-[0.6px] uppercase">
            CURATED MOOD PALETTE
          </span>
        </div>

        {selectedMood && (
          <button
            type="button"
            onClick={onClear}
            className="text-[#147d92] hover:text-[#0e5c6b] text-[12px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear mood ({selectedMood})</span>
          </button>
        )}
      </div>

      {/* Mood Chips Palette - Wrapped gracefully so all moods are visible without overflow */}
      <div className="flex flex-wrap gap-2 sm:gap-2.5 items-center pt-1">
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
              className={`px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 active:scale-95 cursor-pointer ${
                isSelected
                  ? 'bg-[#006375] text-white shadow-md ring-2 ring-[#006375]/30 scale-105'
                  : 'bg-[#f3ede2] hover:bg-[#eae1d2] text-[#1d1c15]'
              }`}
            >
              <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#936c17]'}`} />
              <span>{mood.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
