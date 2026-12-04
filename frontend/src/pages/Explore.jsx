import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Search, SlidersHorizontal, X } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import ExperienceCard from '../components/common/ExperienceCard';
import MoodSelector from '../components/common/MoodSelector';
import FilterBar from '../components/common/FilterBar';
import PageEyebrow from '../components/layout/PageEyebrow';
import MapPreview from '../components/common/MapPreview';
import MemoryCard from '../components/common/MemoryCard';
import { useExplore } from '../hooks/useExplore';

// Main Explore Egypt discovery page: search, mood/filter controls, experiences grid, map, and memories.
export default function Explore() {
  const e = useExplore();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFiltersCount = [
    e.selectedMood,
    e.filters?.location && e.filters.location !== 'Egypt Wide' ? e.filters.location : null,
    e.filters?.budget,
    e.filters?.duration,
    e.filters?.sort && e.filters.sort !== 'featured' ? e.filters.sort : null,
  ].filter(Boolean).length;

  return (
    <MainLayout>
      <div className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-6 md:gap-8">
        <section className="flex flex-col gap-3 pt-1">
          <div>
            <PageEyebrow label="Explore Egypt" sublabel="Curated Sanctuaries" />
            <h1 className="text-[28px] sm:text-[34px] md:text-[40px] font-bold tracking-tight text-[#1D1C15] leading-[1.12] mt-1">
              What do you want to{' '}
              <span className="font-serif italic font-normal text-[#006375]">experience?</span>
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <form onSubmit={e.handleSearchSubmit} className="flex-1 bg-white rounded-[14px] p-1.5 shadow-[0px_6px_24px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex items-center gap-2 transition-shadow focus-within:shadow-[0px_10px_35px_-4px_rgba(0,99,117,0.15)]">
              <div className="flex-1 flex items-center pl-3.5 gap-2.5">
                <Search className="w-4 h-4 text-[#3e484c]/60 shrink-0" />
                <input
                  type="text"
                  value={e.searchQuery}
                  onChange={(ev) => e.setSearchQuery(ev.target.value)}
                  placeholder="Search by city, temple, mood (e.g. Luxor, Alexandria, Sunset)..."
                  className="w-full bg-transparent border-none outline-none text-[#1D1C15] text-[14px] placeholder-[#8a857c]"
                />
              </div>
              <button type="submit" className="bg-[#006375] hover:bg-[#004f5e] text-white text-[13px] font-semibold px-5 py-2.5 rounded-[10px] transition-colors shrink-0 shadow-xs cursor-pointer">
                Search
              </button>
            </form>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] border text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                filtersOpen || activeFiltersCount > 0
                  ? 'bg-[#006375] text-white border-[#006375] shadow-xs'
                  : 'bg-white text-[#1D1C15] border-[#ede8dd] hover:bg-[#F9F3E8]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                  filtersOpen || activeFiltersCount > 0 ? 'bg-white text-[#006375]' : 'bg-[#006375] text-white'
                }`}>
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={e.resetFilters}
                className="inline-flex items-center justify-center gap-1 px-3 py-3 rounded-[14px] border border-[#ede8dd] bg-white hover:bg-[#F9F3E8] text-[#765400] text-[12px] font-semibold transition-colors cursor-pointer shrink-0"
                title="Reset all filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {filtersOpen && (
            <div className="bg-[#F9F3E8]/90 border border-[#E7E2D7] rounded-2xl p-4 space-y-3.5">
              <MoodSelector selectedMood={e.selectedMood} onSelectMood={e.setSelectedMood} onClear={() => e.setSelectedMood(null)} />
              <div className="border-t border-[#E7E2D7]/90 pt-3">
                <FilterBar embedded filters={e.filters} onFilterChange={e.handleFilterChange} onReset={e.resetFilters} />
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#765400]" />
                <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight">Curated For You</h2>
              </div>
              <p className="text-[#3e484c] text-[15px] mt-0.5">
                Showing {e.filteredExperiences.length} authentic experience{e.filteredExperiences.length === 1 ? '' : 's'}
                {e.selectedMood ? ` matching mood "${e.selectedMood}"` : ''}.
              </p>
            </div>
            {e.filteredExperiences.length > 0 && (
              <Link to="/search" className="text-[#006375] hover:text-[#004f5e] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto">
                <span>View search console</span><ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {e.loading ? (
            <div className="p-12 text-center bg-white/80 rounded-[20px] border border-[#ede8dd] flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-semibold text-[#006375] uppercase tracking-wider">Loading experiences...</span>
            </div>
          ) : e.filteredExperiences.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {e.filteredExperiences.map((exp) => <ExperienceCard key={exp._id || exp.id} experience={exp} />)}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] p-10 md:p-14 text-center border border-[#ede8dd] shadow-2xs flex flex-col items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#f3ede2] text-[#006375] flex items-center justify-center border border-[#ede8dd]">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No Experiences Found</h3>
              <p className="text-[#5E6B6E] text-sm max-w-md leading-relaxed">
                No experiences match your search criteria. Try adjusting your filters or resetting your search to explore all available journeys.
              </p>
              <button type="button" onClick={e.resetFilters} className="mt-2 px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all cursor-pointer">
                Reset All Filters
              </button>
            </div>
          )}

          {!e.loading && e.experiencePage < e.experiencePages && (
            <div className="text-center">
              <button type="button" onClick={e.loadMoreExperiences} disabled={e.loadingMore} className="rounded-full border border-[#006375] px-5 py-2.5 text-sm font-semibold text-[#006375] disabled:opacity-60">
                {e.loadingMore ? 'Loading…' : 'Load more experiences'}
              </button>
            </div>
          )}
        </section>

        {e.trendingExperiences.length > 0 && (
          <section className="flex flex-col gap-6">
            <div>
              <span className="text-[#006375] text-[12px] font-bold tracking-[1.2px] uppercase">CURATOR'S LEDGER</span>
              <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">Trending Off-Path Journeys</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7"><ExperienceCard experience={e.trendingExperiences[0]} layout="editorial-wide" /></div>
              {e.trendingExperiences[1] && <div className="lg:col-span-5"><ExperienceCard experience={e.trendingExperiences[1]} layout="editorial-tall" /></div>}
            </div>
          </section>
        )}

        <MapPreview experiences={e.filteredExperiences} />

        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[#765400] text-[12px] font-bold tracking-[1.2px] uppercase">COMMUNITY CHRONICLES</span>
              <h2 className="text-[#1D1C15] text-[24px] md:text-[28px] font-semibold tracking-tight mt-0.5">Real Memories from Travelers</h2>
            </div>
            <Link to="/memories" className="text-[#006375] hover:text-[#004f5e] text-[14px] font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto">
              <span>Read all traveler stories</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {e.memories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {e.memories.slice(0, 4).map((memory) => <MemoryCard key={memory._id || memory.id} memory={memory} />)}
            </div>
          ) : (
            <div className="bg-white rounded-[20px] p-8 text-center border border-[#ede8dd] shadow-2xs space-y-2">
              <p className="text-sm font-semibold text-[#1D1C15]">No memories published yet</p>
              <p className="text-xs text-[#767367]">Be the first voyager to immortalize an authentic Egyptian memory.</p>
              <Link to="/create-memory" className="inline-block mt-2 px-4 py-2 bg-[#006375] text-white text-xs font-semibold rounded-xl hover:bg-[#004f5e] transition-colors">
                + Share a Memory
              </Link>
            </div>
          )}
        </section>

        <section className="bg-[#ede8dd] rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#e7e2d7] shadow-sm">
          <div className="flex items-center gap-4 max-w-[620px]">
            <div className="w-12 h-12 rounded-[16px] bg-[#ffdea6] text-[#765400] flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-6 h-6 text-[#765400]" />
            </div>
            <div>
              <h3 className="text-[#1D1C15] text-[18px] md:text-[20px] font-semibold">Looking for an unlisted custom story?</h3>
              <p className="text-[#3e484c] text-[14px] md:text-[15px] mt-1 leading-[22px]">
                Our curated archive updates in real-time as guides and voyagers record verified experiences across Egypt.
              </p>
            </div>
          </div>
          <Link to="/trips" className="bg-[#1D1C15] hover:bg-black text-[#FFF9EE] text-[14px] font-semibold px-6 py-3.5 rounded-[12px] transition-colors shrink-0 shadow-sm">
            Plan in Trip Itineraries
          </Link>
        </section>
      </div>
    </MainLayout>
  );
}
