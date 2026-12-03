import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Compass } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { SavedExperienceCard, SavedMemoryCard, SavedPlaceCard } from '../components/saved/SavedCards';
import { useSaved } from '../hooks/useSaved';

// Saved Experiences & Chronicles bookmark collection page.
export default function Saved() {
  const navigate = useNavigate();
  const s = useSaved();

  const tabs = [
    { id: 'all', label: `All Saved (${s.totalSavedCount})` },
    { id: 'experiences', label: `Experiences (${s.experiences.length})` },
    { id: 'places', label: `Stays & Dining (${s.places.length})` },
    { id: 'memories', label: `Memories (${s.memories.length})` },
  ];

  return (
    <MainLayout>
      <div className="w-full bg-[#FFF9EE] py-8 sm:py-12 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15] space-y-8 min-h-[80vh]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E7E2D7]">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#936C17] uppercase mb-1.5">
              <Bookmark size={15} className="fill-[#936C17]" />
              <span>Voyager Dossier · Preserved Sanctuaries</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
              Saved Experiences & Chronicles
            </h1>
            <p className="text-sm text-[#626053] mt-1.5 max-w-2xl leading-relaxed">
              Your personal treasury of preserved journeys, authentic traveler stories, and slow-travel sanctuaries ready to be lived.
            </p>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 rounded-2xl shadow-2xs self-start sm:self-auto shrink-0 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#E6F3F5] text-[#006375] flex items-center justify-center font-bold text-sm">
              {s.totalSavedCount}
            </div>
            <div className="text-xs">
              <span className="font-bold text-[#1D1C15] block">Saved Items</span>
              <span className="text-[#888577]">{s.experiences.length} Exps · {s.places.length} Places · {s.memories.length} Chronicles</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 border-b border-[#E7E2D7] text-xs sm:text-sm font-semibold">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => s.setActiveTab(tab.id)}
              className={`pb-3 transition-all cursor-pointer ${
                s.activeTab === tab.id ? 'text-[#006375] font-bold border-b-2 border-[#006375]' : 'text-[#888577] hover:text-[#1D1C15]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {s.totalSavedCount === 0 && (
          <div className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4 my-10">
            <div className="w-16 h-16 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
              <Bookmark size={28} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No Saved Items Yet</h3>
            <p className="text-xs text-[#626053] leading-relaxed">
              Explore our curated Egyptian sanctuaries and traveler chronicles to begin bookmarking your personal journey ledger.
            </p>
            <button
              type="button"
              onClick={() => navigate('/experiences')}
              className="px-6 py-3 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Compass size={15} /><span>Explore Egyptian Sanctuaries</span><ArrowRight size={14} />
            </button>
          </div>
        )}

        {(s.activeTab === 'all' || s.activeTab === 'experiences') && s.experiences.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#1D1C15]">Saved Sanctuaries</h2>
              <span className="text-xs text-[#888577]">{s.experiences.length} Experiences Preserved</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {s.experiences.map((exp) => (
                <SavedExperienceCard key={exp._id || exp.id} exp={exp} onRemove={s.handleRemoveExperience} />
              ))}
            </div>
          </section>
        )}

        {(s.activeTab === 'all' || s.activeTab === 'places') && s.places.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#1D1C15]">Saved Stays &amp; Dining</h2>
              <span className="text-xs text-[#888577]">{s.places.length} Places Saved</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {s.places.map((place) => (
                <SavedPlaceCard key={place.placeId || place.id} place={place} onRemove={s.handleRemovePlace} />
              ))}
            </div>
          </section>
        )}

        {(s.activeTab === 'all' || s.activeTab === 'memories') && s.memories.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#1D1C15]">Preserved Chronicles & Traveler Stories</h2>
              <span className="text-xs text-[#888577]">{s.memories.length} Chronicles Saved</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {s.memories.map((mem) => (
                <SavedMemoryCard key={mem._id || mem.id} mem={mem} onRemove={s.handleRemoveMemory} />
              ))}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
