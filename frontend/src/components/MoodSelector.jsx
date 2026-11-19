import React from 'react';
import { X, Moon, Coffee, Scroll, Sunset, Compass, Waves, SunMedium } from 'lucide-react';

const MOOD_OPTIONS = [
  { id: 'quiet-corners', label: 'Quiet Corners', icon: Moon },
  { id: 'local-hosts', label: 'Local Hosts', icon: Coffee },
  { id: 'oral-histories', label: 'Oral Histories', icon: Scroll },
  { id: 'golden-hour', label: 'Golden Hour', icon: Sunset },
  { id: 'slow-travel', label: 'Slow Travel', icon: Compass },
  { id: 'beach-relaxation', label: 'Beach & Marine', icon: Waves },
  { id: 'desert-solitude', label: 'Desert Solitude', icon: SunMedium },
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
            <X className="w-3 h-3" />
            Clear selection
          </button>
        )}
      </div>

      {/* Mood Chips Horizontal Scroll */}
      <div className="flex gap-2.5 items-center overflow-x-auto pb-1 scrollbar-none">
        {MOOD_OPTIONS.map((mood) => {
          const isSelected = selectedMood === mood.label || selectedMood === mood.id;
          const IconComponent = mood.icon;
          return (
            <button
              key={mood.id}
              type="button"
              onClick={() => onSelectMood(isSelected ? null : mood.label)}
              className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 active:scale-95 cursor-pointer ${
                isSelected
                  ? 'bg-[#147d92] text-white shadow-sm ring-2 ring-[#147d92]/30'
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
