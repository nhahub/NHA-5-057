import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Bookmark, Layers, MapPin } from 'lucide-react';

const MemoryCard = ({ memory }) => {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(memory.likes || 0);
  const [saved, setSaved] = useState(memory.isSaved || false);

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
    setSaved((prev) => !prev);
  };

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-[#EFE8DA] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      {/* Top Media Cover */}
      <div className="relative w-full h-64 sm:h-[272px] bg-[#F3EDE2] overflow-hidden">
        {/* Memory Cover Image */}
        <img
          src={memory.coverImage}
          alt={memory.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Top-Left Category Badge */}
        {memory.badge && (
          <div className="absolute top-3 left-3 px-3 py-1 bg-[#FFF9EE]/90 backdrop-blur-xs rounded-full border border-white/40 shadow-xs">
            <span className="text-[11px] font-semibold tracking-wider text-[#006375] uppercase">
              {memory.badge}
            </span>
          </div>
        )}

        {/* Bottom-Right Plates / Photos Badge */}
        {memory.platesCount && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-[#323029]/80 backdrop-blur-xs text-white rounded-md flex items-center gap-1.5 shadow-xs">
            <Layers size={13} className="text-[#FFDEA6]" />
            <span className="text-[11px] font-medium tracking-wide">
              {memory.platesCount} Plates
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Date */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#446271] mb-2">
            <MapPin size={13} className="text-[#936C17]" />
            <span>{memory.location}</span>
            {memory.date && (
              <>
                <span className="text-[#BEC8CC]">•</span>
                <span>{memory.date}</span>
              </>
            )}
          </div>

          {/* Title */}
          <Link to={`/memories/${memory.id}`} className="block">
            <h3 className="text-xl font-bold font-serif text-[#1D1C15] group-hover:text-[#006375] transition-colors leading-snug line-clamp-2">
              {memory.title}
            </h3>
          </Link>

          {/* Story Snippet */}
          <p className="mt-2.5 text-xs sm:text-sm text-[#446271] leading-relaxed line-clamp-2">
            {memory.snippet}
          </p>
        </div>

        {/* Footer: Author & Engagement Counters */}
        <div className="mt-5 pt-4 border-t border-[#F3EDE2] flex items-center justify-between">
          {/* Author Meta */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#006375] text-white flex items-center justify-center text-xs font-bold overflow-hidden">
              {memory.author?.avatar ? (
                <img
                  src={memory.author.avatar}
                  alt={memory.author.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{memory.author?.name?.charAt(0) || 'E'}</span>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1C15] leading-none">
                {memory.author?.name || 'Explorer'}
              </p>
              <p className="text-[10px] text-[#8A857C] mt-0.5">
                {memory.author?.role || 'Traveler'}
              </p>
            </div>
          </div>

          {/* Engagement Icons */}
          <div className="flex items-center gap-3">
            {/* Like Button */}
            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1 text-xs transition-colors cursor-pointer ${
                liked ? 'text-red-600 font-semibold' : 'text-[#446271] hover:text-[#006375]'
              }`}
              title="Like memory"
            >
              <Heart
                size={15}
                className={liked ? 'fill-red-600 text-red-600' : 'text-[#446271]'}
              />
              <span>{likesCount}</span>
            </button>

            {/* Comments Count */}
            <div className="flex items-center gap-1 text-xs text-[#446271]">
              <MessageSquare size={15} />
              <span>{memory.comments || 0}</span>
            </div>

            {/* Bookmark Action */}
            <button
              type="button"
              onClick={handleSave}
              className={`p-1 transition-colors cursor-pointer ${
                saved ? 'text-[#006375]' : 'text-[#446271] hover:text-[#006375]'
              }`}
              title={saved ? 'Remove from saved' : 'Save memory'}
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
};

export default MemoryCard;

