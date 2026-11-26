import { Link } from 'react-router-dom';
import { Bookmark, Calendar, Check, Flag, Heart, MapPin, Share2, Star } from 'lucide-react';
import { safeText } from '../../utils/security';

/**
 * Header section for MemoryDetails: kicker, title, author metadata, and engagement actions.
 */
export default function MemoryHeaderSection({
  memory,
  associatedExperience,
  title,
  authorName,
  authorAvatar,
  authorRole,
  location,
  createdAtFormatted,
  rating,
  liked,
  likesCount,
  isLiking,
  copied,
  saved,
  onLike,
  onShare,
  onToggleSave,
  onReport,
}) {
  return (
    <header className="mb-8 space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-5 h-[1.5px] bg-[#936C17]" />
        <span className="text-[11px] font-semibold tracking-[0.2em] text-[#936C17] uppercase">
          {safeText(associatedExperience?.name, 'SACRED VOYAGER CHRONICLE')}
        </span>
      </div>

      {memory.trip?.title && memory.trip?._id && (
        <Link to={`/trips/${memory.trip._id}/progress`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#006375] hover:underline">
          <Calendar size={13} /> Part of trip: {memory.trip.title}
        </Link>
      )}

      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#1D1C15] tracking-tight leading-tight break-words">
        {title}
      </h1>

      <div className="pt-2 pb-4 border-b border-[#E7E2D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#006375] text-white flex items-center justify-center font-serif font-bold text-base overflow-hidden shadow-xs shrink-0">
            {authorAvatar ? (
              <img
                src={authorAvatar}
                alt={authorName}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{(authorName.charAt(0) || 'W').toUpperCase()}</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#1D1C15]">{authorName}</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E5F3F6] text-[#006375]">{authorRole}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#446271] mt-0.5 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="text-[#936C17]" />
                <span>{location}</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} />
                <span>{createdAtFormatted}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-1 px-3 py-1.5 bg-white border border-[#EFE8DA] rounded-full text-xs font-bold text-[#936C17] shadow-2xs">
            <Star size={13} className="fill-[#936C17] text-[#936C17]" />
            <span>{rating.toFixed(1)} / 5</span>
          </div>

          <button
            type="button"
            onClick={onLike}
            disabled={isLiking}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs disabled:opacity-60 ${
              liked ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-[#EFE8DA] text-[#446271] hover:text-[#006375] hover:border-[#006375]'
            }`}
            title="Appreciate memory"
            aria-label="Appreciate memory"
          >
            <Heart size={14} className={liked ? 'fill-red-600 text-red-600' : ''} />
            <span>{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#EFE8DA] hover:border-[#006375] text-[#446271] hover:text-[#006375] rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            title="Share link"
            aria-label="Share memory link"
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <Share2 size={14} />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            className={`p-2 rounded-full border transition-all cursor-pointer shadow-2xs ${
              saved ? 'bg-[#E5F3F6] border-[#006375] text-[#006375]' : 'bg-white border-[#EFE8DA] text-[#446271] hover:text-[#006375]'
            }`}
            title={saved ? 'Saved' : 'Save to Profile'}
            aria-label={saved ? 'Saved' : 'Save to Profile'}
          >
            <Bookmark size={15} className={saved ? 'fill-[#006375]' : ''} />
          </button>

          <button
            type="button"
            onClick={onReport}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE8DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#446271] hover:border-amber-600 hover:text-amber-700"
            aria-label="Report this memory"
          >
            <Flag size={14} /> Report
          </button>
        </div>
      </div>
    </header>
  );
}
