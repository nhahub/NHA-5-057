import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

const TravelerStoryCard = ({ story, onAction }) => {
  const navigate = useNavigate();

  const {
    authorName = 'Explorer',
    authorBadge,
    authorLocation = 'Egypt',
    authorDate = 'Recent',
    image,
    images,
    coverImage,
    quote,
    title,
    description,
    likes = 500,
    tag = 'Verified Story',
  } = story;

  const displayImage = image || coverImage || images?.[0] || 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80';
  const displayQuote = quote || (description ? `“${description}”` : `“${title}”`);
  const initial = authorName ? authorName.charAt(0).toUpperCase() : 'E';

  return (
    <article className="bg-white rounded-2xl border border-[#EFE8DA] shadow-xs p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-all duration-300">
      {/* Author Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#936C17] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
            {initial}
          </div>
          <div className="truncate">
            <h4 className="text-xs font-bold text-[#1D1C15] truncate">{authorName}</h4>
            <span className="text-[10px] text-[#446271] block truncate">{authorLocation}</span>
          </div>
        </div>
        <span className="text-[10px] text-gray-400 shrink-0">{authorDate}</span>
      </div>

      {/* Media Photo */}
      <div className="rounded-xl overflow-hidden h-48 border border-[#EAE3D5] bg-[#F3EDE2]">
        <img
          src={displayImage}
          alt={authorName}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* Quote & Meta */}
      <div className="space-y-2 flex-1">
        <p className="text-xs font-semibold text-[#1D1C15] leading-relaxed line-clamp-3">
          {displayQuote}
        </p>
        <div className="flex items-center justify-between text-[11px] text-[#446271] pt-1">
          <span className="inline-flex items-center gap-1">
            <Heart size={12} className="text-red-500 fill-red-500" />
            <span>{likes} likes</span>
          </span>
          <span className="text-[#936C17] font-medium">{tag}</span>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={onAction ? onAction : () => navigate('/#curated-experiences')}
        className="w-full py-2 bg-[#F5EFE6] hover:bg-[#EFE8DA] text-[#006375] text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
      >
        <span>I Want This Experience</span>
        <span>→</span>
      </button>
    </article>
  );
};

export default TravelerStoryCard;

