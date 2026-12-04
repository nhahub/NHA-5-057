import { Bookmark, Share2, Flag, ArrowRight, Clock, Tag } from 'lucide-react';

// Sidebar booking & quick-actions card placed alongside Experience Details content.
export default function ExperienceBookingBar({
  price,
  additionalPrice = 0,
  duration,
  category,
  isSaved,
  onToggleSave,
  onShare,
  onReport,
  onBook,
}) {
  return (
    <aside className="bg-white rounded-[20px] p-6 border border-[#ede8dd] shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.08)] flex flex-col gap-5">
      <div className="space-y-1.5 border-b border-[#f3ede2] pb-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#765400]">
          Curated Experience Rate
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[#1d1c15] text-[28px] font-extrabold leading-none">
            {price.toLocaleString()} EGP
          </span>
          <span className="text-[#5E6B6E] text-[13px] font-medium">/ traveler</span>
        </div>
        {additionalPrice > 0 && (
          <div className="text-[#006375] text-[12px] font-semibold pt-0.5">
            Includes {additionalPrice.toLocaleString()} EGP in selected extras
          </div>
        )}
      </div>

      <div className="space-y-2.5 text-[13px] text-[#3e484c]">
        {duration && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#006375] shrink-0" />
            <span>{duration}</span>
          </div>
        )}
        {category && (
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#006375] shrink-0" />
            <span>{category}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onBook}
        className="w-full bg-[#006375] hover:bg-[#004f5e] text-white text-[14px] font-semibold px-6 py-3 rounded-[12px] transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] cursor-pointer"
      >
        <span>I Want This Experience</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <div className="grid grid-cols-3 gap-2 pt-1">
        <button
          type="button"
          onClick={onToggleSave}
          className="py-2 px-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          title={isSaved ? 'Remove from Saved' : 'Save Experience'}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#765400] text-[#765400]' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="py-2 px-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          title="Share"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={onReport}
          className="py-2 px-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] hover:text-[#765400] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          title="Report an issue with this experience"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Report</span>
        </button>
      </div>
    </aside>
  );
}
