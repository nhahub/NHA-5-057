import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Camera, ArrowRight, MapPin } from 'lucide-react';
import MemoryCard from '../MemoryCard';

const ProfileOverviewTab = ({
  user,
  memories,
  tripsCount,
  experiences,
}) => {
  return (
    <>
      {/* SECTION: PRISTINE ONBOARDING OR VERIFIED MILESTONES */}
      {memories.length === 0 && tripsCount === 0 ? (
        <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#EFE8DA] shadow-xs relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#006375]"></span>
              <span className="text-[11px] font-bold tracking-[0.2em] text-[#006375] uppercase">
                PRISTINE VOYAGER DOSSIER
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
              Welcome to Your Living Archive, {user.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#446271] leading-relaxed">
              Your profile ledger is newly registered with zero recorded history. As you journey through Egypt's sanctuaries, publish analog memories, and embark on curated expeditions, your personal archive and passport ledger will populate here in real-time.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              to="/trips"
              className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Compass size={15} />
              <span>Explore Curated Trips</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#EFE8DA] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#006375] uppercase">
              VOYAGER DOSSIER MILESTONES
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15] mt-1">
              Expedition Milestones & Cultural Ledger
            </h2>
            <p className="text-xs sm:text-sm text-[#446271] mt-1">
              Real-time activity records verified by Echo Egypt.
            </p>
          </div>
          <div className="flex items-center gap-6 text-center">
            <div>
              <span className="text-2xl font-bold font-serif text-[#006375]">{memories.length}</span>
              <p className="text-[11px] text-[#446271]">Memories</p>
            </div>
            <div className="w-[1px] h-8 bg-[#EFE8DA]"></div>
            <div>
              <span className="text-2xl font-bold font-serif text-[#936C17]">{tripsCount}</span>
              <p className="text-[11px] text-[#446271]">Expeditions</p>
            </div>
            <div className="w-[1px] h-8 bg-[#EFE8DA]"></div>
            <div>
              <span className="text-2xl font-bold font-serif text-[#1D1C15]">{experiences.length}</span>
              <p className="text-[11px] text-[#446271]">Sanctuaries</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: VISUAL ARCHIVES / FEATURED MEMORIES */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-semibold tracking-[0.2em] text-[#006375] uppercase">
              VISUAL ARCHIVES
            </span>
            <h2 className="text-3xl font-serif font-bold text-[#1D1C15] mt-1 tracking-tight">
              Featured Memories ({memories.length})
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/memories"
              className="text-sm font-medium text-[#006375] hover:text-[#004f5e] inline-flex items-center gap-1.5 transition-colors group"
            >
              <span>View all published memories</span>
              <ArrowRight
                size={15}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        </div>

        {/* 3 Columns Memory Grid */}
        {memories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {memories.slice(0, 3).map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-10 text-center border border-[#EFE8DA]">
            <Camera size={32} className="text-[#936C17] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#1D1C15]">No memories found in your archive yet.</p>
            <p className="text-xs text-[#446271] mt-1">
              Use the "Share a Memory" button at the top of your profile to chronicle your first Egyptian expedition.
            </p>
          </div>
        )}
      </section>

      {/* SECTION: EXPERIENCES LIVED LEDGER */}
      <section className="bg-[#F9F3E8] rounded-2xl p-6 sm:p-8 border border-[#EFE8DA]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#006375] uppercase">
              VERIFIED CULTURAL ITINERARIES
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15] mt-1">
              Experiences Lived Ledger
            </h2>
          </div>
          {experiences.length > 0 && (
            <span className="text-xs text-[#8A857C]">
              Showing {Math.min(experiences.length, 2)} of {experiences.length} in your ledger
            </span>
          )}
        </div>

        {experiences.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {experiences.slice(0, 2).map((exp) => (
              <div
                key={exp.id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-[#EFE8DA] shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#F3EDE2]">
                    <img
                      src={exp.coverImage}
                      alt={exp.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md ${exp.tagColor}`}
                      >
                        {exp.tag}
                      </span>
                      <span className="text-[11px] text-[#8A857C]">
                        {exp.date}
                      </span>
                    </div>
                    <h3 className="text-lg font-serif font-bold text-[#1D1C15] leading-snug">
                      {exp.title}
                    </h3>
                    <p className="text-[11px] text-[#765400] font-medium">
                      Hosted by {exp.host}
                    </p>
                    <p className="text-xs text-[#446271] line-clamp-2 mt-1 leading-relaxed">
                      {exp.snippet}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#F3EDE2] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-[#446271]">
                    <MapPin size={13} className="text-[#006375]" />
                    <span className="truncate max-w-[200px]">{exp.sector}</span>
                  </div>

                  <Link
                    to="/experiences"
                    className="text-[#006375] font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Experience Archive</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#EFE8DA]">
            <MapPin size={32} className="text-[#006375] mx-auto mb-2 opacity-60" />
            <h3 className="text-sm font-serif font-bold text-[#1D1C15]">No experiences recorded in your ledger yet</h3>
            <p className="text-xs text-[#446271] mt-1 max-w-md mx-auto">
              When you participate in slow Egyptian residencies, cultural workshops, or publish memories with sanctuaries, they will be archived here.
            </p>
            <Link
              to="/experiences"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full transition-all cursor-pointer"
            >
              <span>Explore Sanctuaries & Experiences</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
};

export default ProfileOverviewTab;

