import { useEffect, useRef, useState } from 'react';
import { MapPin, DollarSign, Calendar, Users, ChevronDown } from 'lucide-react';
import { EGYPT_GOVERNORATES } from '../data/egyptLocations';

export default function FilterBar({ filters, onFilterChange }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!openDropdown) return undefined;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdown]);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <div ref={containerRef} className="w-full bg-[#f9f3e8] border border-[#ede8dd] rounded-[16px] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
      {/* Filter triggers row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Location Filter */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'location'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('location')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#006375]" />
            <span>{filters?.location || 'Egypt Wide'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5E6B6E]" />
          </button>
          {openDropdown === 'location' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-44 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {['Egypt Wide', ...EGYPT_GOVERNORATES.map(({ name }) => name)].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    onFilterChange('location', loc);
                    setOpenDropdown(null);
                  }}
                  className={`w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-[#f3ede2] transition-colors ${
                    filters?.location === loc ? 'font-bold text-[#006375]' : 'text-[#1d1c15]'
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
            aria-expanded={openDropdown === 'budget'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('budget')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <DollarSign className="w-3.5 h-3.5 text-[#765400]" />
            <span>{filters?.budget ? `Up to ${filters.budget} EGP` : 'Up to 3,000 EGP'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5E6B6E]" />
          </button>
          {openDropdown === 'budget' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-48 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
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
            aria-expanded={openDropdown === 'duration'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('duration')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-[#3e484c]" />
              <span>{filters?.duration || 'Any Duration'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5E6B6E]" />
          </button>
          {openDropdown === 'duration' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-40 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
              {['Any Duration', '1 Day', '2-3 Days', '4+ Days'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    onFilterChange('duration', d === 'Any Duration' ? null : d);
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

        {/* Travel Style */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'style'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('style')}
            className="bg-white hover:bg-neutral-50 border border-[#e7e2d7] text-[#1d1c15] text-[13px] font-semibold px-3 py-2 rounded-[12px] shadow-sm flex items-center gap-2 transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-[#3e484c]" />
            <span>{filters?.style || 'Couple'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#5E6B6E]" />
          </button>
          {openDropdown === 'style' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-40 bg-white border border-[#ede8dd] rounded-[12px] shadow-lg py-1.5 z-30">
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
    </div>
  );
}
