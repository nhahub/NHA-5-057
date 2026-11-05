import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, MapPin, Compass, Sparkles } from 'lucide-react';

export default function MemoryCard({ memory }) {
  const navigate = useNavigate();
  const [likes, setLikes] = useState(memory?.likes || 0);
  const [hasLiked, setHasLiked] = useState(false);

  if (!memory) return null;

  const {
    id,
    author,
    avatar,
    traveledDate,
    matchPercentage = 95,
    location,
    quote,
    tags = [],
    comments = 12,
    images = [],
    connectedExperienceId,
  } = memory;

  const handleLike = (e) => {
    e.preventDefault();
    if (hasLiked) {
      setLikes(likes - 1);
      setHasLiked(false);
    } else {
      setLikes(likes + 1);
      setHasLiked(true);
    }
  };

  const handleBuildExperience = (e) => {
    e.preventDefault();
    if (connectedExperienceId) {
      navigate(`/experiences/${connectedExperienceId}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <article className="bg-white rounded-[16px] p-5 md:p-6 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex flex-col justify-between gap-4 transition-all hover:shadow-[0px_12px_36px_-6px_rgba(11,45,58,0.1)]">
      <div className="flex flex-col gap-4">
        {/* Author Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full p-0.5 border-2 border-[#147d92] overflow-hidden shrink-0">
              <img src={avatar} alt={author} className="w-full h-full object-cover rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#1d1c15] text-[14px] font-bold">{author}</span>
                <span className="text-[#147d92] text-[12px]">★</span>
              </div>
              <p className="text-[#6e797c] text-[12px] font-semibold">
                {traveledDate} • <span className="text-[#006375]">{matchPercentage}% Match</span>
              </p>
            </div>
          </div>

          <div className="bg-[#f3ede2] text-[#3e484c] text-[12px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#936c17]" />
            <span>{location}</span>
          </div>
        </div>

        {/* Quote & Narrative */}
        <div>
          <p className="text-[#1d1c15] text-[15px] md:text-[16px] leading-[26px] italic text-neutral-800">
            {quote}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="bg-[#f3ede2] text-[#765400] text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Imagery Pair */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-2 rounded-[12px] overflow-hidden h-[160px] md:h-[180px]">
            {images.slice(0, 2).map((img, idx) => (
              <div key={idx} className="h-full overflow-hidden">
                <img
                  src={img}
                  alt={`Memory by ${author}`}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer & Direct Booking CTA */}
      <div className="border-t border-[#f3ede2] pt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-[#6e797c] text-[12px] font-semibold">
          <button
            type="button"
            onClick={handleLike}
            className="flex items-center gap-1.5 hover:text-[#e11d48] transition-colors"
          >
            <Heart className={`w-4 h-4 ${hasLiked ? 'fill-[#e11d48] text-[#e11d48]' : ''}`} />
            <span>{likes}</span>
          </button>
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4" />
            <span>{comments}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBuildExperience}
          className="bg-[#147d92] hover:bg-[#0f6778] text-white text-[13px] font-semibold px-4 py-2 rounded-[10px] shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>I Want This Experience</span>
        </button>
      </div>
    </article>
  );
}
