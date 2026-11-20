import React, { useState, useEffect } from 'react';
import { MapPin, Heart, MessageCircle, Bookmark, Share2, Check } from 'lucide-react';
import { savedManager } from '../../services/savedManager';
import { tripManager } from '../../services/tripManager';

export default function HomeStoryEngine({ memory, experience, handleShare, handleAddToTrip }) {
  if (!memory || !experience) {
    return null;
  }

  const memoryId = memory?._id || memory?.id;
  const expId = experience?._id || experience?.id;
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(memory?.likes?.length || 1);
  const [saved, setSaved] = useState(() => savedManager.isMemorySaved(memoryId));
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(expId));

  useEffect(() => {
    if (!memoryId) return;
    setSaved(savedManager.isMemorySaved(memoryId));
  }, [memoryId]);

  useEffect(() => {
    if (!expId) return;
    setIsAdded(tripManager.isExperienceInTrip(expId));
    const handleTripChanged = () => {
      setIsAdded(tripManager.isExperienceInTrip(expId));
    };
    window.addEventListener('echo:trip-changed', handleTripChanged);
    return () => window.removeEventListener('echo:trip-changed', handleTripChanged);
  }, [expId]);

  const handleToggleSaveMemory = () => {
    const res = savedManager.toggleSaveMemory(memory);
    setSaved(res.saved);
  };

  const handleAddClick = async () => {
    if (isAdded) return;
    const res = await handleAddToTrip?.(experience);
    if (res?.success) {
      setIsAdded(true);
    }
  };

  const authorName = memory?.user?.name || memory?.authorName || 'Traveler';
  const memoryTitle = memory?.title || 'Authentic Sanctuary Memory';
  const memoryDesc = memory?.description || 'A quiet, unhurried journey preserved in the living archive.';
  const memoryLocation = memory?.experience?.location || memory?.location || 'Egypt';
  const memoryImage = memory?.images?.[0] || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1000&q=80';

  const expName = experience?.name || 'Egyptian Expedition';
  const expPrice = experience?.price ? Number(experience.price).toLocaleString('en-US') : 'Inquire';
  const expDuration = experience?.duration ? `${experience.duration} Days Residency` : 'Curated Expedition';

  const miniBoxes = [
    { label: 'Category', val: experience?.category || 'Curated Sanctuary', color: 'text-[#936C17]' },
    { label: 'Location', val: experience?.location || 'Egypt Wide', color: 'text-[#006375]' },
    { label: 'Residency', val: expDuration, color: 'text-[#936C17]' },
    { label: 'Standard', val: `${experience?.rating || 4.9} ★ Verified`, color: 'text-[#006375]' },
    { label: 'Vibe', val: experience?.moods?.[0] || 'Slow Travel', color: 'text-[#936C17]' },
    { label: 'Chronicles', val: `${experience?.reviewsCount || 0} Reviews`, color: 'text-[#006375]' },
  ];

  return (
    <section id="transformation-engine" className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-[11px] font-bold tracking-[0.22em] text-[#936C17] uppercase">The Story Transformation Engine</span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#1D1C15] tracking-tight">Someone else’s memory could become your next story.</h2>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#446271] bg-white/70 px-4 py-1.5 rounded-full border border-[#E7E2D7] shadow-2xs">
          <span className="text-[#936C17] font-bold">• Real Memory</span>
          <span className="text-gray-300">→</span>
          <span className="text-[#006375] font-bold">• Match</span>
          <span className="text-gray-300">→</span>
          <span className="text-[#765400] font-bold">• Personalized Experience</span>
        </div>
      </div>

      {/* Two-Card Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
        {/* LEFT CARD: Real Traveler Memory */}
        <div className="bg-white rounded-2xl border border-[#EFE8DA] shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:shadow-md transition-all">
          <div className="flex items-center justify-between pb-3 border-b border-[#F5EFE6]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#006375] text-white flex items-center justify-center font-serif text-sm font-bold shadow-xs">
                {authorName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#1D1C15]">{authorName}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C7E7F8] text-[#006375]">Verified Wayfarer</span>
                </div>
                <span className="text-[11px] text-[#446271]">{memoryLocation}</span>
              </div>
            </div>
            <div className="text-gray-300">•••</div>
          </div>

          <div className="relative rounded-xl overflow-hidden h-56 sm:h-64 border border-[#EAE3D5] group">
            <img src={memoryImage} alt={memoryTitle} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[11px] font-medium text-white flex items-center gap-1.5 shadow-xs">
              <MapPin size={11} className="text-[#FFDEA6]" />
              <span>{memoryLocation}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-bold text-[#1D1C15]">{memoryTitle.startsWith('“') ? memoryTitle : `“${memoryTitle}”`}</h3>
            <p className="text-xs sm:text-sm text-[#446271] leading-relaxed line-clamp-3">{memoryDesc}</p>
          </div>

          <div className="pt-3 border-t border-[#F5EFE6] flex items-center justify-between text-xs text-[#446271]">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => { setLiked(!liked); setLikesCount((p) => (liked ? p - 1 : p + 1)); }}
                className="flex items-center gap-1.5 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart size={15} className={liked ? 'fill-red-500 text-red-500' : ''} />
                <span className="font-semibold">{likesCount}</span>
              </button>
              <div className="flex items-center gap-1.5"><MessageCircle size={15} /><span>42</span></div>
            </div>

            <div className="flex items-center gap-3">
              <button type="button" onClick={handleToggleSaveMemory} className="flex items-center gap-1 hover:text-[#006375] cursor-pointer" title={saved ? "Remove from saved" : "Save memory"}>
                <Bookmark size={15} className={saved ? 'fill-[#006375] text-[#006375]' : ''} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
              <button type="button" onClick={handleShare} className="flex items-center gap-1 hover:text-[#006375] cursor-pointer">
                <Share2 size={15} />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT CARD: Matched Experience Card */}
        <div className="bg-white rounded-2xl border border-[#EFE8DA] shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:shadow-md transition-all">
          <div className="p-4 bg-gradient-to-r from-[#C7E7F8]/40 to-[#FFF9EE] rounded-xl border border-[#C7E7F8] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border-3 border-[#006375] bg-white flex items-center justify-center font-bold text-xs text-[#006375] shadow-xs">
                95%
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1D1C15]">Exceptional Travel Match</h4>
                <p className="text-[11px] text-[#446271]">Calculated from your taste in sunsets, tea & stillness</p>
              </div>
            </div>
            <div className="hidden sm:flex flex-col items-end text-[10px] text-[#446271] font-medium space-y-0.5">
              <span>• Photography</span>
              <span>• Quiet places</span>
              <span>• Cultural history</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase">Curated Voyage</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E5F3F6] text-[#006375]">Co-created with Memory</span>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <h3 className="text-xl sm:text-2xl font-bold text-[#1D1C15]">{expName}</h3>
              <div className="text-right">
                <span className="text-xl sm:text-2xl font-bold text-[#006375]">{expPrice}</span>
                <span className="text-xs font-semibold text-[#006375] ml-1">EGP</span>
              </div>
            </div>
            <p className="text-xs text-[#446271] font-medium">{expDuration} • 95% Compatibility Match</p>
          </div>

          {/* 6 Grid Feature Mini-Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {miniBoxes.map((b) => (
              <div key={b.label} className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
                <span className={`text-[10px] font-bold ${b.color} uppercase block`}>{b.label}</span>
                <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block truncate">{b.val}</span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={handleAddClick}
              className="w-full sm:flex-1 py-3 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Book This Experience
            </button>
            <button
              type="button"
              onClick={handleAddClick}
              disabled={isAdded}
              title={isAdded ? 'Already added to your expedition' : 'Add to your trip'}
              className={`w-full sm:w-auto px-5 py-3 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                isAdded
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs font-bold cursor-default'
                  : 'bg-white hover:bg-[#FFF9EE] text-[#1D1C15] border border-[#E7E2D7] cursor-pointer'
              }`}
            >
              {isAdded ? (
                <>
                  <Check size={14} className="text-emerald-600" />
                  <span>Added to Trip</span>
                </>
              ) : (
                <span>Add to My Trip</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
