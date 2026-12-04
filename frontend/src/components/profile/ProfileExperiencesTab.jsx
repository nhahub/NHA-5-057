import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';

const ProfileExperiencesTab = ({ experiences }) => (
  <section className="bg-[#F9F3E8] rounded-2xl p-6 sm:p-8 border border-[#EFE8DA] space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-[#006375] uppercase">AUTHENTIC SANCTUARIES & RESIDENCIES</span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] mt-1">Experiences Lived Ledger ({experiences.length})</h2>
        <p className="text-xs sm:text-sm text-[#3E484C] mt-1 max-w-xl">Documented stays, ancestral workshops, and slow residencies archived across Egypt.</p>
      </div>
      <Link
        to="/experiences"
        className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs sm:text-sm font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
      >
        <span>Explore More Experiences</span>
        <ArrowRight size={14} />
      </Link>
    </div>

    {experiences.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {experiences.map((exp) => (
          <div key={exp.id} className="min-w-0 bg-white rounded-2xl p-5 sm:p-6 border border-[#EFE8DA] shadow-xs flex flex-col justify-between">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#F3EDE2]">
                <img src={exp.coverImage} alt={exp.title} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md ${exp.tagColor}`}>{exp.tag}</span>
                  <span className="text-[11px] text-[#8A857C]">{exp.date}</span>
                </div>
                <h3 className="text-base font-serif font-bold text-[#1D1C15] leading-snug break-words">{exp.title}</h3>
                <p className="text-[11px] text-[#765400] font-medium">Hosted by {exp.host}</p>
                <p className="text-xs text-[#3E484C] line-clamp-2 mt-1 leading-relaxed break-words">{exp.snippet}</p>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#F3EDE2] flex items-center justify-between text-xs gap-2">
              <div className="flex items-center gap-1.5 text-[#3E484C] min-w-0">
                <MapPin size={13} className="text-[#006375] shrink-0" />
                <span className="truncate max-w-[180px]">{exp.sector}</span>
              </div>
              <Link
                to={exp.tripId ? `/trips/${exp.tripId}/archive` : `/experiences/${exp.id}`}
                className="text-[#006375] font-semibold hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{exp.tripId ? 'Trip Archive' : 'Archive'}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="bg-white rounded-2xl p-12 text-center border border-[#EFE8DA]">
        <MapPin size={36} className="text-[#006375] mx-auto mb-3 opacity-60" />
        <h3 className="text-base font-serif font-bold text-[#1D1C15]">No experiences recorded yet</h3>
        <p className="text-xs text-[#3E484C] mt-1 max-w-md mx-auto">Participate in slow residencies or cultural workshops to populate your cultural ledger.</p>
        <Link to="/experiences" className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full transition-all cursor-pointer">
          <span>Explore Sanctuaries & Experiences</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    )}
  </section>
);

export default ProfileExperiencesTab;
