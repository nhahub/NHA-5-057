import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map, ArrowRight } from 'lucide-react';
import { SAVED_TO_JOURNEY_DATA } from '../data/tripPlannerData';
import PreferencesModal from '../components/trip-planner/PreferencesModal';

export default function SavedToJourney() {
  const navigate = useNavigate();
  const data = SAVED_TO_JOURNEY_DATA;
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="w-full min-h-[75vh] bg-[#FFF9EE] flex flex-col justify-between py-12 px-4 sm:px-8 max-w-[1440px] mx-auto text-[#1D1C15]">
      {/* Top Header */}
      <div className="mb-8">
        <span className="text-xs font-bold tracking-widest text-[#936C17] uppercase block mb-1">
          {data.tag}
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
          {data.title}
        </h1>
        <p className="text-sm text-[#626053] mt-1 font-medium">
          {data.subtitle}
        </p>
      </div>

      {/* Central Announcement Card */}
      <div className="max-w-xl mx-auto w-full my-auto">
        <div className="bg-[#FFFDF9] border border-[#E7E2D7] rounded-3xl p-8 sm:p-12 shadow-sm text-center flex flex-col items-center">
          
          {/* Circular Icon with Map Icon */}
          <div className="w-16 h-16 rounded-full bg-[#E6F3F5] text-[#006375] flex items-center justify-center mb-6">
            <Map size={28} strokeWidth={1.8} />
          </div>

          {/* Heading */}
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15] mb-2">
            {data.cardTitle}
          </h2>

          {/* Subtitle */}
          <p className="text-sm text-[#626053] mb-8 max-w-sm">
            {data.cardSubtitle}
          </p>

          {/* View My Journey CTA */}
          <button
            type="button"
            onClick={() => navigate('/trips')}
            className="w-full sm:w-auto min-w-[220px] py-3.5 px-8 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{data.buttonText}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Sub-hint */}
      <p className="text-center text-xs text-[#888577] mt-8">
        {data.bottomText}
      </p>

      {/* Preferences Modal */}
      <PreferencesModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
