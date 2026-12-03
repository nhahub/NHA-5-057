import { LayoutGrid, Map as MapIcon, RefreshCw, Sparkles } from 'lucide-react';
import { SECTION_META, SECTION_TABS } from './placesConstants';
import PlacesSearchBar from './PlacesSearchBar';
import PlacesStylePills from './PlacesStylePills';

export default function PlacesHeader({
  section,
  viewMode,
  setViewMode,
  governorate,
  setGovernorate,
  style,
  setStyle,
  activeStyleList,
  searchInput,
  setSearchInput,
  mappableCount,
  source,
  loading,
  onRefresh,
  onSectionChange,
  onSearchSubmit,
}) {
  const meta = SECTION_META[section] || SECTION_META.hotels;

  return (
    <section className="flex flex-col gap-5 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12px] font-semibold">
          <span className="text-[#765400] tracking-[1.2px] uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A84F]" />
            GOOGLE PLACES CURATED
          </span>
          <span className="text-[#bec8cc]">•</span>
          <span className="text-[#3e484c] tracking-[0.48px]">{meta.eyebrow}</span>
        </div>

        {source && !loading && (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006375] hover:text-[#0b2d3a] bg-white border border-[#E7E2D7] px-3 py-1.5 rounded-full transition-colors cursor-pointer"
            title="Refresh latest ratings from Google Places"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Live Ratings
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 max-w-[850px]">
        <h1 className="text-[34px] sm:text-[44px] md:text-[50px] font-bold tracking-tight text-[#1D1C15] leading-[1.15]">
          {meta.titlePrefix} <span className="text-[#006375]">{meta.titleHighlight}</span>
        </h1>
        <p className="text-[#3e484c] text-[15px] md:text-[17px] leading-[26px]">{meta.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap p-1.5 bg-[#F4E8CF]/60 border border-[#E7E2D7] rounded-2xl gap-1.5">
          {SECTION_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSectionChange(id)}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                section === id
                  ? 'bg-[#006375] text-white shadow-sm'
                  : 'text-[#3e484c] hover:text-[#1D1C15] hover:bg-white/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 bg-white border border-[#E7E2D7] rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'grid' ? 'bg-[#1D1C15] text-[#FFDEA6]' : 'text-[#3e484c] hover:bg-[#FAF5EA]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'map' ? 'bg-[#1D1C15] text-[#FFDEA6]' : 'text-[#3e484c] hover:bg-[#FAF5EA]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Map ({mappableCount})
          </button>
        </div>
      </div>

      <PlacesSearchBar
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        governorate={governorate}
        setGovernorate={setGovernorate}
        placeholder={meta.placeholder}
        submitLabel={meta.submitLabel}
        onSubmit={onSearchSubmit}
      />

      <PlacesStylePills styles={activeStyleList} activeStyle={style} onSelectStyle={setStyle} />
    </section>
  );
}
