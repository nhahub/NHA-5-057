import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Sparkles,
  X,
  ArrowRight,
  Check,
  Compass,
  MapPin,
  MessageSquare,
  User,
  Heart,
} from 'lucide-react';
import ExperienceCard from '../components/ExperienceCard';
import { EXPERIENCES, REAL_MEMORIES } from '../data/experiencesData';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q');
  const [query, setQuery] = useState(urlQuery !== null ? urlQuery : 'sunset photography');
  const [activeTab, setActiveTab] = useState('All');
  const [activeDnaFilters, setActiveDnaFilters] = useState(['Quiet Pacing', 'Coastal']);

  const dnaChips = [
    'Quiet Pacing',
    'Coastal',
    'Bedouin Tea',
    'Under 3,000 EGP',
    '90%+ DNA Match',
  ];

  const tabs = [
    { name: 'All', count: 48 },
    { name: 'Experiences', count: 18 },
    { name: 'Memories', count: 24 },
    { name: 'Destinations', count: 4 },
    { name: 'Kindred Travelers', count: 2 },
  ];

  const toggleDnaChip = (chip) => {
    setActiveDnaFilters((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  // Filter experiences based on query & DNA filters
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EXPERIENCES;

    return EXPERIENCES.filter((exp) => {
      const matchesSearch =
        exp.title.toLowerCase().includes(q) ||
        exp.location.toLowerCase().includes(q) ||
        (exp.governorate && exp.governorate.toLowerCase().includes(q)) ||
        exp.subtitle.toLowerCase().includes(q) ||
        (exp.moodTags && exp.moodTags.some((t) => t.toLowerCase().includes(q)));

      return matchesSearch;
    });
  }, [query]);

  // ECHO Cross-Ecosystem Synthesis cards (4 cards from Figma)
  const synthesisCards = [
    {
      id: 'dahab-coastal-retreat',
      match: 94,
      dnaTag: 'BECAUSE YOU LOVE TWILIGHT PHOTOGRAPHY',
      title: 'Dahab Lighthouse & Starlight Embers',
      desc: 'Unscripted dusk light over Sinai reef crests, accompanied by fireside Bedouin warmth…',
      tags: ['Blue Hour', 'Coastline', 'Bedouin Tea'],
      price: '1,850 EGP',
      image: EXPERIENCES[2].image,
    },
    {
      id: 'siwa-salt-pools',
      match: 96,
      dnaTag: 'BECAUSE YOU CRAVE DEEP STILLNESS',
      title: 'Siwa Salt Pools & Bir Wahed',
      desc: 'Hyper-saline crystalline basins mirroring the Sahara skyline with natural hot thermal springs…',
      tags: ['Absolute Silence', 'Thermal Springs', 'Salt Float'],
      price: '2,600 EGP',
      image: EXPERIENCES[1].image,
    },
    {
      id: 'theban-tombs-mudbrick',
      match: 89,
      dnaTag: 'BECAUSE YOU REVERE LIVING HISTORY',
      title: 'Theban Tombs & Mudbrick Paths',
      desc: 'Private twilight access to artisan tombs in Qurna with sunset tea overlooking the Nile…',
      tags: ['Heritage', 'Private Host', 'Archaeology'],
      price: '3,200 EGP',
      image: EXPERIENCES[3].image,
    },
    {
      id: 'elephantine-silent-sail',
      match: 87,
      dnaTag: 'BECAUSE YOU SEEK WATERBORNE SOLITUDE',
      title: 'Elephantine Island & Silent Sail',
      desc: 'A private meter-free wooden felucca circumnavigating Elephantine Island under Nubian songs…',
      tags: ['Slow Rhythms', 'Nubian Music', 'Felucca'],
      price: '1,400 EGP',
      image: EXPERIENCES[6].image,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fff9ee] text-[#1d1c15] selection:bg-[#ffdea6]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col gap-12 md:gap-16">

        {/* Section 1: Omnipresent Search & Discovery Hero */}
        <section className="flex flex-col items-center text-center gap-6 pt-4">
          <div className="inline-flex items-center gap-2 bg-[#ffdea6]/60 text-[#765400] text-[12px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#765400]" />
            <span>SEARCH ECHO EGYPT</span>
          </div>

          <div className="max-w-[760px] flex flex-col gap-3">
            <h1 className="text-[36px] sm:text-[44px] md:text-[50px] font-bold tracking-tight text-[#1d1c15] leading-[1.15]">
              Find What You Want to Remember
            </h1>
            <p className="text-[#3e484c] text-[16px] md:text-[18px] leading-[26px]">
              Search across Egypt's lived memories, curated sacred rituals, secret coastal sanctuaries, and kindred wanderers.
            </p>
          </div>

          {/* Hero Multi-Facet Search Apparatus */}
          <div className="w-full max-w-[920px] bg-white rounded-[20px] p-4 md:p-6 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.08)] border border-[#ede8dd] flex flex-col gap-5">
            {/* Search Input Bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full bg-[#f9f3e8] border border-[#ede8dd] rounded-[14px] px-4 py-2 flex items-center gap-3 focus-within:border-[#147d92]">
                <Search className="w-5 h-5 text-[#3e484c]/60 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type anything (e.g. sunset photography, Siwa silence, Nubian sail)..."
                  className="w-full bg-transparent text-[#1d1c15] placeholder-[#6e797c] text-[16px] py-2 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-[#6e797c] hover:text-[#1d1c15] p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto bg-[#147d92] hover:bg-[#0f6778] text-white text-[15px] font-semibold px-8 py-3.5 rounded-[12px] shadow-sm flex items-center justify-center gap-2 transition-all shrink-0 active:scale-95"
              >
                <span>Explore Results</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Dynamic Category Counts (Pill Nav) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#f3ede2] pt-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.name;
                return (
                  <button
                    key={tab.name}
                    type="button"
                    onClick={() => setActiveTab(tab.name)}
                    className={`px-3 py-1.5 rounded-[10px] text-[13px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#147d92] text-white shadow-sm'
                        : 'bg-[#f3ede2] hover:bg-[#ebdcc8] text-[#3e484c]'
                    }`}
                  >
                    <span>{tab.name}</span>
                    <span className={isActive ? 'text-white/80' : 'text-[#6e797c]'}>
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant DNA Filters */}
            <div className="flex flex-wrap items-center gap-2 text-left">
              <span className="text-[#6e797c] text-[11px] font-bold tracking-wider uppercase mr-1">
                FILTER DNA:
              </span>
              {dnaChips.map((chip) => {
                const isSelected = activeDnaFilters.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleDnaChip(chip)}
                    className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#c4e4f6] text-[#006375] border border-[#006375]/30'
                        : 'bg-white border border-[#ede8dd] text-[#3e484c] hover:bg-[#f3ede2]'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-[#006375]" />}
                    <span>{chip}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: "ECHO Knows What You Might Love" (Cross-Ecosystem Synthesis) */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-bold text-[#147d92] tracking-wider uppercase">
                <Sparkles className="w-4 h-4 text-[#d6a84f]" />
                <span>BASED ON YOUR TRAVEL DNA</span>
              </div>
              <h2 className="text-[#1d1c15] text-[24px] md:text-[30px] font-semibold tracking-tight mt-1">
                ECHO Knows What You Might Love
              </h2>
              <p className="text-[#3e484c] text-[15px] mt-1 max-w-[650px]">
                Synthesized directly from your Travel DNA preferences: slow tempos, warm twilight, quiet desert acoustics, and historical respect.
              </p>
            </div>

            <div className="bg-[#f3ede2] text-[#765400] text-[12px] font-semibold px-3 py-1.5 rounded-full self-start md:self-auto">
              Active Profile: Twilight Wanderer & Archivist
            </div>
          </div>

          {/* 4 Curated Synthesis Vector Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {synthesisCards.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-[16px] overflow-hidden border border-[#ede8dd] shadow-sm flex flex-col justify-between hover:shadow-md transition-all group"
              >
                <div>
                  <div className="relative h-[180px] overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 bg-[#fff9ee]/90 text-[#006375] text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#147d92]" />
                      {card.match}% Match
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                      <span className="text-[10px] tracking-wider font-bold text-[#ffdea6] uppercase block">
                        {card.dnaTag}
                      </span>
                      <h4 className="text-[16px] font-bold leading-snug line-clamp-2 mt-0.5">
                        {card.title}
                      </h4>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col gap-2.5">
                    <p className="text-[#3e484c] text-[13px] leading-[20px] line-clamp-2">
                      {card.desc}
                    </p>

                    <div className="flex flex-wrap gap-1 mt-1">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-[#f3ede2] text-[#3e484c] text-[11px] font-medium px-2 py-0.5 rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between border-t border-[#f3ede2] mt-2">
                  <div>
                    <span className="text-[#6e797c] text-[10px] uppercase font-bold block">Investment</span>
                    <span className="text-[#765400] text-[14px] font-bold">{card.price}</span>
                  </div>

                  <Link
                    to={`/experiences/${card.id}`}
                    className="bg-[#147d92] hover:bg-[#0f6778] text-white text-[12px] font-semibold px-3.5 py-1.5 rounded-[8px] transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Multi-Faceted Search Results for Query */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#ede8dd] pb-4 gap-2">
            <div>
              <span className="text-[#6e797c] text-[12px] font-bold uppercase tracking-wider">
                SEARCH RESULTS
              </span>
              <h2 className="text-[#1d1c15] text-[24px] md:text-[30px] font-semibold tracking-tight mt-1">
                Results for "{query}"
              </h2>
            </div>
            <span className="text-[#6e797c] text-[13px] font-semibold">
              Sorted by: <span className="text-[#147d92]">Travel DNA Relevance</span>
            </span>
          </div>

          {/* Facet Subsection A: Curated Experiences */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[#1d1c15] text-[20px] font-semibold flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#147d92]" />
                Curated Experiences
                <span className="text-[#6e797c] text-[13px] font-normal">
                  ({searchResults.length} {searchResults.length === 1 ? 'match' : 'matches'})
                </span>
              </h3>
              <Link to="/explore" className="text-[#147d92] hover:underline text-[13px] font-semibold">
                See all experiences →
              </Link>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.slice(0, 6).map((exp) => (
                  <ExperienceCard key={exp.id} experience={exp} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-[16px] p-8 text-center border border-[#ede8dd] flex flex-col items-center gap-3">
                <Compass className="w-8 h-8 text-[#147d92]/60" />
                <p className="text-[#1d1c15] text-[16px] font-bold">
                  No curated experiences found matching "{query}"
                </p>
                <p className="text-[#6e797c] text-[13px] max-w-md">
                  Try searching with broader terms like "Coast", "Cairo", "Dahab", or "Sunset".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchParams({});
                  }}
                  className="mt-1 px-4 py-2 bg-[#147d92] text-white rounded-[10px] text-[13px] font-semibold hover:bg-[#006375] transition-colors cursor-pointer"
                >
                  View All Experiences
                </button>
              </div>
            )}
          </div>

          {/* Facet Subsection B: Lived Memories from Wanderers */}
          <div className="flex flex-col gap-4 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[#1d1c15] text-[20px] font-semibold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#936c17]" />
                Lived Memories from Wanderers
                <span className="text-[#6e797c] text-[13px] font-normal">(2 featured)</span>
              </h3>
              <Link to="/memories" className="text-[#147d92] hover:underline text-[13px] font-semibold">
                Browse all 24 memories →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {REAL_MEMORIES.map((memory) => (
                <div
                  key={memory.id}
                  className="bg-white rounded-[16px] p-5 border border-[#ede8dd] shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={memory.avatar}
                        alt={memory.author}
                        className="w-10 h-10 rounded-full object-cover border border-[#147d92]"
                      />
                      <div>
                        <div className="text-[#1d1c15] font-bold text-[14px]">{memory.author}</div>
                        <div className="text-[#6e797c] text-[11px]">{memory.traveledDate}</div>
                      </div>
                    </div>
                    <span className="text-[#765400] bg-[#f3ede2] text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#936c17]" />
                      <span>{memory.location}</span>
                    </span>
                  </div>

                  <p className="text-[#1d1c15] text-[14px] leading-[22px] italic">
                    {memory.quote}
                  </p>

                  <div className="grid grid-cols-2 gap-2 h-[120px] rounded-[10px] overflow-hidden">
                    {memory.images.map((img, i) => (
                      <img key={i} src={img} alt="" className="w-full h-full object-cover" />
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#f3ede2] pt-3">
                    <div className="flex items-center gap-3 text-[#6e797c] text-[12px]">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-[#e11d48] fill-[#e11d48]" />
                        <span>{memory.likes}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-[#147d92]" />
                        <span>{memory.comments}</span>
                      </span>
                    </div>

                    <Link
                      to={`/experiences/${memory.connectedExperienceId}`}
                      className="bg-[#147d92] text-white text-[12px] font-semibold px-3 py-1.5 rounded-[8px] flex items-center gap-1.5"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      I Want This Experience
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Facet Subsection C: Destinations & Kindred Travelers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {/* Destinations */}
            <div className="bg-white rounded-[16px] p-5 border border-[#ede8dd] shadow-sm flex flex-col gap-3">
              <h4 className="text-[#1d1c15] text-[17px] font-bold flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#147d92]" />
                Destinations with Sunset Allure
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/experiences/dahab-coastal-retreat"
                  className="p-3 rounded-[12px] bg-[#f9f3e8] hover:bg-[#ede3d2] transition-colors flex flex-col gap-1"
                >
                  <span className="font-bold text-[#1d1c15] text-[14px]">Dahab</span>
                  <span className="text-[#6e797c] text-[11px]">12 Curated Memories</span>
                  <span className="text-[#006375] text-[11px] font-semibold">96% Sunset Affinity</span>
                </Link>
                <Link
                  to="/experiences/alexandria-sunset-escape"
                  className="p-3 rounded-[12px] bg-[#f9f3e8] hover:bg-[#ede3d2] transition-colors flex flex-col gap-1"
                >
                  <span className="font-bold text-[#1d1c15] text-[14px]">Alexandria</span>
                  <span className="text-[#6e797c] text-[11px]">9 Curated Memories</span>
                  <span className="text-[#006375] text-[11px] font-semibold">94% Sunset Affinity</span>
                </Link>
              </div>
            </div>

            {/* Kindred Travelers */}
            <div className="bg-white rounded-[16px] p-5 border border-[#ede8dd] shadow-sm flex flex-col gap-3">
              <h4 className="text-[#1d1c15] text-[17px] font-bold flex items-center gap-2">
                <User className="w-4 h-4 text-[#765400]" />
                Kindred Travelers Sharing Affinity
              </h4>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between p-2 rounded-[10px] hover:bg-[#f9f3e8] transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#147d92]/10 text-[#147d92] font-bold flex items-center justify-center text-[12px]">
                      KM
                    </div>
                    <div>
                      <div className="font-bold text-[#1d1c15] text-[13px]">Karim Mansour</div>
                      <div className="text-[#6e797c] text-[11px]">Analog Film • Cairo & Aswan</div>
                    </div>
                  </div>
                  <button type="button" className="text-[#147d92] text-[12px] font-semibold border border-[#147d92]/30 px-2.5 py-1 rounded-[8px] hover:bg-[#147d92] hover:text-white transition-colors">
                    Connect
                  </button>
                </div>

                <div className="flex items-center justify-between p-2 rounded-[10px] hover:bg-[#f9f3e8] transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#936c17]/10 text-[#936c17] font-bold flex items-center justify-center text-[12px]">
                      SH
                    </div>
                    <div>
                      <div className="font-bold text-[#1d1c15] text-[13px]">Salma Hassan</div>
                      <div className="text-[#6e797c] text-[11px]">Golden-Hour Lights • Dahab</div>
                    </div>
                  </div>
                  <button type="button" className="text-[#147d92] text-[12px] font-semibold border border-[#147d92]/30 px-2.5 py-1 rounded-[8px] hover:bg-[#147d92] hover:text-white transition-colors">
                    Connect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: "The Complete Discovery Flow" Infographic Card */}
        <section className="bg-[#ede8dd] rounded-[24px] p-6 md:p-8 border border-[#e7e2d7] flex flex-col gap-6">
          <div className="text-center max-w-[700px] mx-auto">
            <span className="text-[#765400] text-[11px] font-bold tracking-widest uppercase">
              THE ECHO JOURNEY ARC
            </span>
            <h3 className="text-[#1d1c15] text-[22px] md:text-[26px] font-semibold mt-1">
              The Complete Discovery Flow
            </h3>
            <p className="text-[#3e484c] text-[14px] mt-1">
              “Don't search for a tourist spot. Find the feeling you want to keep forever.”
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {[
              { step: '01', title: 'Mood & Map', desc: 'Filter by pacing, light, quiet acoustics, guides.' },
              { step: '02', title: 'Destination', desc: 'Uncrowded sacred geography beyond arrivals.' },
              { step: '03', title: 'Memory', desc: 'Read unfiltered journal entries written on voyages.' },
              { step: '04', title: 'Experience', desc: 'Book authentic ritual held with local native keepers.' },
              { step: '05', title: 'AI Tuning', desc: 'Smart dynamic adjustments to match your body clock.' },
              { step: '06', title: 'ECHO Journey', desc: 'Live peaceful expedition with offline sanctuary access.' },
            ].map((st) => (
              <div key={st.step} className="bg-white rounded-[14px] p-3.5 border border-[#ede8dd] flex flex-col gap-1.5 shadow-sm">
                <span className="w-6 h-6 rounded-full bg-[#147d92]/10 text-[#147d92] text-[11px] font-bold flex items-center justify-center">
                  {st.step}
                </span>
                <span className="font-bold text-[#1d1c15] text-[13px]">{st.title}</span>
                <p className="text-[#6e797c] text-[11px] leading-[16px]">{st.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Can't find the exact feeling? Banner */}
        <section className="bg-[#1d1c15] text-[#fff9ee] rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="flex flex-col gap-1.5 max-w-[600px]">
            <div className="inline-flex items-center gap-1.5 text-[#ffdea6] text-[11px] font-bold uppercase tracking-wider">
              <span>✦</span>
              <span>Seasonal Concierge</span>
            </div>
            <h3 className="text-[22px] md:text-[26px] font-bold text-white">
              Can't find the exact feeling?
            </h3>
            <p className="text-[#bec8cc] text-[14px] md:text-[15px] leading-[22px]">
              Let the ECHO AI Experience Designer synthesize an individualized, poetic itinerary across Egypt in seconds based on your Travel DNA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/explore"
              className="bg-[#936c17] hover:bg-[#7b5912] text-white text-[14px] font-semibold px-6 py-3.5 rounded-[12px] transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Open AI Experience Designer</span>
            </Link>
            <Link
              to="/explore"
              className="bg-white/10 hover:bg-white/15 text-white text-[14px] font-semibold px-5 py-3.5 rounded-[12px] transition-colors"
            >
              Browse Curated Map
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
