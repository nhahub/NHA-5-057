import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Quote } from 'lucide-react';

/**
 * Section 05: Renders traveler memories linked to this experience, or an empty call-to-action.
 */
export default function ExperienceMemoriesSection({ memories, experienceId, heroImage, onSelectPhoto }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#ede8dd] pb-4 gap-2">
        <div>
          <span className="text-[#936c17] text-[12px] font-bold tracking-widest uppercase">
            VIVID EXPERIENCES
          </span>
          <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
            Real Memories From This Journey
          </h2>
        </div>

        {memories.length > 0 && (
          <Link
            to="/memories"
            className="text-[#147d92] hover:text-[#0e5c6b] text-[14px] font-semibold flex items-center gap-1 transition-colors"
          >
            <span>
              Explore all {memories.length} {memories.length === 1 ? 'memory' : 'memories'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {memories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {memories.map((mem) => {
            const memAuthor = mem.user?.name || mem.authorName || 'Anonymous Voyager';
            const memAvatar =
              mem.user?.image ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
            const memRole = mem.user?.badge || 'Slow Voyager';
            const memDate = mem.createdAt
              ? new Date(mem.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
              : 'Recent';
            const memPhotos = Array.isArray(mem.images) && mem.images.length > 0 ? mem.images : [heroImage];

            return (
              <div
                key={mem._id || mem.id}
                className="bg-white rounded-[18px] p-6 border border-[#ede8dd] shadow-sm flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={memAvatar}
                        alt={memAuthor}
                        className="w-10 h-10 rounded-full object-cover border border-[#147d92]"
                      />
                      <div>
                        <div className="text-[#1d1c15] font-bold text-[15px]">{memAuthor}</div>
                        <div className="text-[#6e797c] text-[12px]">
                          {memRole} • {memDate}
                        </div>
                      </div>
                    </div>
                    <span className="text-[#6e797c] text-[11px] bg-[#f3ede2] px-2.5 py-1 rounded-full">
                      {memPhotos.length} {memPhotos.length === 1 ? 'Photo' : 'Photos'} included
                    </span>
                  </div>

                  <p className="text-[#1d1c15] text-[15px] leading-[26px] italic">
                    “{mem.description || mem.title}”
                  </p>

                  <div className="grid grid-cols-3 gap-2 h-[110px] rounded-[10px] overflow-hidden mt-1">
                    {memPhotos.slice(0, 3).map((p, i) => (
                      <div key={i} onClick={() => onSelectPhoto(p)} className="h-full overflow-hidden cursor-pointer">
                        <img src={p} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#f3ede2] pt-3 flex items-center justify-between">
                  <span className="text-[#6e797c] text-[12px] font-semibold flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-[#e11d48]" />
                    {mem.likes?.length || 0} travelers inspired
                  </span>

                  <Link
                    to={`/memories/create?experienceId=${encodeURIComponent(experienceId)}`}
                    className="text-[#147d92] hover:text-[#0e5c6b] text-[13px] font-semibold border border-[#147d92]/30 px-3.5 py-1.5 rounded-[8px] hover:bg-[#147d92]/5 transition-colors flex items-center gap-1.5"
                  >
                    <span>Share Memory</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white/80 rounded-[18px] p-8 sm:p-10 border border-[#ede8dd] text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#f3ede2] text-[#936c17] flex items-center justify-center">
            <Quote className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#1d1c15]">No Traveler Memories Yet</h3>
          <p className="text-[#6e797c] text-xs sm:text-sm max-w-md leading-relaxed">
            This sanctuary is waiting for its first slow voyager chronicle. Journey here and be the first to record your living impressions.
          </p>
          <Link
            to={`/memories/create?experienceId=${encodeURIComponent(experienceId)}`}
            className="mt-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-xs transition-all"
          >
            Share the First Memory
          </Link>
        </div>
      )}
    </section>
  );
}
