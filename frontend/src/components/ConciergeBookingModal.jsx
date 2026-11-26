import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import ConciergeSuccessView from './booking/ConciergeSuccessView';
import {
  TRAVEL_TYPES,
  fmtShortDate,
  todayIso,
  useConciergeBooking,
} from '../hooks/useConciergeBooking';

/**
 * Modal for reserving a curated experience, checking trip date conflicts, and logging to Trips.
 */
export default function ConciergeBookingModal({ isOpen, onClose, experience, onBookingConfirmed }) {
  const b = useConciergeBooking({ isOpen, onClose, experience, onBookingConfirmed });

  if (!isOpen || !experience) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#1D1C15]/50 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X size={16} />
        </button>

        {!b.confirmedBooking ? (
          <form onSubmit={b.handleConfirm} className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#936C17] uppercase tracking-wider mb-1">
                <Sparkles size={13} /><span>Concierge Reservation</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-[#1D1C15] pr-8 leading-snug">
                I Want This Experience
              </h2>
              <p className="text-xs text-[#626053] mt-1">
                Reserve your place for slow-travel immersion, curated by Echo Egypt.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E7E2D7] p-3.5 flex items-center gap-3.5">
              <img src={b.image} alt={b.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7E2D7]" />
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-[#1D1C15] truncate font-serif">{b.title}</h4>
                <div className="flex items-center gap-1.5 text-xs text-[#006375] font-semibold mt-0.5">
                  <MapPin size={12} /><span className="truncate">{b.location}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#888577] mt-1">
                  <span>{b.expDuration}</span><span>•</span>
                  <span className="font-bold text-[#936C17]">{b.budgetPerPersonNum.toLocaleString()} EGP / person</span>
                </div>
              </div>
            </div>

            {b.conflictError && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs text-red-800">
                <AlertTriangle size={15} className="text-red-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{b.conflictError}</p>
              </div>
            )}

            <div className="bg-[#F5EFE6]/50 border border-[#E7E2D7] rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1D1C15]">
                <CalendarRange size={14} className="text-[#006375]" />
                <span>Expedition Dates &amp; Daily Schedule</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1">Start Date</label>
                  <input type="date" required min={todayIso()} value={b.startDate} onChange={(e) => { b.setStartDate(e.target.value); b.setConflictError(null); }} className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1">Return / End Date</label>
                  <input type="date" required min={b.startDate || todayIso()} value={b.endDate} onChange={(e) => { b.setEndDate(e.target.value); b.setConflictError(null); }} className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1 flex items-center gap-1"><Clock size={11} /> Depart Time</label>
                  <input type="time" value={b.startTime} onChange={(e) => b.setStartTime(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1 flex items-center gap-1"><Clock size={11} /> Return Time</label>
                  <input type="time" value={b.endTime} onChange={(e) => b.setEndTime(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer" />
                </div>
              </div>

              {b.startDate && b.endDate && (
                <div className="text-[11px] text-[#006375] font-semibold bg-[#E8F4F6] rounded-lg px-3 py-1.5 text-center">
                  📅 {fmtShortDate(b.startDate)}{b.startDate !== b.endDate ? ` – ${fmtShortDate(b.endDate)}` : ''} · {b.startTime} → {b.endTime}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15]">Budget per Person (EGP)</label>
                <input type="text" required placeholder="e.g. 2,850" value={b.budget} onChange={(e) => b.setBudget(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]" />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                  <Users size={13} className="text-[#006375]" /><span>Number of Voyagers</span>
                </label>
                <div className="flex items-center justify-between bg-white border border-[#E7E2D7] rounded-xl px-3 py-1.5">
                  <button type="button" onClick={() => b.setTravelers((p) => Math.max(1, p - 1))} className="w-7 h-7 rounded-lg bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center font-bold text-sm cursor-pointer">-</button>
                  <span className="text-xs font-bold text-[#1D1C15]">{b.travelers} {b.travelers === 1 ? 'Voyager' : 'Voyagers'}</span>
                  <button type="button" onClick={() => b.setTravelers((p) => Math.min(10, p + 1))} className="w-7 h-7 rounded-lg bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center font-bold text-sm cursor-pointer">+</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#1D1C15]">Travel Type</span>
                <div className="flex flex-wrap gap-1.5">
                  {TRAVEL_TYPES.map((type) => (
                    <button key={type} type="button" onClick={() => b.setTravelType(type)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${b.travelType === type ? 'bg-[#006375] text-white shadow-2xs font-semibold' : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'}`}>
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#1D1C15]">Duration</span>
                <select value={b.duration} onChange={(e) => b.setDuration(e.target.value)} className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3 py-2.5 text-xs text-[#1D1C15] focus:border-[#006375] focus:outline-none">
                  {b.durations.map((dur) => dur === 'Flexible' ? <option key={dur} value={dur}>{dur}</option> : <option key={dur} value={dur}>{Number.parseInt(dur, 10)} {Number.parseInt(dur, 10) === 1 ? 'day' : 'days'}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-1 border-t border-[#E7E2D7]">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5"><User size={13} className="text-[#006375]" /><span>Full Name</span></label>
                <input type="text" required placeholder="e.g. Layla Hassan" value={b.contactName} onChange={(e) => b.setContactName(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5"><Phone size={13} className="text-[#006375]" /><span>WhatsApp / Phone</span></label>
                  <input type="tel" required placeholder="+20 100 123 4567" value={b.contactPhone} onChange={(e) => b.setContactPhone(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]" />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5"><Mail size={13} className="text-[#006375]" /><span>Email Address</span></label>
                  <input type="email" required placeholder="voyager@echoegypt.com" value={b.contactEmail} onChange={(e) => b.setContactEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5"><MessageSquare size={13} className="text-[#006375]" /><span>Special Requests / Notes (Optional)</span></label>
                <input type="text" placeholder="e.g. Bedouin dinner under the stars, photography spot guidance..." value={b.specialRequests} onChange={(e) => b.setSpecialRequests(e.target.value)} className="w-full px-3.5 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]" />
              </div>
            </div>

            <div className="p-3.5 bg-[#FFF9EE] border border-[#EFE8DA] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#888577] block">Estimated Total Investment</span>
                <span className="text-xs font-semibold text-[#446271]">{b.travelers} {b.travelers === 1 ? 'Voyager' : 'Voyagers'} × {b.budgetPerPersonNum.toLocaleString()} EGP</span>
              </div>
              <span className="text-xl font-serif font-bold text-[#006375]">{b.totalPrice.toLocaleString()} EGP</span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E7E2D7]">
              <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-xs font-semibold text-[#626053] hover:bg-[#F5EFE6] cursor-pointer">Cancel</button>
              <button type="submit" disabled={b.isSubmitting} className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50">
                <span>{b.isSubmitting ? 'Scheduling...' : 'Schedule & Confirm Trip'}</span><ArrowRight size={14} />
              </button>
            </div>
          </form>
        ) : (
          <ConciergeSuccessView
            confirmedBooking={b.confirmedBooking}
            onClose={onClose}
            onTrackProgress={() => {
              onClose();
              b.navigate(b.confirmedBooking.tripId ? `/trips/${b.confirmedBooking.tripId}/progress` : '/trips');
            }}
          />
        )}
      </div>
    </div>
  );
}
