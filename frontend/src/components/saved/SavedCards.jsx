import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, MapPin, Sparkles, Trash2 } from 'lucide-react';
import { formatExperienceDuration } from '../../utils/experienceDuration';

/**
 * Saved experience card with remove action and link to ExperienceDetails.
 */
export function SavedExperienceCard({ exp, onRemove }) {
  const expId = exp._id || exp.id;
  const expImage =
    exp.images?.[0] ||
    exp.image ||
    '/hero-pyramids.jpg';

  return (
    <div className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between group">
      <div className="relative h-48 overflow-hidden bg-[#F5EFE6]">
        <img src={expImage} alt={exp.name || exp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="bg-[#006375]/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
            <Sparkles size={11} className="text-[#FFDEA6]" />
            {exp.category || 'Sanctuary'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onRemove(expId)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-rose-50 text-[#1D1C15] hover:text-rose-600 flex items-center justify-center backdrop-blur-md shadow-xs transition-colors cursor-pointer"
          title="Remove from saved"
        >
          <Trash2 size={14} />
        </button>
      </div>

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
          <p className="text-xs text-[#626053] line-clamp-2 mt-1 leading-relaxed">{exp.description}</p>
        </div>

        <div className="pt-3 border-t border-[#E7E2D7]/60 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-[#888577] block">Investment</span>
            <span className="text-sm font-bold text-[#006375]">{Number(exp.price).toLocaleString()} EGP</span>
          </div>
          <Link to={`/experiences/${expId}`} className="px-3.5 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-2xs">
            <span>View Sanctuary</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Saved memory chronicle card with remove action.
 */
export function SavedMemoryCard({ mem, onRemove }) {
  const memId = mem._id || mem.id;
  const memImg =
    mem.images?.[0] ||
    mem.image ||
    '/hero-nile.jpg';

  return (
    <div className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl p-5 flex flex-col sm:flex-row gap-4 hover:shadow-md transition-all group">
      <div className="w-full sm:w-40 h-40 rounded-2xl overflow-hidden shrink-0 bg-[#F5EFE6]">
        <img src={memImg} alt={mem.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      </div>

      <div className="flex-1 flex flex-col justify-between space-y-2">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#936C17]">
              {typeof mem.author === 'string' ? mem.author : mem.author?.name || 'Explorer'}
            </span>
            <button type="button" onClick={() => onRemove(memId)} className="text-[#888577] hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer" title="Remove from saved">
              <Trash2 size={14} />
            </button>
          </div>
          <h4 className="font-serif font-bold text-base text-[#1D1C15] group-hover:text-[#006375] transition-colors mt-0.5 line-clamp-1">
            {mem.title}
          </h4>
          <p className="text-xs text-[#626053] line-clamp-2 mt-1 italic leading-relaxed">
            &ldquo;{mem.description || mem.quote}&rdquo;
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#E7E2D7]/60 text-xs">
          <span className="text-[11px] text-[#888577] flex items-center gap-1">
            <MapPin size={12} className="text-[#006375]" />
            <span>{mem.location}</span>
          </span>
          <Link to="/memories" className="text-[#006375] hover:underline font-semibold text-xs flex items-center gap-1">
            <span>Explore Wall</span>
            <ExternalLink size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
