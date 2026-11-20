import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bookmark, 
  Trash2, 
  MapPin, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Compass,
  Star,
  ExternalLink
} from 'lucide-react';

const INITIAL_SAVED_EXPERIENCES = [
  {
    id: 'exp-1',
    type: 'experience',
    title: 'Dahab Sunset Escape',
    location: 'Dahab, South Sinai',
    duration: '2 Days / 1 Night',
    price: 2750,
    matchPercent: 93,
    category: 'Coastal Sanctuary',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
    description: 'Quiet beaches, golden-hour photography spots, and slow evenings with Sheikh Mansour brewing sweet desert sage tea over acacia wood.',
    link: '/experiences/dahab-sunset-escape'
  },
  {
    id: 'exp-2',
    type: 'experience',
    title: 'Alexandria Golden Hour Seashore Walk',
    location: 'Alexandria Coastline',
    duration: '2 Days / 1 Night',
    price: 2450,
    matchPercent: 94,
    category: 'Heritage & Sea',
    image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80',
    description: 'Golden light across the Mediterranean coast, quiet patisseries, and vintage café conversations in the historic district.',
    link: '/experiences/dahab-sunset-escape'
  },
  {
    id: 'exp-3',
    type: 'experience',
    title: 'Siwa Salt Pools & Star Sanctuary',
    location: 'Siwa Oasis, Western Desert',
    duration: '3 Days / 2 Nights',
    price: 3800,
    matchPercent: 96,
    category: 'Desert Oasis',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    description: 'Floating in cyan salt lakes, date palm groves, and untouched astrophotography under desert dark-sky preserves.',
    link: '/experiences/dahab-sunset-escape'
  }
];

const INITIAL_SAVED_MEMORIES = [
  {
    id: 'mem-1',
    type: 'memory',
    author: 'Nouran Khalil',
    authorLocation: 'Cairo · 91% Resonance',
    location: 'Nuweiba, Sinai',
    title: 'Dawn tide cadence over the Gulf of Aqaba',
    quote: 'Recorded the morning tide cadence in Nuweiba. Nothing equals dawn over the Gulf of Aqaba with hot sage tea.',
    date: 'March 2026',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    tags: ['Quietude', 'Soundscapes']
  },
  {
    id: 'mem-2',
    type: 'memory',
    author: 'Layla Soliman',
    authorLocation: 'Alexandria · 85% Resonance',
    location: 'Fouad Street, Alexandria',
    title: 'Antique gramophone workshop & coastal nostalgia',
    quote: 'Found an antique gramophone workshop off Fouad Street. Timeless hospitality and mint tea from Ustaz Adel.',
    date: 'February 2026',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    tags: ['Architecture', 'Folklore']
  }
];

export default function Saved() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'experiences' | 'memories'
  const [experiences, setExperiences] = useState(INITIAL_SAVED_EXPERIENCES);
  const [memories, setMemories] = useState(INITIAL_SAVED_MEMORIES);
  const [toast, setToast] = useState({ show: false, msg: '' });

  const handleRemoveExperience = (id) => {
    setExperiences((prev) => prev.filter((item) => item.id !== id));
    showToast('Experience removed from your saved collection');
  };

  const handleRemoveMemory = (id) => {
    setMemories((prev) => prev.filter((item) => item.id !== id));
    showToast('Memory removed from your saved collection');
  };

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 2500);
  };

  const totalSavedCount = experiences.length + memories.length;

  return (
    <div className="w-full bg-[#FFF9EE] py-8 sm:py-12 px-4 sm:px-8 lg:px-14 max-w-[1440px] mx-auto text-[#1D1C15] space-y-8 min-h-[80vh]">
      
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1D1C15] text-[#FFDEA6] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 border border-[#E7E2D7]/20">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E7E2D7]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#936C17] uppercase mb-1.5">
            <Bookmark size={15} className="fill-[#936C17]" />
            <span>Voyager Dossier · Preserved Collection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Saved Experiences & Memories
          </h1>
          <p className="text-sm text-[#626053] mt-1.5 max-w-2xl leading-relaxed">
            Your personal treasury of preserved journeys, authentic traveler stories, and slow-travel moments ready to be lived.
          </p>
        </div>

        {/* Counter Badge */}
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 rounded-2xl shadow-2xs self-start sm:self-auto shrink-0 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#E6F3F5] text-[#006375] flex items-center justify-center font-bold text-sm">
            {totalSavedCount}
          </div>
          <div className="text-xs">
            <span className="font-bold text-[#1D1C15] block">Saved Items</span>
            <span className="text-[#888577]">{experiences.length} Exps · {memories.length} Mems</span>
          </div>
        </div>
      </div>

      {/* Navigation Filter Tabs */}
      <div className="flex items-center gap-4 sm:gap-6 border-b border-[#E7E2D7] text-xs sm:text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`pb-3 transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          All Saved ({totalSavedCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('experiences')}
          className={`pb-3 transition-all cursor-pointer ${
            activeTab === 'experiences'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          Experiences ({experiences.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('memories')}
          className={`pb-3 transition-all cursor-pointer ${
            activeTab === 'memories'
              ? 'text-[#006375] font-bold border-b-2 border-[#006375]'
              : 'text-[#888577] hover:text-[#1D1C15]'
          }`}
        >
          Memories ({memories.length})
        </button>
      </div>

      {/* Empty State */}
      {totalSavedCount === 0 && (
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4 my-10">
          <div className="w-16 h-16 rounded-full bg-[#F5EFE6] text-[#006375] flex items-center justify-center mx-auto">
            <Bookmark size={28} />
          </div>
          <h3 className="text-xl font-serif font-bold text-[#1D1C15]">No Saved Items Yet</h3>
          <p className="text-xs text-[#626053] leading-relaxed">
            Browse our curated Egypt experiences and traveler stories to start building your personal journey treasury.
          </p>
          <button
            type="button"
            onClick={() => navigate('/experiences/dahab-sunset-escape')}
            className="px-6 py-3 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <span>Explore Dahab Sunset Escape</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Section 1: Saved Experiences */}
      {(activeTab === 'all' || activeTab === 'experiences') && experiences.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-[#1D1C15]">
              Saved Experiences
            </h2>
            <span className="text-xs text-[#888577]">
              {experiences.length} Experiences Preserved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experiences.map((exp) => (
              <div 
                key={exp.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail with overlay tags */}
                  <div className="relative h-48 w-full overflow-hidden bg-[#E7E2D7]">
                    <img 
                      src={exp.image} 
                      alt={exp.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-medium text-white flex items-center gap-1">
                      <MapPin size={11} className="text-[#FFDEA6]" />
                      <span>{exp.location}</span>
                    </div>

                    <div className="absolute top-3 right-3 bg-[#006375] text-white px-2.5 py-1 rounded-full text-[10px] font-bold shadow-xs">
                      {exp.matchPercent}% MATCH
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#888577]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#936C17]">
                        {exp.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-[#006375]" />
                        {exp.duration}
                      </span>
                    </div>

                    <h3 className="text-base font-serif font-bold text-[#1D1C15] group-hover:text-[#006375] transition-colors">
                      {exp.title}
                    </h3>

                    <p className="text-xs text-[#626053] line-clamp-2 leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-5 pt-0 border-t border-[#E7E2D7]/60 flex items-center justify-between gap-3 mt-4">
                  <div>
                    <span className="text-[10px] text-[#888577] block">Est. Allocation</span>
                    <span className="text-base font-serif font-bold text-[#006375]">
                      {exp.price.toLocaleString()} EGP
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(exp.id)}
                      aria-label="Remove experience"
                      className="p-2 text-[#888577] hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove from saved"
                    >
                      <Trash2 size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(exp.link)}
                      className="px-4 py-2 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Plan Trip</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Saved Memories */}
      {(activeTab === 'all' || activeTab === 'memories') && memories.length > 0 && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-[#1D1C15]">
              Saved Traveler Memories
            </h2>
            <span className="text-xs text-[#888577]">
              {memories.length} Memories Preserved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {memories.map((mem) => (
              <div 
                key={mem.id}
                className="bg-[#FFFDF9] rounded-2xl border border-[#E7E2D7] p-5 shadow-xs flex flex-col sm:flex-row gap-5 items-start justify-between"
              >
                <div className="w-full sm:w-44 h-36 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0">
                  <img 
                    src={mem.image} 
                    alt={mem.title}
                    className="w-full h-full object-cover" 
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between h-full space-y-3 w-full">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#888577] mb-1">
                      <span className="font-bold text-[#006375]">{mem.author}</span>
                      <span>{mem.date}</span>
                    </div>

                    <h3 className="text-sm font-serif font-bold text-[#1D1C15]">
                      {mem.title}
                    </h3>

                    <blockquote className="text-xs italic text-[#626053] leading-relaxed mt-1 border-l-2 border-[#936C17] pl-3">
                      "{mem.quote}"
                    </blockquote>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E7E2D7]/60">
                    <span className="text-[11px] text-[#888577] flex items-center gap-1">
                      <MapPin size={12} className="text-[#006375]" />
                      {mem.location}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveMemory(mem.id)}
                      className="p-1.5 text-[#888577] hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove from saved"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
