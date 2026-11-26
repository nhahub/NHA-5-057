import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import MainLayout from '../layouts/MainLayout';
import { savedManager } from '../services/savedManager';
import { formatExperienceDuration } from '../utils/experienceDuration';

export default function Saved() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'experiences' | 'memories'
  const [experiences, setExperiences] = useState(() => savedManager.getSavedExperiences());
  const [memories, setMemories] = useState(() => savedManager.getSavedMemories());
  const [toast, setToast] = useState({ show: false, msg: '' });

  // Sync state with global savedManager events
  useEffect(() => {
    const handleSavedChange = () => {
      setExperiences(savedManager.getSavedExperiences());
      setMemories(savedManager.getSavedMemories());
    };

    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, []);

  const handleRemoveExperience = (id) => {
    const updated = savedManager.removeSavedExperience(id);
    setExperiences(updated);
    showToast('Experience removed from your saved sanctuary collection');
  };

  const handleRemoveMemory = (id) => {
    const updated = savedManager.removeSavedMemory(id);
    setMemories(updated);
    showToast('Memory chronicle removed from your saved collection');
  };

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 2500);
  };

  const totalSavedCount = experiences.length + memories.length;

  return (
    <MainLayout>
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
              <span>Voyager Dossier · Preserved Sanctuaries</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
              Saved Experiences & Chronicles
            </h1>
            <p className="text-sm text-[#626053] mt-1.5 max-w-2xl leading-relaxed">
              Your personal treasury of preserved journeys, authentic traveler stories, and slow-travel sanctuaries ready to be lived.
            </p>
          </div>

          {/* Counter Badge */}
          <div className="bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 rounded-2xl shadow-2xs self-start sm:self-auto shrink-0 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#E6F3F5] text-[#006375] flex items-center justify-center font-bold text-sm">
              {totalSavedCount}
            </div>
            <div className="text-xs">
              <span className="font-bold text-[#1D1C15] block">Saved Items</span>
              <span className="text-[#888577]">{experiences.length} Exps · {memories.length} Chronicles</span>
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
              Explore our curated Egyptian sanctuaries and traveler chronicles to begin bookmarking your personal journey ledger.
            </p>
            <button
              type="button"
              onClick={() => navigate('/experiences')}
              className="px-6 py-3 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Compass size={15} />
              <span>Explore Egyptian Sanctuaries</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Section 1: Saved Experiences */}
        {(activeTab === 'all' || activeTab === 'experiences') && experiences.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#1D1C15]">
                Saved Sanctuaries
              </h2>
              <span className="text-xs text-[#888577]">
                {experiences.length} Experiences Preserved
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {experiences.map((exp) => {
                const expId = exp._id || exp.id;
                const expImage = exp.images?.[0] || exp.image || 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80';
                return (
                  <div 
                    key={expId}
                    className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="relative h-48 overflow-hidden bg-[#F5EFE6]">
                      <img 
                        src={expImage} 
                        alt={exp.name || exp.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      
                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-[#006375]/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                          <Sparkles size={11} className="text-[#FFDEA6]" />
                          {exp.category || 'Sanctuary'}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(expId)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-rose-50 text-[#1D1C15] hover:text-rose-600 flex items-center justify-center backdrop-blur-md shadow-xs transition-colors cursor-pointer"
                        title="Remove from saved"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center gap-1 text-[11px] text-[#888577] mb-1">
                          <MapPin size={12} className="text-[#006375]" />
                          <span>{exp.location}</span>
                          {exp.duration && (
                            <>
                              <span>•</span>
                              <Clock size={12} />
                              <span>{formatExperienceDuration(exp, { fallback: 'Flexible' })}</span>
                            </>
                          )}
                        </div>

                        <h3 className="font-serif font-bold text-lg text-[#1D1C15] group-hover:text-[#006375] transition-colors line-clamp-1">
                          {exp.name || exp.title}
                        </h3>

                        <p className="text-xs text-[#626053] line-clamp-2 mt-1 leading-relaxed">
                          {exp.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E7E2D7]/60 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-[#888577] block">Investment</span>
                          <span className="text-sm font-bold text-[#006375]">
                            {Number(exp.price).toLocaleString()} EGP
                          </span>
                        </div>

                        <Link
                          to={`/experiences/${expId}`}
                          className="px-3.5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-2xs"
                        >
                          <span>View Sanctuary</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 2: Saved Memories */}
        {(activeTab === 'all' || activeTab === 'memories') && memories.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#1D1C15]">
                Preserved Chronicles & Traveler Stories
              </h2>
              <span className="text-xs text-[#888577]">
                {memories.length} Chronicles Saved
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {memories.map((mem) => {
                const memId = mem._id || mem.id;
                const memImg = mem.images?.[0] || mem.image || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80';
                return (
                  <div 
                    key={memId}
                    className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl p-5 flex flex-col sm:flex-row gap-4 hover:shadow-md transition-all group"
                  >
                    <div className="w-full sm:w-40 h-40 rounded-2xl overflow-hidden shrink-0 bg-[#F5EFE6]">
                      <img 
                        src={memImg} 
                        alt={mem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-[#936C17]">
                            {typeof mem.author === 'string' ? mem.author : (mem.author?.name || 'Explorer')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMemory(memId)}
                            className="text-[#888577] hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                            title="Remove from saved"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <h4 className="font-serif font-bold text-base text-[#1D1C15] group-hover:text-[#006375] transition-colors mt-0.5 line-clamp-1">
                          {mem.title}
                        </h4>

                        <p className="text-xs text-[#626053] line-clamp-2 mt-1 italic leading-relaxed">
                          "{mem.description || mem.quote}"
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E7E2D7]/60 text-xs">
                        <span className="text-[11px] text-[#888577] flex items-center gap-1">
                          <MapPin size={12} className="text-[#006375]" />
                          <span>{mem.location}</span>
                        </span>
                        <Link
                          to="/memories"
                          className="text-[#006375] hover:underline font-semibold text-xs flex items-center gap-1"
                        >
                          <span>Explore Wall</span>
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      </div>
    </MainLayout>
  );
}
