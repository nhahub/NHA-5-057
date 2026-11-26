import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CheckCircle2, ArrowRight } from 'lucide-react';

const ExperienceCard = ({ experience }) => {
  const navigate = useNavigate();
  const { id, _id, name, image, images, location, matchPercent = 95, category = 'Cultural', moods = [], description, host = 'Master Archivist Mona El-Sayed' } = experience;

  const expId = _id || id;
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
          <button
            type="button"
            onClick={() => navigate(`/experiences/${expId}`)}
            className="w-full py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Explore Experience</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ExperienceCard;
