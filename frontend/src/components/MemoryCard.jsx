import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Bookmark, Layers, MapPin, Star, Share2, Check } from 'lucide-react';
import { memoriesApi } from '../services/api';
import {
  DEFAULT_FALLBACK_IMAGE,
  sanitizeUrl,
  formatSafeDate,
  sanitizeRating,
  safeText,
} from '../utils/security';

export default function MemoryCard({ memory }) {
  const safeMem = memory && typeof memory === 'object' ? memory : {};
  const id = safeMem._id || safeMem.id;
  const initialImage = sanitizeUrl(
    safeMem.coverImage || safeMem.images?.[0] || safeMem.image,
    DEFAULT_FALLBACK_IMAGE
  );

  const [imgSrc, setImgSrc] = useState(initialImage);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(() => {
    if (Array.isArray(safeMem.likes)) return safeMem.likes.length;
    const count = Number(safeMem.likesCount ?? safeMem.likes ?? 0);
    return isNaN(count) || count < 0 ? 0 : Math.floor(count);
  });
  const [saved, setSaved] = useState(Boolean(safeMem.isSaved));
  const [copied, setCopied] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  if (!memory || typeof memory !== 'object') {
    return null;
  }

  // Defensive field resolution
  const title = safeText(memory.title, 'Sacred Egyptian Memory');
  const location = safeText(
    memory.location || (typeof memory.experience === 'object' ? memory.experience?.location : null),
    'Egypt'
  );
  const dateFormatted = formatSafeDate(memory.createdAt, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }, safeText(memory.date, ''));

  const snippet = safeText(memory.snippet || memory.description, '');
  const badge = safeText(
    memory.badge ||
      (typeof memory.experience === 'object' ? memory.experience?.name : null) ||
      memory.category,
    ''
  );

  const platesCount = Array.isArray(memory.images) && memory.images.length > 0
    ? memory.images.length
    : Math.max(1, Number(memory.platesCount) || 1);

  const authorName = safeText(
    (typeof memory.user === 'object' ? memory.user?.name : null) ||
      (typeof memory.author === 'object' ? memory.author?.name : null),
    'Wayfarer'
  );

  const rawAvatar = typeof memory.user === 'object'
    ? memory.user?.image
    : (typeof memory.author === 'object' ? memory.author?.avatar : null);
  const authorAvatar = rawAvatar ? sanitizeUrl(rawAvatar, null) : null;

  const rawRole = typeof memory.user === 'object'
    ? memory.user?.role
    : (typeof memory.author === 'object' ? memory.author?.role : null);
  const authorRole = rawRole === 'admin'
    ? 'Heritage Keeper'
    : rawRole === 'guide'
    ? 'Local Guide'
    : 'Voyager';

  const rating = sanitizeRating(memory.rating, 0);

  // Throttled / debounced like action to prevent race conditions and duplicate submissions
  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLiking || !id) return;

    const previousLiked = liked;
    const previousCount = likesCount;

    // Optimistic UI update
    setLiked(!previousLiked);
    setLikesCount(previousLiked ? Math.max(0, previousCount - 1) : previousCount + 1);
    setIsLiking(true);

    try {
      await memoriesApi.likeMemory(id);
    } catch (err) {
      console.warn('Like request failed, reverting optimistic state:', err?.message);
      // Revert upon failure
      setLiked(previousLiked);
      setLikesCount(previousCount);
    } finally {
      setIsLiking(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSaved((prev) => !prev);
  };

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const shareUrl = id ? `${window.location.origin}/memories/${id}` : window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Gracefully handle clipboard rejection (e.g. non-HTTPS iframe)
    }
  };

  const destinationHref = id ? `/memories/${id}` : '/memories';

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full">
      {/* Top Media Cover with Link to Details */}
      <Link
        to={destinationHref}
        className="block relative w-full h-64 sm:h-72 bg-[#F3EDE2] overflow-hidden"
      >
        <img
          src={imgSrc}
          alt={title}
          onError={() => setImgSrc(DEFAULT_FALLBACK_IMAGE)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient Scrim for Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-black/20 pointer-events-none" />

        {/* Top-Left: Badge or Linked Experience */}
        {badge && (
          <div className="absolute top-3 left-3 max-w-[75%] px-3 py-1 bg-[#FFF9EE]/95 backdrop-blur-xs rounded-full border border-white/60 shadow-xs truncate">
            <span className="text-[11px] font-semibold tracking-wider text-[#006375] uppercase truncate block">
              {badge}
            </span>
          </div>
        )}

        {/* Top-Right: Rating Badge if valid */}
        {rating > 0 && (
          <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#1D1C15]/80 backdrop-blur-xs text-white rounded-full flex items-center gap-1 shadow-xs">
            <Star size={11} className="fill-[#FFDEA6] text-[#FFDEA6]" />
            <span className="text-[11px] font-bold text-[#FFDEA6]">{rating.toFixed(1)}</span>
          </div>
        )}

        {/* Bottom-Right: Multiple Photos Badge */}
        {platesCount > 1 && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#1D1C15]/80 backdrop-blur-xs text-white rounded-md flex items-center gap-1.5 shadow-xs">
            <Layers size={13} className="text-[#FFDEA6]" />
            <span className="text-[11px] font-medium tracking-wide">
              {platesCount} Plates
            </span>
          </div>
        )}

        {/* Bottom-Left: Location Tag */}
        <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/60 backdrop-blur-xs rounded-md text-white flex items-center gap-1.5 text-[11px] font-medium max-w-[70%]">
          <MapPin size={11} className="text-[#FFDEA6] shrink-0" />
          <span className="truncate">{location}</span>
        </div>
      </Link>

      {/* Content Section */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Date */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#446271] mb-2.5 flex-wrap">
            <span className="text-[#936C17] font-semibold">{location}</span>
            {dateFormatted && (
              <>
                <span className="text-[#BEC8CC]">•</span>
                <span>{dateFormatted}</span>
              </>
            )}
          </div>

          {/* Title */}
          <Link to={destinationHref} className="block">
            <h3 className="text-xl font-bold font-serif text-[#1D1C15] group-hover:text-[#006375] transition-colors leading-snug line-clamp-2 break-words">
              {title}
            </h3>
          </Link>

          {/* Story Snippet */}
          {snippet && (
            <p className="mt-2.5 text-xs sm:text-sm text-[#446271] leading-relaxed line-clamp-2 break-words">
              {snippet}
            </p>
          )}
        </div>

        {/* Footer: Author & Engagement Counters */}
        <div className="mt-5 pt-4 border-t border-[#F3EDE2] flex items-center justify-between gap-2">
          {/* Author Meta */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#006375] text-white flex items-center justify-center text-xs font-serif font-bold overflow-hidden shrink-0 shadow-2xs">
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
            <div className="truncate">
              <p className="text-xs font-semibold text-[#1D1C15] leading-none truncate">
                {authorName}
              </p>
              <p className="text-[10px] text-[#8A857C] mt-1 truncate">
                {authorRole}
              </p>
            </div>
          </div>

          {/* Engagement Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Like Button */}
            <button
              type="button"
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-1 text-xs transition-colors cursor-pointer p-1 rounded-md hover:bg-[#F9F3E8] disabled:opacity-60 ${
                liked ? 'text-red-600 font-semibold' : 'text-[#446271] hover:text-[#006375]'
              }`}
              title="Appreciate memory"
              aria-label="Appreciate memory"
            >
              <Heart
                size={16}
                className={liked ? 'fill-red-600 text-red-600' : 'text-[#446271]'}
              />
              <span className="text-[11px]">{likesCount}</span>
            </button>

            {/* Comments Counter / Direct details link */}
            <Link
              to={destinationHref}
              className="flex items-center gap-1 text-xs text-[#446271] hover:text-[#006375] p-1 rounded-md hover:bg-[#F9F3E8] transition-colors"
              title="View chronicle details"
            >
              <MessageSquare size={15} />
              <span className="text-[11px]">
                {Array.isArray(memory.comments) ? memory.comments.length : Number(memory.commentsCount || 0)}
              </span>
            </Link>

            {/* Share Button */}
            <button
              type="button"
              onClick={handleShare}
              className="p-1 text-[#446271] hover:text-[#006375] hover:bg-[#F9F3E8] rounded-md transition-colors cursor-pointer"
              title={copied ? 'Link copied!' : 'Share memory link'}
              aria-label="Share memory link"
            >
              {copied ? (
                <Check size={16} className="text-emerald-600" />
              ) : (
                <Share2 size={15} />
              )}
            </button>

            {/* Bookmark Action */}
            <button
              type="button"
              onClick={handleSave}
              className={`p-1 transition-colors cursor-pointer rounded-md hover:bg-[#F9F3E8] ${
                saved ? 'text-[#006375]' : 'text-[#446271] hover:text-[#006375]'
              }`}
              title={saved ? 'Remove from saved' : 'Save memory'}
              aria-label={saved ? 'Remove from saved' : 'Save memory'}
            >
              <Bookmark
                size={16}
                className={saved ? 'fill-[#006375] text-[#006375]' : 'text-[#446271]'}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
