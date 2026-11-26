import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CalendarRange, Clock, AlertTriangle } from 'lucide-react';
import { tripsStorage } from '../services/tripsStorage';
import { tripManager } from '../services/tripManager';
import { getExperienceDurationDays, getTripDaysFromPreference } from '../utils/experienceDuration';

// Format date string as "MMM DD" e.g. "Nov 24"
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Get today's date as YYYY-MM-DD for min attribute
function today() {
  return new Date().toISOString().split('T')[0];
}

export default function PreferencesModal({ isOpen, onClose, experienceData = {}, onPlanCreated }) {
  const navigate = useNavigate();
  const [budget, setBudget] = useState('2,000');
  const [people, setPeople] = useState('2 people');
  const [travelType, setTravelType] = useState('Couple');
  const [duration, setDuration] = useState('2 days');

  // Date and time fields
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('20:00');

  // Conflict error
  const [conflictError, setConflictError] = useState(null);
  const [saving, setSaving] = useState(false);

  const travelTypes = ['Solo', 'Couple', 'Friends', 'Family'];
  const experienceDays = getExperienceDurationDays(experienceData);
  const durations = Array.from({ length: Math.max(14, experienceDays || 0) }, (_, index) => `${index + 1} days`).concat('Flexible');

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setConflictError(null);
      setSaving(false);
      setStartDate('');
      setEndDate('');
      setStartTime('09:00');
      setEndTime('20:00');
      const initialDays = getExperienceDurationDays(experienceData);
      setDuration(`${initialDays || 2} days`);
    }
  }, [isOpen, experienceData.durationDays, experienceData.durationUnit, experienceData.duration]);

  // Auto-set end date when start date changes (based on selected duration)
  useEffect(() => {
    if (startDate && duration !== 'Flexible') {
      const days = getTripDaysFromPreference(duration);
      if (!days) return;
      const start = new Date(startDate);
      start.setDate(start.getDate() + days - 1);
      setEndDate(start.toISOString().split('T')[0]);
    }
  }, [startDate, duration]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock background scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (saving) return;
    setConflictError(null);

    // Date validation
    if (!startDate) {
      setConflictError('Please choose a start date for your trip.');
      return;
    }
    if (!endDate) {
      setConflictError('Please choose an end date for your trip.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setConflictError('End date cannot be before start date.');
      return;
    }

    // Build dateRange label
    const dateRangeLabel = startDate === endDate
      ? fmtDate(startDate)
      : `${fmtDate(startDate)} – ${fmtDate(endDate)}`;

    const preferences = {
      budget,
      people,
      travelType,
      duration,
      startDate,
      endDate,
      startTime,
      endTime,
      dateRange: dateRangeLabel,
    };

    setSaving(true);
    let trip;
    if (localStorage.getItem('token')) {
      const result = await tripManager.createTripFromExperience(experienceData, preferences);
      if (!result.success) {
        setConflictError(result.message || 'The trip could not be saved. Please try again.');
        setSaving(false);
        return;
      }
      trip = result.trip;
    } else {
      const conflict = tripsStorage.findDateConflict(startDate, startTime, endDate, endTime);
      if (conflict) {
        setConflictError(`You already have "${conflict.title}" scheduled from ${fmtDate(conflict.startDate)} to ${fmtDate(conflict.endDate)}. Choose different dates.`);
        setSaving(false);
        return;
      }
      const result = tripsStorage.createOrGetInProgressTrip(experienceData, preferences);
      trip = result?.trip || result;
    }

    onClose();
    if (onPlanCreated) {
      await onPlanCreated(trip);
    } else {
      const targetId = trip?._id || trip?.id;
      navigate(targetId ? `/trips/${targetId}/progress` : '/trips');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-[520px] bg-[#FFFDF9] rounded-[28px] border border-[#E7E2D7] shadow-2xl p-7 sm:p-9 z-10 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-2">
          <h2 id="modal-title" className="text-2xl sm:text-[26px] font-bold text-[#1D1C15] font-serif tracking-tight">
            Make this experience yours
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-1"
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>

        <p className="text-[14px] text-[#626053] leading-relaxed mb-6">
          Tell ECHO what matters to you. Start with a memory, then shape your own plan.
        </p>

        {/* Conflict Error Banner */}
        {conflictError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
            <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-[13px] text-red-700 leading-relaxed">{conflictError}</p>
          </div>
        )}

        <form onSubmit={handleGeneratePlan} className="space-y-5">

          {/* Date and time */}
          <div className="bg-[#F5EFE6]/50 border border-[#E7E2D7] rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <CalendarRange size={15} className="text-[#006375]" />
              <span className="text-[13px] font-semibold text-[#1D1C15]">Trip Dates &amp; Times</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Start Date */}
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  min={today()}
                  onChange={(e) => { setStartDate(e.target.value); setConflictError(null); }}
                  required
                  className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer"
                />
              </div>
              {/* End Date */}
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate || today()}
                  onChange={(e) => { setEndDate(e.target.value); setConflictError(null); }}
                  required
                  className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Start Time */}
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5 flex items-center gap-1">
                  <Clock size={11} /> Depart Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer"
                />
              </div>
              {/* End Time */}
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5 flex items-center gap-1">
                  <Clock size={11} /> Return Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer"
                />
              </div>
            </div>

            {/* Live preview */}
            {startDate && endDate && (
              <div className="text-[12px] text-[#006375] font-medium bg-[#E8F4F6] rounded-lg px-3 py-2 text-center">
                📅 {fmtDate(startDate)}{startDate !== endDate ? ` – ${fmtDate(endDate)}` : ''} · {startTime} → {endTime}
              </div>
            )}
          </div>

          {/* Budget */}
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

          {/* Travel type */}
          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Travel type</span>
            <div className="flex flex-wrap gap-2.5">
              {travelTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTravelType(type)}
                  className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                    travelType === type
                      ? 'bg-[#006375] text-white shadow-xs'
                      : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Duration</span>
            <select value={duration} onChange={(event) => setDuration(event.target.value)} className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3.5 py-3 text-sm text-[#1D1C15] focus:border-[#006375] focus:outline-none">
              {durations.map((days) => {
                if (days === 'Flexible') return <option key={days} value={days}>{days}</option>;
                const count = Number.parseInt(days, 10);
                return <option key={days} value={days}>{count} {count === 1 ? 'day' : 'days'}</option>;
              })}
            </select>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] disabled:cursor-wait disabled:opacity-70 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all duration-150 cursor-pointer text-center"
            >
              {saving ? 'Saving your trip…' : 'Generate My Plan'}
            </button>
          </div>

          <p className="text-center text-[12px] text-[#888577]">
            You can adjust these preferences later.
          </p>
        </form>
      </div>
    </div>
  );
}
