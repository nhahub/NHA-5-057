import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

export default function PreferencesModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [budget, setBudget] = useState('2,000');
  const [people, setPeople] = useState('2 people');
  const [travelType, setTravelType] = useState('Couple');
  const [duration, setDuration] = useState('2 days');

  const travelTypes = ['Solo', 'Couple', 'Friends', 'Family'];
  const durations = ['1 day', '2 days', 'Flexible'];

  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGeneratePlan = (e) => {
    e.preventDefault();
    onClose();
    navigate('/trips/build');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Blurred / Dimmed Backdrop */}
      <div 
        className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-[500px] bg-[#FFFDF9] rounded-[28px] border border-[#E7E2D7] shadow-2xl p-7 sm:p-9 z-10 transition-all transform animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header with Title and Close Button */}
        <div className="flex items-start justify-between gap-4 mb-2">
          <h2 id="modal-title" className="text-2xl sm:text-[26px] font-bold text-[#1D1C15] font-serif tracking-tight">
            Make this experience yours
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>

        {/* Subtitle */}
        <p className="text-[14px] text-[#626053] leading-relaxed mb-6">
          Tell ECHO what matters to you. Start with a memory, then shape your own plan.
        </p>

        {/* Form Controls */}
        <form onSubmit={handleGeneratePlan} className="space-y-5">
          {/* Budget per person */}
          <div>
            <label htmlFor="budget-input" className="block text-[13px] font-semibold text-[#1D1C15] mb-2">
              Budget per person (EGP)
            </label>
            <input
              id="budget-input"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 2,000"
              className="w-full px-4 py-3 bg-[#F5EFE6]/80 hover:bg-[#F5EFE6] focus:bg-white border border-transparent focus:border-[#006375] rounded-xl text-[14px] text-[#1D1C15] placeholder-[#888577] transition-all outline-hidden"
            />
          </div>

          {/* Number of people */}
          <div>
            <label htmlFor="people-input" className="block text-[13px] font-semibold text-[#1D1C15] mb-2">
              Number of people
            </label>
            <input
              id="people-input"
              type="text"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="e.g. 2 people"
              className="w-full px-4 py-3 bg-[#F5EFE6]/80 hover:bg-[#F5EFE6] focus:bg-white border border-transparent focus:border-[#006375] rounded-xl text-[14px] text-[#1D1C15] placeholder-[#888577] transition-all outline-hidden"
            />
          </div>

          {/* Travel type chips */}
          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">
              Travel type
            </span>
            <div className="flex flex-wrap gap-2.5">
              {travelTypes.map((type) => {
                const isSelected = travelType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTravelType(type)}
                    className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#006375] text-white shadow-xs'
                        : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration chips */}
          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">
              Duration
            </span>
            <div className="flex flex-wrap gap-2.5">
              {durations.map((dur) => {
                const isSelected = duration === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setDuration(dur)}
                    className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#006375] text-white shadow-xs'
                        : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'
                    }`}
                  >
                    {dur}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit CTA button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all duration-150 cursor-pointer text-center"
            >
              Generate My Plan
            </button>
          </div>

          {/* Helper caption */}
          <p className="text-center text-[12px] text-[#888577]">
            You can adjust these preferences later.
          </p>
        </form>
      </div>
    </div>
  );
}
