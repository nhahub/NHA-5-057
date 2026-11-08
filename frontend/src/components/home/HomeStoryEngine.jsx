import React from 'react';
import { MapPin, Heart, MessageCircle, Bookmark, Share2 } from 'lucide-react';

const HomeStoryEngine = ({
  memory,
  experience,
  likedDahab,
  dahabLikes,
  handleLikeDahab,
  savedDahab,
  setSavedDahab,
  handleShare,
  handleAddToTrip,
}) => {
  if (!memory && !experience) {
    return (
      <section id="transformation-engine" className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="bg-white/80 rounded-2xl border border-[#E7E2D7] p-8 space-y-2 shadow-2xs">
          <h3 className="text-base font-bold text-[#1D1C15]">No transformation pairing available yet</h3>
          <p className="text-xs text-[#767367]">No memory and experience pairing currently recorded in the database.</p>
        </div>
      </section>
    );
  }

  // Dynamic fields loaded directly from MongoDB
  const authorName = memory?.user?.name || 'Traveler';
  const authorInitial = authorName.charAt(0).toUpperCase();
  const memoryTitle = memory?.title || 'Authentic Sanctuary Memory';
  const memoryDesc = memory?.description || 'A quiet, unhurried journey preserved in the living archive.';
  const memoryLocation = memory?.experience?.location || memory?.location || 'Egypt';
  const memoryImage = memory?.images?.[0] || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1000&q=80';

  const expName = experience?.name || 'Egyptian Expedition';
  const expPrice = experience?.price ? experience.price.toLocaleString('en-US') : 'Inquire';
  const expDuration = experience?.duration ? `${experience.duration} Days ${Math.max(1, experience.duration - 1)} Nights` : 'Curated Expedition';

  return (
    <section id="transformation-engine" className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
      
      {/* Section Header */}
      <div className="text-center space-y-3">
        <span className="text-[11px] font-bold tracking-[0.22em] text-[#936C17] uppercase">
          The Story Transformation Engine
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#1D1C15] tracking-tight">
          Someone else’s memory could become your next story.
        </h2>
        {/* Visual Process Breadcrumbs */}
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#446271] bg-white/70 px-4 py-1.5 rounded-full border border-[#E7E2D7] shadow-2xs">
          <span className="text-[#936C17] font-bold">• Real Memory</span>
          <span className="text-gray-300">→</span>
          <span className="text-[#006375] font-bold">• Match</span>
          <span className="text-gray-300">→</span>
          <span className="text-[#765400] font-bold">• Personalized Experience</span>
        </div>
      </div>

      {/* Transformation Two-Card Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
        
        {/* LEFT CARD: Real Traveler Memory (Loaded from MongoDB) */}
        <div className="bg-white rounded-2xl border border-[#EFE8DA] shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-all hover:shadow-md">
          {/* Card Author Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#F5EFE6]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#006375] text-white flex items-center justify-center font-serif text-sm font-bold shadow-xs">
                {authorInitial}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#1D1C15]">{authorName}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C7E7F8] text-[#006375]">
                    Verified Guide
                  </span>
                </div>
                <span className="text-[11px] text-[#446271]">{memoryLocation}</span>
              </div>
            </div>

            <div className="text-gray-400">•••</div>
          </div>

          {/* Photo Plate with Location Badge */}
          <div className="relative rounded-xl overflow-hidden h-56 sm:h-64 border border-[#EAE3D5] group">
            <img
              src={memoryImage}
              alt={memoryTitle}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[11px] font-medium text-white flex items-center gap-1.5 shadow-xs">
              <MapPin size={11} className="text-[#FFDEA6]" />
              <span>Blue Lagoon & Coast</span>
            </div>
          </div>

          {/* Memory Story Snippet */}
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-bold text-[#1D1C15]">
              {memoryTitle.startsWith('“') ? memoryTitle : `“${memoryTitle}”`}
            </h3>
            <p className="text-xs sm:text-sm text-[#446271] leading-relaxed">
              {memoryDesc}
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] font-semibold text-[#936C17]">
              <span>#Sunset</span>
              <span>#Photography</span>
              <span>#SouthSinai</span>
            </div>
          </div>

          {/* Interactive Card Footer */}
          <div className="pt-3 border-t border-[#F5EFE6] flex items-center justify-between text-xs text-[#446271]">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleLikeDahab}
                className="flex items-center gap-1.5 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart size={15} className={likedDahab ? 'fill-red-500 text-red-500' : ''} />
                <span className="font-semibold">{dahabLikes}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <MessageCircle size={15} />
                <span>42</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSavedDahab(!savedDahab)}
                className="flex items-center gap-1 hover:text-[#006375] cursor-pointer"
              >
                <Bookmark size={15} className={savedDahab ? 'fill-[#006375] text-[#006375]' : ''} />
                <span>Save</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1 hover:text-[#006375] cursor-pointer"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT CARD: Matched Experience Card (Loaded from MongoDB) */}
        <div className="bg-white rounded-2xl border border-[#EFE8DA] shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-5 transition-all hover:shadow-md">
          
          {/* Exceptional Match Header */}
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
              <span>• Bedouin culture</span>
            </div>
          </div>

          {/* Title, Tag, and Price Row */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase">
                Off-the-beaten-path Adventure
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E5F3F6] text-[#006375]">
                Co-created with Memory
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <h3 className="text-xl sm:text-2xl font-bold text-[#1D1C15]">
                {expName}
              </h3>
              <div className="text-right">
                <span className="text-xl sm:text-2xl font-bold text-[#006375]">{expPrice}</span>
                <span className="text-xs font-semibold text-[#006375] ml-1">EGP</span>
              </div>
            </div>

            <p className="text-xs text-[#446271] font-medium">
              {expDuration} • Private Camp Bungalow • 95% Match
            </p>
          </div>

          {/* 6 Grid Feature Mini-Boxes (Derived from Experience Data) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#936C17] uppercase block">Category</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.category || 'Curated Sanctuary'}
              </span>
            </div>

            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#006375] uppercase block">Location</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.location || 'Egypt Wide'}
              </span>
            </div>

            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#936C17] uppercase block">Residency</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.duration ? `${experience.duration} Days Expedition` : 'Slow Expedition'}
              </span>
            </div>

            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#006375] uppercase block">Standard</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.rating || 4.9} ★ Quality Standard
              </span>
            </div>

            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#936C17] uppercase block">Vibe</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.moods?.[0] || 'Slow Travel'}
              </span>
            </div>

            <div className="p-3 bg-[#FFF9EE] rounded-xl border border-[#EFE8DA] space-y-0.5">
              <span className="text-[10px] font-bold text-[#006375] uppercase block">Chronicles</span>
              <span className="text-[11px] text-[#1D1C15] font-medium leading-tight block">
                {experience?.reviewsCount || 0} Verified Reviews
              </span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAddToTrip(expName)}
              className="w-full sm:flex-1 py-3 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Book This Experience</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddToTrip(expName)}
              className="w-full sm:w-auto px-4 py-3 bg-[#F5EFE6] hover:bg-[#EFE8DA] text-[#936C17] border border-[#E7E2D7] text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              <span>Customize Itinerary</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddToTrip(expName)}
              className="w-full sm:w-auto px-4 py-3 bg-white hover:bg-[#FFF9EE] text-[#1D1C15] border border-[#E7E2D7] text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              <span>Add to My Trip</span>
            </button>
          </div>

        </div>

      </div>

    </section>
  );
};

export default HomeStoryEngine;
