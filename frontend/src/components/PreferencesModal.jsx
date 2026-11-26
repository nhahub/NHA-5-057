import { AlertTriangle, CalendarRange, Clock, X } from 'lucide-react';
import {
  PREFERENCE_TRAVEL_TYPES,
  fmtPrefDate,
  todayPrefIso,
  usePreferencesModal,
} from '../hooks/usePreferencesModal';

/**
 * Modal for configuring trip preferences (dates, budget, travelers, style) and generating a trip plan.
 */
export default function PreferencesModal({ isOpen, onClose, experienceData = {}, onPlanCreated }) {
  const p = usePreferencesModal({ isOpen, onClose, experienceData, onPlanCreated });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity duration-200" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog" aria-modal="true" aria-labelledby="modal-title"
        className="relative w-full max-w-[520px] bg-[#FFFDF9] rounded-[28px] border border-[#E7E2D7] shadow-2xl p-7 sm:p-9 z-10 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 mb-2">
          <h2 id="modal-title" className="text-2xl sm:text-[26px] font-bold text-[#1D1C15] font-serif tracking-tight">
            Make this experience yours
          </h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-1">
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>

        <p className="text-[14px] text-[#626053] leading-relaxed mb-6">
          Tell ECHO what matters to you. Start with a memory, then shape your own plan.
        </p>

        {p.conflictError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
            <AlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-[13px] text-red-700 leading-relaxed">{p.conflictError}</p>
          </div>
        )}

        <form onSubmit={p.handleGeneratePlan} className="space-y-5">
          <div className="bg-[#F5EFE6]/50 border border-[#E7E2D7] rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <CalendarRange size={15} className="text-[#006375]" />
              <span className="text-[13px] font-semibold text-[#1D1C15]">Trip Dates &amp; Times</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5">Start Date</label>
                <input type="date" value={p.startDate} min={todayPrefIso()} onChange={(e) => { p.setStartDate(e.target.value); p.setConflictError(null); }} required className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5">End Date</label>
                <input type="date" value={p.endDate} min={p.startDate || todayPrefIso()} onChange={(e) => { p.setEndDate(e.target.value); p.setConflictError(null); }} required className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5 flex items-center gap-1"><Clock size={11} /> Depart Time</label>
                <input type="time" value={p.startTime} onChange={(e) => p.setStartTime(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#626053] mb-1.5 flex items-center gap-1"><Clock size={11} /> Return Time</label>
                <input type="time" value={p.endTime} onChange={(e) => p.setEndTime(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl text-[13px] text-[#1D1C15] outline-none transition-all cursor-pointer" />
              </div>
            </div>

            {p.startDate && p.endDate && (
              <div className="text-[12px] text-[#006375] font-medium bg-[#E8F4F6] rounded-lg px-3 py-2 text-center">
                📅 {fmtPrefDate(p.startDate)}{p.startDate !== p.endDate ? ` – ${fmtPrefDate(p.endDate)}` : ''} · {p.startTime} → {p.endTime}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="budget-input" className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Budget per person (EGP)</label>
            <input id="budget-input" type="text" value={p.budget} onChange={(e) => p.setBudget(e.target.value)} placeholder="e.g. 2,000" className="w-full px-4 py-3 bg-[#F5EFE6]/80 hover:bg-[#F5EFE6] focus:bg-white border border-transparent focus:border-[#006375] rounded-xl text-[14px] text-[#1D1C15] placeholder-[#888577] transition-all outline-hidden" />
          </div>

          <div>
            <label htmlFor="people-input" className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Number of people</label>
            <input id="people-input" type="text" value={p.people} onChange={(e) => p.setPeople(e.target.value)} placeholder="e.g. 2 people" className="w-full px-4 py-3 bg-[#F5EFE6]/80 hover:bg-[#F5EFE6] focus:bg-white border border-transparent focus:border-[#006375] rounded-xl text-[14px] text-[#1D1C15] placeholder-[#888577] transition-all outline-hidden" />
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Travel type</span>
            <div className="flex flex-wrap gap-2.5">
              {PREFERENCE_TRAVEL_TYPES.map((type) => (
                <button key={type} type="button" onClick={() => p.setTravelType(type)} className={`px-5 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer ${p.travelType === type ? 'bg-[#006375] text-white shadow-xs' : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'}`}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-[#1D1C15] mb-2">Duration</span>
            <select value={p.duration} onChange={(e) => p.setDuration(e.target.value)} className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3.5 py-3 text-sm text-[#1D1C15] focus:border-[#006375] focus:outline-none">
              {p.durations.map((days) => days === 'Flexible' ? <option key={days} value={days}>{days}</option> : <option key={days} value={days}>{Number.parseInt(days, 10)} {Number.parseInt(days, 10) === 1 ? 'day' : 'days'}</option>)}
            </select>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={p.saving} className="w-full py-3.5 px-6 bg-[#006375] hover:bg-[#004d5b] disabled:cursor-wait disabled:opacity-70 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all duration-150 cursor-pointer text-center">
              {p.saving ? 'Saving your trip…' : 'Generate My Plan'}
            </button>
          </div>
          <p className="text-center text-[12px] text-[#888577]">You can adjust these preferences later.</p>
        </form>
      </div>
    </div>
  );
}
