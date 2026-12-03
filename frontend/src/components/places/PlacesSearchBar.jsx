import { Search } from 'lucide-react';
import { GOVERNORATES } from './placesConstants';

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
      className="bg-white rounded-[18px] p-2 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
    >
      <div className="flex-1 flex items-center pl-3 gap-3">
        <Search className="w-5 h-5 text-[#3e484c]/60 shrink-0" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={placeholder}
          className="w-full py-2.5 text-sm text-[#1D1C15] placeholder:text-[#888577] focus:outline-none bg-transparent"
        />
      </div>

      <div className="flex items-center gap-2">
        <select
          value={governorate}
          onChange={(e) => setGovernorate(e.target.value)}
          aria-label="Filter by Governorate"
          className="px-4 py-2.5 rounded-xl bg-[#FAF5EA] border border-[#E7E2D7] text-sm font-semibold text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
        >
          {GOVERNORATES.map((gov) => (
            <option key={gov} value={gov}>
              {gov === 'All' ? 'All Egypt' : gov}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-[#006375] hover:bg-[#0b2d3a] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
