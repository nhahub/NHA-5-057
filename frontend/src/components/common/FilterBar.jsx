import { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Calendar, Check, ChevronDown, DollarSign, MapPin, RotateCcw } from 'lucide-react';
import { EGYPT_GOVERNORATES } from '../../data/egyptLocations';

const BUDGET_OPTIONS = [
  { label: 'Any Budget', value: null },
  { label: 'Up to 1,500 EGP', value: 1500 },
  { label: 'Up to 3,000 EGP', value: 3000 },
  { label: 'Up to 5,000 EGP', value: 5000 },
  { label: 'Up to 8,000 EGP', value: 8000 },
];

const DURATION_OPTIONS = ['Any Duration', '1 Day', '2-3 Days', '4+ Days'];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function FilterBar({ filters, onFilterChange, onReset, embedded = false }) {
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
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const hasLocation = Boolean(filters?.location && filters.location !== 'Egypt Wide');
  const hasBudget = Boolean(filters?.budget);
  const hasDuration = Boolean(filters?.duration);
  const hasSort = Boolean(filters?.sort && filters.sort !== 'featured');
  const hasAnyActive = hasLocation || hasBudget || hasDuration || hasSort;

  const activeSortLabel = SORT_OPTIONS.find((opt) => opt.value === (filters?.sort || 'featured'))?.label || 'Featured';

  const pillClass = (active) =>
    `min-h-[38px] border text-[13px] font-semibold px-3.5 py-2 rounded-xl shadow-2xs flex items-center gap-2 transition-all cursor-pointer ${
      active
        ? 'bg-[#006375]/8 border-[#006375]/40 text-[#006375]'
        : 'bg-white hover:bg-[#FAF6EE] border-[#E7E2D7] text-[#1D1C15]'
    }`;

  return (
    <div
      ref={containerRef}
      className={
        embedded
          ? 'w-full flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3'
          : 'w-full bg-[#F9F3E8] border border-[#EDE8DD] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3'
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6B6E] mr-1 hidden sm:inline">
          Filter by:
        </span>
        {/* Location Filter */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'location'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('location')}
            className={pillClass(hasLocation)}
          >
            <MapPin className="w-3.5 h-3.5 text-[#006375] shrink-0" />
            <span>{filters?.location || 'Egypt Wide'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#5E6B6E] transition-transform ${openDropdown === 'location' ? 'rotate-180' : ''}`} />
          </button>
          {openDropdown === 'location' && (
            <div
              role="listbox"
              className="absolute top-full left-0 mt-1.5 w-52 max-h-64 overflow-y-auto bg-white border border-[#EDE8DD] rounded-xl shadow-lg py-1.5 z-30"
            >
              {['Egypt Wide', ...EGYPT_GOVERNORATES.map(({ name }) => name)].map((loc) => {
                const selected = (filters?.location || 'Egypt Wide') === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      onFilterChange('location', loc);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3.5 py-2 text-[13px] hover:bg-[#F3EDE2] transition-colors cursor-pointer ${
                      selected ? 'font-bold text-[#006375] bg-[#006375]/5' : 'text-[#1D1C15]'
                    }`}
                  >
                    <span>{loc}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#006375]" />}
                  </button>
                );
              })}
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
            className={pillClass(hasBudget)}
          >
            <DollarSign className="w-3.5 h-3.5 text-[#765400] shrink-0" />
            <span>{filters?.budget ? `Up to ${Number(filters.budget).toLocaleString()} EGP` : 'Any Budget'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#5E6B6E] transition-transform ${openDropdown === 'budget' ? 'rotate-180' : ''}`} />
          </button>
          {openDropdown === 'budget' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-48 bg-white border border-[#EDE8DD] rounded-xl shadow-lg py-1.5 z-30">
              {BUDGET_OPTIONS.map((opt) => {
                const selected = (filters?.budget ?? null) === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      onFilterChange('budget', opt.value);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3.5 py-2 text-[13px] hover:bg-[#F3EDE2] transition-colors cursor-pointer ${
                      selected ? 'font-bold text-[#006375] bg-[#006375]/5' : 'text-[#1D1C15]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#006375]" />}
                  </button>
                );
              })}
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
            className={pillClass(hasDuration)}
          >
            <Calendar className="w-3.5 h-3.5 text-[#3E484C] shrink-0" />
            <span>{filters?.duration || 'Any Duration'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#5E6B6E] transition-transform ${openDropdown === 'duration' ? 'rotate-180' : ''}`} />
          </button>
          {openDropdown === 'duration' && (
            <div role="listbox" className="absolute top-full left-0 mt-1.5 w-44 bg-white border border-[#EDE8DD] rounded-xl shadow-lg py-1.5 z-30">
              {DURATION_OPTIONS.map((d) => {
                const val = d === 'Any Duration' ? null : d;
                const selected = (filters?.duration ?? null) === val;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      onFilterChange('duration', val);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3.5 py-2 text-[13px] hover:bg-[#F3EDE2] transition-colors cursor-pointer ${
                      selected ? 'font-bold text-[#006375] bg-[#006375]/5' : 'text-[#1D1C15]'
                    }`}
                  >
                    <span>{d}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#006375]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Sort & Reset */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#EDE8DD]">
        {hasAnyActive && onReset && (
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#765400] hover:text-[#1D1C15] px-2.5 py-1.5 rounded-lg hover:bg-white/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}

        <div className="relative">
          <button
            type="button"
            aria-expanded={openDropdown === 'sort'}
            aria-haspopup="listbox"
            onClick={() => toggleDropdown('sort')}
            className={pillClass(hasSort)}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#006375] shrink-0" />
            <span className="text-[#5E6B6E] font-medium">Sort:</span>
            <span>{activeSortLabel}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#5E6B6E] transition-transform ${openDropdown === 'sort' ? 'rotate-180' : ''}`} />
          </button>
          {openDropdown === 'sort' && (
            <div role="listbox" className="absolute top-full right-0 mt-1.5 w-48 bg-white border border-[#EDE8DD] rounded-xl shadow-lg py-1.5 z-30">
              {SORT_OPTIONS.map((opt) => {
                const selected = (filters?.sort || 'featured') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onFilterChange('sort', opt.value);
                      setOpenDropdown(null);
                    }}
                    className={`w-full flex items-center justify-between text-left px-3.5 py-2 text-[13px] hover:bg-[#F3EDE2] transition-colors cursor-pointer ${
                      selected ? 'font-bold text-[#006375] bg-[#006375]/5' : 'text-[#1D1C15]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#006375]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
