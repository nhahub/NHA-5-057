import React, { useState } from 'react';
import { MapPin, DollarSign, Calendar, Sparkles, Users, ChevronDown } from 'lucide-react';

export default function FilterBar({ filters, onFilterChange }) {
  const [openDropdown, setOpenDropdown] = useState(null);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <div className="w-full bg-[#f9f3e8] border border-[#ede8dd] rounded-[16px] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
      {/* Filter triggers row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Location Filter */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleDropdown('location')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#147d92]" />
            <span>{filters?.location || 'Egypt Wide'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6e797c]" />
          </button>
          {openDropdown === 'location' && (
            <div className="absolute top-full left-0 mt-1.5 w-44 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {['Egypt Wide', 'Alexandria', 'Cairo', 'Dahab', 'Siwa', 'Luxor', 'Aswan', 'Red Sea'].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    onFilterChange('location', loc);
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-[#f3ede2] transition-colors ${
                    filters?.location === loc ? 'font-bold text-[#147d92]' : 'text-[#1d1c15]'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Budget Filter */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleDropdown('budget')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <DollarSign className="w-3.5 h-3.5 text-[#765400]" />
            <span>{filters?.budget ? `Up to ${filters.budget} EGP` : 'Up to 3,000 EGP'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6e797c]" />
          </button>
          {openDropdown === 'budget' && (
            <div className="absolute top-full left-0 mt-1.5 w-48 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {[1500, 3000, 5000, 8000].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    onFilterChange('budget', b);
                    setOpenDropdown(null);
                  }}
                  className="w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-[#f3ede2] text-[#1d1c15] transition-colors"
                >
                  Up to {b.toLocaleString()} EGP
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Duration Filter */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleDropdown('duration')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-[#3e484c]" />
            <span>{filters?.duration || 'Weekend'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6e797c]" />
          </button>
          {openDropdown === 'duration' && (
            <div className="absolute top-full left-0 mt-1.5 w-40 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {['Any Duration', 'Half Day', '1 Day', 'Weekend', '3-4 Days'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    onFilterChange('duration', d);
                    setOpenDropdown(null);
                  }}
                  className="w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-[#f3ede2] text-[#1d1c15] transition-colors"
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Match Filter */}
        <button
          type="button"
          onClick={() => onFilterChange('match', filters?.match === 85 ? null : 85)}
          className={`border text-[13px] font-bold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-1.5 transition-colors ${
            filters?.match
              ? 'bg-[#147d92] text-white border-[#147d92]'
              : 'bg-white hover:bg-neutral-50 text-[#147d92] border-[#e7e2d7]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>85%+ Match</span>
        </button>

        {/* Travel Style */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleDropdown('style')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-[#3e484c]" />
            <span>{filters?.style || 'Couple'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6e797c]" />
          </button>
          {openDropdown === 'style' && (
            <div className="absolute top-full left-0 mt-1.5 w-40 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {['Solo', 'Couple', 'Family', 'Small Group'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    onFilterChange('style', s);
                    setOpenDropdown(null);
                  }}
                  className="w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-[#f3ede2] text-[#1d1c15] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Side Widgets (Matching Figma: Cost Breakdown & Best Time) */}
      <div className="hidden xl:flex items-center gap-3">
        {/* Cost Breakdown Widget */}
        <div className="bg-white border border-[#ede8dd] rounded-[12px] p-2.5 shadow-sm text-[12px] w-[210px]">
          <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#f3ede2]">
            <span className="text-[#6e797c] font-semibold tracking-wider text-[10px] uppercase">Cost Breakdown</span>
            <span className="text-[#765400] font-bold">3,000 EGP</span>
          </div>
          <div className="flex justify-between text-[#3e484c] text-[11px] leading-tight">
            <span>Transport: 800</span>
            <span>Food: 900</span>
          </div>
          <div className="flex justify-between text-[#3e484c] text-[11px] leading-tight mt-0.5">
            <span>Activities: 1,000</span>
            <span>Stay: 300</span>
          </div>
        </div>

        {/* Best Time Widget */}
        <div className="bg-white border border-[#ede8dd] rounded-[12px] p-2.5 shadow-sm text-[12px] w-[210px]">
          <div className="text-[#6e797c] font-semibold tracking-wider text-[10px] uppercase mb-0.5">Best Time To Visit</div>
          <div className="text-[#1d1c15] font-bold text-[12px]">Oct–Nov • Mar–Apr</div>
          <p className="text-[#6e797c] text-[10px] line-clamp-1">Cooler mornings, golden light</p>
        </div>
      </div>
    </div>
  );
}
