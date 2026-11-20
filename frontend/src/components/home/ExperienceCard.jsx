import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CheckCircle2, Check } from 'lucide-react';
import { tripManager } from '../../services/tripManager';

const ExperienceCard = ({ experience, onAddToTrip }) => {
  const navigate = useNavigate();
  const { id, _id, name, image, images, location, matchPercent = 95, category = 'Cultural', moods = [], description, host = 'Master Archivist Mona El-Sayed' } = experience;

  const expId = _id || id;
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(expId));

  useEffect(() => {
    if (!expId) return;
    setIsAdded(tripManager.isExperienceInTrip(expId));
    const handleTripChanged = () => {
      setIsAdded(tripManager.isExperienceInTrip(expId));
    };
    window.addEventListener('echo:trip-changed', handleTripChanged);
    return () => window.removeEventListener('echo:trip-changed', handleTripChanged);
  }, [expId]);

  const handleAddClick = async () => {
    if (isAdded) return;
    const res = await onAddToTrip?.(experience);
    if (res?.success) {
      setIsAdded(true);
    }
  };

  const displayImage = image || images?.[0] || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80';
  const displayCategory = moods?.length > 0 ? moods.slice(0, 2).join(' • ').toUpperCase() : category?.toUpperCase();

  return (
    <article className="bg-white rounded-2xl border border-[#EFE8DA] shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group">
      <div className="relative h-52 overflow-hidden bg-[#F3EDE2]">
        <img src={displayImage} alt={name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        {location && (
          <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-medium text-white flex items-center gap-1 shadow-xs">
            <MapPin size={11} className="text-[#FFDEA6]" />
            <span>{location.split(',')[0]}</span>
          </div>
        )}
        <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#006375] rounded-full text-[10px] font-bold text-white shadow-xs">
          {matchPercent}% MATCH
        </div>
      </div>

      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-[#936C17] tracking-wider uppercase block">{displayCategory}</span>
          <h3 className="text-base font-bold text-[#1D1C15] group-hover:text-[#006375] transition-colors line-clamp-1">{name}</h3>
          <p className="text-xs text-[#446271] leading-relaxed line-clamp-2">{description}</p>
        </div>

        <div className="pt-2 border-t border-[#F5EFE6] space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-[#765400] font-medium">
            <CheckCircle2 size={13} className="text-[#006375] shrink-0" />
            <span className="truncate">{host}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/experiences/${_id || id}`)}
              className="flex-1 py-2 bg-[#F5EFE6] hover:bg-[#EFE8DA] text-[#006375] text-xs font-semibold rounded-xl transition-all cursor-pointer text-center"
            >
              Explore Details
            </button>
            <button
              type="button"
              onClick={handleAddClick}
              disabled={isAdded}
              title={isAdded ? 'Already added to your expedition' : 'Add to your trip'}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                isAdded
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs font-bold cursor-default'
                  : 'bg-white hover:bg-[#FFF9EE] border border-[#E7E2D7] text-[#1D1C15] cursor-pointer'
              }`}
            >
              {isAdded ? (
                <>
                  <Check size={13} className="text-emerald-600" />
                  <span>Added to Trip</span>
                </>
              ) : (
                <span>Add to My Trip</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ExperienceCard;
