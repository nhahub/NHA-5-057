import { Bookmark, Share2, Flag, ArrowRight } from 'lucide-react';

// Sticky bottom booking & quick-actions bar (Save, Share, Report, Book).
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
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-[10px] border-t border-[#ede8dd] shadow-[0px_-4px_20px_rgba(0,0,0,0.06)] z-40 py-3.5 px-4 sm:px-8">
      <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-start">
          <div>
            <div className="text-[#1d1c15] text-[22px] md:text-[24px] font-extrabold leading-none">
              {price.toLocaleString()} EGP
            </div>
            {additionalPrice > 0 && (
              <div className="text-[#147d92] text-[10px] mt-1 font-semibold">
                Includes {additionalPrice.toLocaleString()} EGP in selected extras
              </div>
            )}
            <div className="text-[#6e797c] text-[11px] mt-1 font-medium">
              {duration}
              {category ? ` · ${category}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onToggleSave}
            className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] transition-colors cursor-pointer"
            title={isSaved ? 'Remove from Saved' : 'Save Experience'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#765400] text-[#765400]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onShare}
            className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] transition-colors cursor-pointer"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReport}
            className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] hover:text-[#936c17] transition-colors cursor-pointer"
            title="Report an issue with this experience"
          >
            <Flag className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onBook}
            className="bg-[#147d92] hover:bg-[#0e6374] text-white text-[14px] font-semibold px-6 py-2.5 rounded-[10px] transition-all flex items-center gap-2 shadow-sm shrink-0 active:scale-95 cursor-pointer"
          >
            <span>I Want This Experience</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
