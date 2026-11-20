import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Sparkles, MessageSquare, ArrowUpRight, Plus, Check } from 'lucide-react';
import { savedManager } from '../services/savedManager';
import { tripManager } from '../services/tripManager';

export default function ExperienceCard({ experience, layout = 'vertical' }) {
  const id = experience?._id || experience?.id;
  const [isSaved, setIsSaved] = useState(() => savedManager.isExperienceSaved(id));
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(id));

  useEffect(() => {
    if (!id) return;
    setIsSaved(savedManager.isExperienceSaved(id));
    setIsAdded(tripManager.isExperienceInTrip(id));
    const handleSavedChange = (e) => {
      if (!e.detail?.id || String(e.detail.id) === String(id)) {
        setIsSaved(savedManager.isExperienceSaved(id));
      }
    };
    const handleTripChange = () => {
      setIsAdded(tripManager.isExperienceInTrip(id));
    };
    window.addEventListener('echo:saved-changed', handleSavedChange);
    window.addEventListener('echo:trip-changed', handleTripChange);
    return () => {
      window.removeEventListener('echo:saved-changed', handleSavedChange);
      window.removeEventListener('echo:trip-changed', handleTripChange);
    };
  }, [id]);

  if (!experience) return null;

  const title = experience.name || experience.title || 'Egyptian Sanctuary';
  const subtitle = experience.description || experience.subtitle || '';
  const matchPercentage = experience.matchPercentage || 92;
  const badge = experience.badge || experience.category || experience.location;
  const moodTags = experience.moods || experience.moodTags || [];
  const sharedMemoriesCount = experience.reviewsCount !== undefined ? experience.reviewsCount : (experience.sharedMemoriesCount || 0);
  const price = typeof experience.price === 'number' ? experience.price.toLocaleString() : (experience.price || '0');
  const priceUnit = experience.priceUnit || 'traveler';
  const image = experience.images?.[0] || experience.image || 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80';

  const handleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = savedManager.toggleSaveExperience(experience);
    setIsSaved(res.saved);
  };

  const handleAddToTrip = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await tripManager.addExperienceToTrip(experience);
    if (res.needAuth) {
      window.location.href = '/login';
      return;
    }
    if (res.success) {
      setIsAdded(true);
    }
  };

  // Editorial Wide layout (horizontal: image on left, content on right)
  if (layout === 'editorial-wide' || layout === 'asymmetric') {
    return (
      <div className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex flex-col md:flex-row gap-5 sm:gap-6 items-stretch h-full transition-all hover:shadow-lg">
        <div className="w-full md:w-[260px] lg:w-[280px] h-[210px] md:h-auto rounded-[12px] overflow-hidden relative shrink-0 bg-[#f3ede2]">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute top-3 left-3 bg-[#c4e4f6] text-[#006375] text-[12px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
            {matchPercentage}% Match
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between gap-3 w-full">
          <div className="flex flex-col gap-1.5">
            <span className="text-[#6e797c] text-[12px] font-semibold tracking-wide">
              {badge || experience.location}
            </span>

            <h3 className="text-[#1d1c15] text-[20px] md:text-[22px] font-semibold leading-[28px] tracking-tight">
              <Link to={`/experiences/${id}`} className="hover:text-[#147d92] transition-colors">
                {title}
              </Link>
            </h3>

            <p className="text-[#3e484c] text-[13.5px] leading-[21px] line-clamp-3">
              {subtitle}
            </p>
          </div>

          <div className="pt-3 border-t border-[#f3ede2] flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-[#765400] text-[14px] font-bold shrink-0">
              {price.toLocaleString()} EGP <span className="text-[#6e797c] font-normal text-[12px]">/ {priceUnit}</span>
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddToTrip}
                disabled={isAdded}
                className={`text-[12px] font-semibold px-3 py-2 rounded-[10px] transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isAdded
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold cursor-default shadow-2xs'
                    : 'bg-[#f3ede2] hover:bg-[#ede3d2] text-[#1d1c15] cursor-pointer'
                }`}
              >
                {isAdded ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                {isAdded ? 'Added to Trip' : 'Add to Trip'}
              </button>

              <Link
                to={`/experiences/${id}`}
                className="bg-[#147d92] hover:bg-[#0f6778] text-white text-[12px] font-semibold px-3 py-2 rounded-[10px] transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>View Route</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Editorial Tall layout (vertical: image on top full width, content below)
  if (layout === 'editorial-tall') {
    return (
      <div className="bg-white rounded-[16px] p-5 sm:p-6 shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd] flex flex-col justify-between h-full transition-all hover:shadow-lg">
        <div className="flex flex-col gap-4">
          <div className="w-full h-[210px] rounded-[12px] overflow-hidden relative bg-[#f3ede2]">
            <img
              src={image}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <div className="absolute top-3 left-3 bg-[#c4e4f6] text-[#006375] text-[12px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
              {matchPercentage}% Match
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#6e797c] text-[12px] font-semibold tracking-wide">
              {badge || experience.location}
            </span>

            <h3 className="text-[#1d1c15] text-[20px] md:text-[22px] font-semibold leading-[28px] tracking-tight">
              <Link to={`/experiences/${id}`} className="hover:text-[#147d92] transition-colors">
                {title}
              </Link>
            </h3>

            <p className="text-[#3e484c] text-[13.5px] leading-[21px] line-clamp-2">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#f3ede2] mt-3 flex items-center justify-between gap-2">
          <span className="text-[#765400] text-[14px] font-bold shrink-0">
            {price.toLocaleString()} EGP <span className="text-[#6e797c] font-normal text-[12px]">/ {priceUnit}</span>
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAddToTrip}
              disabled={isAdded}
              className={`text-[12px] font-semibold px-3 py-2 rounded-[10px] transition-all flex items-center gap-1.5 whitespace-nowrap ${
                isAdded
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold cursor-default shadow-2xs'
                  : 'bg-[#f3ede2] hover:bg-[#ede3d2] text-[#1d1c15] cursor-pointer'
              }`}
            >
              {isAdded ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
              {isAdded ? 'Added to Trip' : 'Add to Trip'}
            </button>

            <Link
              to={`/experiences/${id}`}
              className="bg-[#147d92] hover:bg-[#0f6778] text-white text-[12px] font-semibold px-3 py-2 rounded-[10px] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View Route</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Standard 3-column vertical card (Matching Figma "Article - Card 1")
  return (
    <article className="bg-white flex flex-col justify-between overflow-hidden rounded-[16px] shadow-[0px_8px_30px_-4px_rgba(11,45,58,0.06)] border border-[#ede8dd]/60 hover:border-[#147d92]/30 transition-all hover:shadow-[0px_12px_36px_-6px_rgba(11,45,58,0.12)] group">
      <div>
        {/* Image & Badges overlay */}
        <div className="relative h-[240px] md:h-[260px] overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex gap-1.5 items-center">
            <span className="backdrop-blur-[6px] bg-[#fff9ee]/90 text-[#006375] text-[12px] font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#147d92]" />
              {matchPercentage}% Match
            </span>
            {badge && (
              <span className="backdrop-blur-[6px] bg-[#fff9ee]/80 text-[#1d1c15] text-[12px] font-semibold px-2 py-1 rounded-full shadow-sm">
                {badge}
              </span>
            )}
          </div>

          {/* Save / Bookmark Button */}
          <button
            type="button"
            onClick={handleSave}
            aria-label="Save experience"
            className="absolute top-3 right-3 backdrop-blur-[6px] bg-[#fff9ee]/80 hover:bg-white text-[#1d1c15] w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-95"
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#765400] text-[#765400]' : 'text-[#3e484c]'}`} />
          </button>

          {/* Bottom tag over image */}
          {moodTags.length > 0 && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-[12px] font-semibold drop-shadow-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d6a84f]" />
              {moodTags[0]}
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-4 md:p-5 flex flex-col gap-2">
          <h3 className="text-[#1d1c15] text-[22px] font-semibold leading-[30px] tracking-tight group-hover:text-[#147d92] transition-colors">
            <Link to={`/experiences/${id}`}>
              {title}
            </Link>
          </h3>
          <p className="text-[#3e484c] text-[14px] leading-[22px] line-clamp-2">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Card Footer & CTA */}
      <div className="p-4 md:p-5 pt-0 flex flex-col gap-3">
        <div className="border-t border-[#f3ede2] pt-3 flex items-center justify-between text-[12px]">
          <div className="flex items-center gap-1.5 text-[#6e797c] font-semibold">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{sharedMemoriesCount} shared memories</span>
          </div>
          <div className="text-[#765400] font-bold text-[13px]">
            {price.toLocaleString()} EGP <span className="font-normal text-[11px] text-[#6e797c]">/ {priceUnit}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={handleAddToTrip}
            disabled={isAdded}
            className={`w-full text-[13px] font-semibold py-2 rounded-[10px] transition-all flex items-center justify-center gap-1.5 ${
              isAdded
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold cursor-default shadow-2xs'
                : 'bg-[#f3ede2] hover:bg-[#ebdcc8] text-[#1d1c15] cursor-pointer'
            }`}
          >
            {isAdded ? <Check className="w-4 h-4 text-emerald-600" /> : <Plus className="w-4 h-4" />}
            {isAdded ? 'Added to Trip' : 'Add to My Trip'}
          </button>

          <Link
            to={`/experiences/${id}`}
            className="w-full bg-[#147d92] hover:bg-[#0f6778] text-white text-[13px] font-semibold py-2.5 rounded-[10px] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            Explore Experience
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
