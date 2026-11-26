import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ExperienceCard from '../components/ExperienceCard';
import MoodSelector from '../components/MoodSelector';
import FilterBar from '../components/FilterBar';
import MapPreview from '../components/MapPreview';
import MemoryCard from '../components/MemoryCard';
import { useExplore } from '../hooks/useExplore';

/**
 * Main Explore Egypt discovery page: search, mood/filter controls, experiences grid, map, and memories.
 */
export default function Explore() {
  const e = useExplore();

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#1D1C15] selection:bg-[#006375] selection:text-white flex flex-col justify-between font-sans">
      <Navbar />

      <div className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-12 md:gap-16">
        <section className="flex flex-col gap-6 pt-2">
          <div className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="text-[#765400] tracking-[1.2px] uppercase">EXPLORE EGYPT</span>
            <span className="text-[#bec8cc]">•</span>
            <span className="text-[#3e484c] tracking-[0.48px]">Curated Sanctuaries</span>
          </div>

          <div className="flex flex-col gap-2 max-w-[850px]">
            <h1 className="text-[36px] sm:text-[46px] md:text-[54px] font-bold tracking-tight text-[#1D1C15] leading-[1.1]">
              What do you want to{' '}
              <span className="font-serif italic font-normal text-[#006375]">experience?</span>
            </h1>
            <p className="text-[#3e484c] text-[16px] md:text-[18px] leading-[28px]">
              Egypt told through living oral histories, verified quiet corners, and authentic local hosts.
            </p>
          </div>

          <form onSubmit={e.handleSearchSubmit} className="bg-white rounded-[16px] p-2 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex items-center gap-2 transition-shadow focus-within:shadow-[0px_10px_35px_-4px_rgba(0,99,117,0.15)]">
            <div className="flex-1 flex items-center pl-4 gap-3">
              <Search className="w-5 h-5 text-[#3e484c]/60 shrink-0" />
              <input
                type="text"
                value={e.searchQuery}
                onChange={(ev) => e.setSearchQuery(ev.target.value)}
                placeholder="Search by city, temple, mood (e.g. Luxor, Sunset, Felucca, Silence)..."
                className="w-full bg-transparent border-none outline-none text-[#1D1C15] text-[14px] md:text-[15px] placeholder-[#8a857c]"
              />
            </div>
            <button type="submit" className="bg-[#006375] hover:bg-[#004f5e] text-white text-[14px] font-semibold px-6 py-3 rounded-[12px] transition-colors shrink-0 shadow-xs cursor-pointer">
              Search
            </button>
          </form>

          <MoodSelector selectedMood={e.selectedMood} onSelectMood={e.setSelectedMood} onClear={() => e.setSelectedMood(null)} />
          <FilterBar filters={e.filters} onFilterChange={e.handleFilterChange} />
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#936C17]" />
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
              <p className="text-[#6e797c] text-sm max-w-md leading-relaxed">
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
              <span className="text-[#936C17] text-[12px] font-bold tracking-[1.2px] uppercase">COMMUNITY CHRONICLES</span>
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
      <Footer />
    </div>
  );
}
