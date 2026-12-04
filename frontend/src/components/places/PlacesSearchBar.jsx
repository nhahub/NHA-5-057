import { MapPin, Search } from 'lucide-react';
import { GOVERNORATES } from '../../data/placesConstants';

export default function PlacesSearchBar({
  searchInput,
  setSearchInput,
  governorate,
  setGovernorate,
  placeholder,
  submitLabel,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl p-2 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#E7E2D7] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:ring-2 focus-within:ring-[#006375]/20 transition-all"
    >
      <div className="flex-1 flex items-center pl-3.5 gap-3">
        <Search className="w-4 h-4 text-[#5E6B6E] shrink-0" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={placeholder}
          className="w-full py-2.5 text-sm text-[#1D1C15] placeholder:text-[#5E6B6E]/70 focus:outline-none bg-transparent"
        />
      </div>

      <div className="flex items-center gap-2 sm:border-l sm:border-[#E7E2D7] sm:pl-3">
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5EFE6] border border-[#E7E2D7] flex-1 sm:flex-initial">
          <MapPin className="w-3.5 h-3.5 text-[#006375] shrink-0" />
          <select
            value={governorate}
            onChange={(e) => setGovernorate(e.target.value)}
            aria-label="Filter by Governorate"
            className="text-sm font-semibold text-[#1D1C15] focus:outline-none bg-transparent cursor-pointer pr-1"
          >
            {GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov === 'All' ? 'All Egypt' : gov}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#006375] hover:bg-[#004f5e] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0 shadow-xs"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
