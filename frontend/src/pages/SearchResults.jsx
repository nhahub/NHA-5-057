import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MessageSquare, RefreshCw, Search, X } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ExperienceCard from '../components/common/ExperienceCard';
import MemoryCard from '../components/common/MemoryCard';
import { useSearchResults } from '../hooks/useSearchResults';

// Global search results page across curated experiences and traveler memories.
export default function SearchResults() {
  const s = useSearchResults();

  return (
    <div className="min-h-screen bg-[#FFF9EE] text-[#1D1C15] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-10 md:gap-14">
        <section className="flex flex-col items-center text-center gap-6 pt-4">
          <div className="inline-flex items-center gap-2 bg-[#FFDEA6]/60 text-[#765400] text-[12px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#765400]" />
            <span>SEARCH ECHO EGYPT</span>
          </div>

          <div className="max-w-[760px] flex flex-col gap-3">
            <h1 className="text-[36px] sm:text-[44px] md:text-[50px] font-bold tracking-tight text-[#1D1C15] leading-[1.15] font-serif">
              Find What You Want to Remember
            </h1>
            <p className="text-[#3E484C] text-[15px] md:text-[17px] leading-relaxed">
              Search across Egypt&apos;s lived memories, curated sacred rituals, secret coastal sanctuaries, and unfiltered chronicles.
            </p>
          </div>

          <div className="w-full max-w-[920px] bg-white rounded-3xl p-4 md:p-6 shadow-xs border border-[#EDE8DD] flex flex-col gap-5">
            <form onSubmit={s.handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full bg-[#F9F3E8] border border-[#EDE8DD] rounded-2xl px-4 py-2 flex items-center gap-3 focus-within:border-[#006375]">
                <Search className="w-5 h-5 text-[#3E484C]/60 shrink-0" />
                <input
                  type="text" value={s.query} onChange={(e) => s.setQuery(e.target.value)}
                  placeholder="Type anything (e.g. sunset photography, Siwa silence, Dahab coast)..."
                  className="w-full bg-transparent text-[#1D1C15] placeholder-[#5E6B6E] text-[15px] py-2 focus:outline-none"
                />
                {s.query && (
                  <button type="button" onClick={s.clearSearch} className="text-[#5E6B6E] hover:text-[#1D1C15] p-1 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button type="submit" className="w-full sm:w-auto bg-[#006375] hover:bg-[#004f5e] text-white text-[14px] font-semibold px-8 py-3.5 rounded-2xl shadow-xs flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer">
                <span>Search</span><ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#F3EDE2] pt-1">
              {s.tabs.map((tab) => {
                const isActive = s.activeTab === tab.name;
                return (
                  <button
                    key={tab.name} type="button" onClick={() => s.setActiveTab(tab.name)}
                    className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                      isActive ? 'bg-[#006375] text-white shadow-xs' : 'bg-[#F3EDE2] hover:bg-[#EBDCC8] text-[#3E484C]'
                    }`}
                  >
                    <span>{tab.name}</span>
                    <span className={isActive ? 'text-white/80' : 'text-[#5E6B6E]'}>({tab.count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {s.loading ? (
          <div className="p-8 text-center bg-white/70 rounded-2xl border border-[#EDE8DD] my-4 flex items-center justify-center gap-2.5 text-[#006375] text-xs font-semibold">
            <RefreshCw size={16} className="animate-spin" /><span>Searching experiences...</span>
          </div>
        ) : (
          <section className="flex flex-col gap-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#EDE8DD] pb-4 gap-2">
              <div>
                <span className="text-[#5E6B6E] text-[12px] font-bold uppercase tracking-wider">SEARCH RESULTS</span>
                <h2 className="text-[#1D1C15] text-[24px] md:text-[30px] font-semibold tracking-tight mt-1 font-serif">
                  {s.query.trim() ? `Results for "${s.query}"` : 'All Available Records'}
                </h2>
              </div>
              <span className="text-[#5E6B6E] text-[13px] font-semibold">
                Found {s.searchResults.length} experiences and {s.memories.length} memories
              </span>
            </div>

            {(s.activeTab === 'All' || s.activeTab === 'Experiences') && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[#1D1C15] text-[20px] font-semibold flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#006375]" />
                    Curated Experiences
                    <span className="text-[#5E6B6E] text-[13px] font-normal">({s.searchResults.length})</span>
                  </h3>
                  <Link to="/experiences" className="text-[#006375] hover:underline text-[13px] font-semibold">See catalog →</Link>
                </div>

                {s.searchResults.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {s.searchResults.map((exp) => <ExperienceCard key={exp._id || exp.id} experience={exp} />)}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#EDE8DD] flex flex-col items-center gap-2.5">
                    <Compass className="w-8 h-8 text-[#006375]/60" />
                    <p className="text-[#1D1C15] text-[15px] font-bold">
                      No experiences matching {s.query ? `"${s.query}"` : 'your filters'}
                    </p>
                    <p className="text-[#5E6B6E] text-[12px] max-w-md">Try searching with broader terms or clear your search filters.</p>
                  </div>
                )}
              </div>
            )}

            {(s.activeTab === 'All' || s.activeTab === 'Memories') && (
              <div className="flex flex-col gap-5 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[#1D1C15] text-[20px] font-semibold flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-[#765400]" />
                    Lived Traveler Memories
                    <span className="text-[#5E6B6E] text-[13px] font-normal">({s.memories.length})</span>
                  </h3>
                  <Link to="/memories" className="text-[#006375] hover:underline text-[13px] font-semibold">Browse all memories →</Link>
                </div>

                {s.memories.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {s.memories.map((mem) => <MemoryCard key={mem._id || mem.id} memory={mem} />)}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#EDE8DD] flex flex-col items-center gap-2.5">
                    <MessageSquare className="w-8 h-8 text-[#765400]/60" />
                    <p className="text-[#1D1C15] text-[15px] font-bold">
                      No memories matching {s.query ? `"${s.query}"` : 'your search'} found
                    </p>
                    <p className="text-[#5E6B6E] text-[12px] max-w-md">Contribute your personal impressions and publish the first memory.</p>
                    <Link to="/memories/create" className="mt-1 px-4 py-2 bg-[#006375] text-white rounded-xl text-[12px] font-semibold hover:bg-[#004f5e] transition-colors">
                      Publish Memory
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
