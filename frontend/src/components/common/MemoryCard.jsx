import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bookmark, Layers, MapPin, MessageCircle, Share2, Check } from 'lucide-react';
import { savedManager } from '../../services/savedManager';

const MemoryCard = ({ memory }) => {
  const id = memory._id || memory.id;
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(memory.likes?.length || memory.likes || 0);
  const [saved, setSaved] = useState(() => savedManager.isMemorySaved(id));
  const [coverError, setCoverError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const handleSavedChange = (e) => {
      if (!e.detail?.id || String(e.detail.id) === String(id)) {
        setSaved(savedManager.isMemorySaved(id));
      }
    };
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, [id]);

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) {
      setLiked(false);
      setLikesCount((prev) => Math.max(0, prev - 1));
    } else {
      setLiked(true);
      setLikesCount((prev) => prev + 1);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = savedManager.toggleSaveMemory(memory);
    setSaved(res.saved);
  };

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/memories/${id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Clipboard/share errors are non-fatal in unsupported browsers
    }
  };

  const title = memory.title || 'Sacred Memory';
  const coverImage = memory.coverImage || memory.images?.[0] || memory.image || '/hero-nile.jpg';
  const location = memory.location || memory.experience?.location || 'Egypt';
  const date = memory.date || (memory.createdAt ? new Date(memory.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null);
  const snippet = memory.snippet || memory.description || '';
  const platesCount = memory.platesCount || memory.images?.length || 1;
  const authorName = memory.author?.name || memory.user?.name || memory.authorName || 'Explorer';
  const authorAvatar = memory.author?.avatar || memory.user?.image;
  const authorRole = memory.author?.role || memory.user?.badge || 'Voyager';

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      {/* Top Media Cover */}
      <div className="relative w-full h-64 sm:h-[272px] bg-[#F3EDE2] overflow-hidden">
        {/* Memory Cover Image */}
        <img
          src={coverError ? '/hero-nile.jpg' : coverImage}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setCoverError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Bottom-Right Plates / Photos Badge */}
        {platesCount > 0 && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#323029]/80 backdrop-blur-xs text-white rounded-md flex items-center gap-1.5 shadow-xs">
            <Layers size={13} className="text-[#FFDEA6]" />
            <span className="text-[11px] font-medium tracking-wide">
              {platesCount} {platesCount === 1 ? 'Plate' : 'Plates'}
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Date */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#3E484C] mb-2">
            <MapPin size={13} className="text-[#765400]" />
            <span>{location}</span>
            {date && (
              <>
                <span className="text-[#BEC8CC]">•</span>
                <span>{date}</span>
              </>
            )}
          </div>

          {/* Title */}
          <Link to={`/memories/${id}`} className="block">
            <h3 className="text-xl font-bold font-serif text-[#1D1C15] group-hover:text-[#006375] transition-colors leading-snug line-clamp-2">
              {title}
            </h3>
          </Link>

          {/* Story Snippet */}
          <p className="mt-2.5 text-xs sm:text-sm text-[#3E484C] leading-relaxed line-clamp-2">
            {snippet}
          </p>
        </div>

        {/* Footer: Author & Engagement Counters */}
        <div className="mt-5 pt-4 border-t border-[#F3EDE2] flex items-center justify-between">
          {/* Author Meta */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#006375] text-white flex items-center justify-center text-xs font-bold overflow-hidden">
              {authorAvatar && !avatarError ? (
                <img
                  src={authorAvatar}
                  alt={authorName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(authorName.charAt(0) || 'E').toUpperCase()}</span>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1C15] leading-none">
                {authorName}
              </p>
              <p className="text-[10px] text-[#8A857C] mt-0.5">
                {authorRole}
              </p>
            </div>
          </div>

          {/* Engagement Icons: Like, Comment, Share, Save */}
          <div className="flex items-center gap-2.5">
            {/* Like Button */}
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1 text-xs transition-colors cursor-pointer ${
                liked ? 'text-red-600 font-semibold' : 'text-[#3E484C] hover:text-[#006375]'
              }`}
              title="Like memory"
            >
              <Heart
                size={15}
                className={liked ? 'fill-red-600 text-red-600' : 'text-[#3E484C]'}
              />
              <span>{likesCount}</span>
            </button>

            {/* Comment Button -> Opens Memory Details & Comments Page */}
            <Link
              to={`/memories/${id}#comments`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-xs text-[#3E484C] hover:text-[#006375] transition-colors cursor-pointer"
              title="View & add comments"
            >
              <MessageCircle size={15} />
              <span>{memory.commentsCount ?? memory.comments?.length ?? 0}</span>
            </Link>

            {/* Share Button */}
            <button
              type="button"
              onClick={handleShare}
              className="p-1.5 rounded-lg text-[#3E484C] hover:text-[#006375] hover:bg-[#F5EFE6] transition-all cursor-pointer flex items-center gap-1 text-xs"
              title="Share memory link"
            >
              {copied ? <Check size={15} className="text-emerald-600" /> : <Share2 size={15} />}
              {copied && <span className="hidden sm:inline text-[11px] text-emerald-600 font-semibold">Copied</span>}
            </button>

            {/* Bookmark / Save Action */}
            <button
              type="button"
              onClick={handleSave}
              className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs ${
                saved ? 'text-[#006375] bg-[#E6F3F5] font-semibold' : 'text-[#3E484C] hover:text-[#006375] hover:bg-[#F5EFE6]'
              }`}
              title={saved ? 'Preserved in Saved Chronicles' : 'Save memory to collection'}
            >
              <Bookmark
                size={16}
                className={saved ? 'fill-[#006375] text-[#006375]' : 'text-[#3E484C]'}
              />
              <span className="hidden sm:inline text-[11px]">{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default MemoryCard;
