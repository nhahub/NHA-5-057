import React, { useState, useEffect } from 'react';
import { formatExperienceDuration, getExperienceDurationDays, getTripDaysFromPreference } from '../utils/experienceDuration';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Sparkles, 
  CalendarRange, 
  Users, 
  MapPin, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Phone, 
  Mail, 
  User, 
  MessageSquare,
  AlertTriangle,
  Compass
} from 'lucide-react';
import { tripsStorage } from '../services/tripsStorage';
import { tripManager } from '../services/tripManager';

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

export default function ConciergeBookingModal({ 
  isOpen, 
  onClose, 
  experience,
  onBookingConfirmed 
}) {
  const navigate = useNavigate();

  const defaultPrice = Number(experience?.price) || 2850;
  
  // ── 1. Budget & Group & Travel Preferences (from Add to Trip) ──────
  const [budget, setBudget] = useState(() => defaultPrice.toLocaleString());
  const [travelers, setTravelers] = useState(2);
  const [travelType, setTravelType] = useState('Couple');
  const [duration, setDuration] = useState('2 days');

  // ── 2. Dates & Times (from Add to Trip) ───────────────────────────
  const [startDate, setStartDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const after = new Date();
    after.setDate(after.getDate() + 2);
    return after.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('20:00');

  // ── 3. Conflict error ─────────────────────────────────────────────
  const [conflictError, setConflictError] = useState(null);

  // ── 4. Contact & Concierge Details ────────────────────────────────
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // ── 5. Submission state ───────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const travelTypes = ['Solo', 'Couple', 'Friends', 'Family'];
  const experienceDays = getExperienceDurationDays(experience);
  const durations = Array.from({ length: Math.max(14, experienceDays || 0) }, (_, index) => `${index + 1} days`).concat('Flexible');

  // Pre-fill user info if authenticated
  useEffect(() => {
    if (isOpen) {
      setConfirmedBooking(null);
      setConflictError(null);
      try {
        const raw = localStorage.getItem('user');
        if (raw) {
          const u = JSON.parse(raw);
          if (u.name) setContactName(u.name);
          if (u.email) setContactEmail(u.email);
          if (u.phone) setContactPhone(u.phone);
        }
      } catch {}

      if (experience?.price) {
        setBudget(Number(experience.price).toLocaleString());
      }
      const initialDays = getExperienceDurationDays(experience);
      setDuration(`${initialDays || 2} days`);
    }
  }, [isOpen, experience]);

  // Auto-set end date when start date changes based on duration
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

  if (!isOpen || !experience) return null;

  const title = experience.name || experience.title || 'Egyptian Sanctuary';
  const location = experience.location || 'Egypt';
  const image = experience.images?.[0] || experience.image || experience.heroImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
  const expDuration = formatExperienceDuration(experience, { fallback: 'Curated Slow Day' });

  const budgetPerPersonNum = Number(String(budget).replace(/[^0-9]/g, '')) || defaultPrice;
  const totalPrice = budgetPerPersonNum * travelers;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setConflictError(null);

    // ── Date validation ───────────────────────────────────────────
    if (!startDate) {
      setConflictError('Please select an expedition start date.');
      return;
    }
    if (!endDate) {
      setConflictError('Please select an expedition return date.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setConflictError('Return date cannot be earlier than start date.');
      return;
    }

    // ── Conflict check ────────────────────────────────────────────
    const conflict = tripsStorage.findDateConflict(startDate, startTime, endDate, endTime);
    if (conflict) {
      setConflictError(
        `You already have "${conflict.title}" scheduled from ${fmtDate(conflict.startDate)} to ${fmtDate(conflict.endDate)}. Please pick different dates.`
      );
      return;
    }

    setIsSubmitting(true);

    const dateRangeLabel = startDate === endDate
      ? fmtDate(startDate)
      : `${fmtDate(startDate)} – ${fmtDate(endDate)}`;

    const bookingRef = `ECHO-EXP-${Math.floor(1000 + Math.random() * 9000)}`;

    // Build places list from experience milestones or itinerary
    const places = Array.isArray(experience.itinerary?.places) && experience.itinerary.places.length > 0
      ? experience.itinerary.places
      : Array.isArray(experience.milestones) && experience.milestones.length > 0
        ? experience.milestones.map((m, idx) => ({
            order: idx + 1,
            name: m.title || m.name,
            address: `${location} • Stop ${idx + 1}`,
            duration: '2.5 Hours',
            timeSlot: m.time || '10:00 AM',
            photos: [image],
          }))
        : [];

    const plannedTrip = tripsStorage.createOrGetInProgressTrip(
      {
        id: experience._id || experience.id,
        title,
        location,
        image,
        heroImage: image,
        price: budgetPerPersonNum,
        duration,
        itinerary: { places },
      },
      {
        budget: `${totalPrice.toLocaleString()} EGP`,
        people: `${travelers} ${travelers === 1 ? 'Voyager' : 'Voyagers'}`,
        travelType,
        duration,
        startDate,
        endDate,
        startTime,
        endTime,
        dateRange: dateRangeLabel,
        contactName: contactName.trim() || 'Valued Voyager',
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        notes: specialRequests.trim(),
      }
    );

    // Also link via tripManager if logged in
    try {
      await tripManager.addExperienceToTrip(experience);
    } catch {}

    const confirmationDetails = {
      reference: bookingRef,
      tripId: plannedTrip?.trip?.id || plannedTrip?.id,
      title,
      location,
      dateRange: dateRangeLabel,
      startDate,
      endDate,
      travelers,
      travelType,
      totalPrice,
      contactName: contactName.trim() || 'Valued Voyager',
      contactPhone: contactPhone.trim(),
    };

    setTimeout(() => {
      setIsSubmitting(false);
      setConfirmedBooking(confirmationDetails);
      if (onBookingConfirmed) {
        onBookingConfirmed(confirmationDetails);
      }
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Blur Backdrop */}
      <div 
        className="fixed inset-0 bg-[#1D1C15]/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <X size={16} />
        </button>

        {!confirmedBooking ? (
          /* FORM VIEW WITH ALL ADD-TO-TRIP OPTIONS */
          <form onSubmit={handleConfirm} className="space-y-5">
            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#936C17] uppercase tracking-wider mb-1">
                <Sparkles size={13} />
                <span>Concierge Reservation</span>
              </div>
              <h2 className="text-2xl font-serif font-bold text-[#1D1C15] pr-8 leading-snug">
                I Want This Experience
              </h2>
              <p className="text-xs text-[#626053] mt-1">
                Reserve your place for slow-travel immersion, curated by Echo Egypt.
              </p>
            </div>

            {/* Experience Mini Card Preview */}
            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E7E2D7] p-3.5 flex items-center gap-3.5">
              <img 
                src={image} 
                alt={title} 
                className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E7E2D7]" 
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-[#1D1C15] truncate font-serif">{title}</h4>
                <div className="flex items-center gap-1.5 text-xs text-[#006375] font-semibold mt-0.5">
                  <MapPin size={12} />
                  <span className="truncate">{location}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#888577] mt-1">
                  <span>{expDuration}</span>
                  <span>•</span>
                  <span className="font-bold text-[#936C17]">{budgetPerPersonNum.toLocaleString()} EGP / person</span>
                </div>
              </div>
            </div>

            {/* Conflict Alert Banner */}
            {conflictError && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 text-xs text-red-800">
                <AlertTriangle size={15} className="text-red-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{conflictError}</p>
              </div>
            )}

            {/* SECTION 1: TRIP DATES & TIMES (from Add to Trip) */}
            <div className="bg-[#F5EFE6]/50 border border-[#E7E2D7] rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1D1C15]">
                <CalendarRange size={14} className="text-[#006375]" />
                <span>Expedition Dates &amp; Daily Schedule</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    min={today()}
                    value={startDate}
                    onChange={(e) => { setStartDate(e.target.value); setConflictError(null); }}
                    className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1">Return / End Date</label>
                  <input
                    type="date"
                    required
                    min={startDate || today()}
                    value={endDate}
                    onChange={(e) => { setEndDate(e.target.value); setConflictError(null); }}
                    className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1 flex items-center gap-1">
                    <Clock size={11} /> Depart Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#626053] mb-1 flex items-center gap-1">
                    <Clock size={11} /> Return Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375] cursor-pointer"
                  />
                </div>
              </div>

              {/* Date preview pill */}
              {startDate && endDate && (
                <div className="text-[11px] text-[#006375] font-semibold bg-[#E8F4F6] rounded-lg px-3 py-1.5 text-center">
                  📅 {fmtDate(startDate)}{startDate !== endDate ? ` – ${fmtDate(endDate)}` : ''} · {startTime} → {endTime}
                </div>
              )}
            </div>

            {/* SECTION 2: BUDGET & TRAVELERS COUNT (from Add to Trip) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Budget per person */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15]">
                  Budget per Person (EGP)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2,850"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]"
                />
              </div>

              {/* Travelers Counter */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                  <Users size={13} className="text-[#006375]" />
                  <span>Number of Voyagers</span>
                </label>
                <div className="flex items-center justify-between bg-white border border-[#E7E2D7] rounded-xl px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setTravelers((prev) => Math.max(1, prev - 1))}
                    className="w-7 h-7 rounded-lg bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center font-bold text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold text-[#1D1C15]">
                    {travelers} {travelers === 1 ? 'Voyager' : 'Voyagers'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTravelers((prev) => Math.min(10, prev + 1))}
                    className="w-7 h-7 rounded-lg bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center font-bold text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 3: TRAVEL TYPE & DURATION PILLS (from Add to Trip) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Travel Type */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#1D1C15]">Travel Type</span>
                <div className="flex flex-wrap gap-1.5">
                  {travelTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTravelType(type)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        travelType === type
                          ? 'bg-[#006375] text-white shadow-2xs font-semibold'
                          : 'bg-white border border-[#E7E2D7] text-[#1D1C15] hover:border-[#006375]/50 hover:bg-[#F5EFE6]/50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#1D1C15]">Duration</span>
                <select value={duration} onChange={(event) => setDuration(event.target.value)} className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3 py-2.5 text-xs text-[#1D1C15] focus:border-[#006375] focus:outline-none">
                  {durations.map((dur) => {
                    if (dur === 'Flexible') return <option key={dur} value={dur}>{dur}</option>;
                    const count = Number.parseInt(dur, 10);
                    return <option key={dur} value={dur}>{count} {count === 1 ? 'day' : 'days'}</option>;
                  })}
                </select>
              </div>
            </div>

            {/* SECTION 4: CONTACT INFORMATION (for Concierge) */}
            <div className="space-y-3 pt-1 border-t border-[#E7E2D7]">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                  <User size={13} className="text-[#006375]" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Layla Hassan"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                    <Phone size={13} className="text-[#006375]" />
                    <span>WhatsApp / Phone</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+20 100 123 4567"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                    <Mail size={13} className="text-[#006375]" />
                    <span>Email Address</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="voyager@echoegypt.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]"
                  />
                </div>
              </div>

              {/* Special Requests */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#1D1C15] flex items-center gap-1.5">
                  <MessageSquare size={13} className="text-[#006375]" />
                  <span>Special Requests / Notes (Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bedouin dinner under the stars, photography spot guidance..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] focus:outline-none focus:border-[#006375]"
                />
              </div>
            </div>

            {/* Estimated Total Calculation */}
            <div className="p-3.5 bg-[#FFF9EE] border border-[#EFE8DA] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#888577] block">Estimated Total Investment</span>
                <span className="text-xs font-semibold text-[#446271]">
                  {travelers} {travelers === 1 ? 'Voyager' : 'Voyagers'} × {budgetPerPersonNum.toLocaleString()} EGP
                </span>
              </div>
              <div className="text-right">
                <span className="text-xl font-serif font-bold text-[#006375]">
                  {totalPrice.toLocaleString()} EGP
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E7E2D7]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#E7E2D7] text-xs font-semibold text-[#626053] hover:bg-[#F5EFE6] cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Scheduling...' : 'Schedule & Confirm Trip'}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </form>
        ) : (
          /* SUCCESS CONFIRMATION VIEW */
          <div className="text-center py-4 space-y-5 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-emerald-800 tracking-wider uppercase bg-emerald-100/60 px-3 py-1 rounded-full border border-emerald-200">
                Reservation Confirmed · {confirmedBooking.reference}
              </span>
              <h3 className="text-2xl font-serif font-bold text-[#1D1C15] pt-2">
                Your Sanctuary is Reserved!
              </h3>
              <p className="text-xs text-[#446271] max-w-sm mx-auto leading-relaxed">
                Dear {confirmedBooking.contactName}, your personalized voyage for <strong>"{confirmedBooking.title}"</strong> has been logged in your Trips logbook.
              </p>
            </div>

            {/* Reservation Receipt Card */}
            <div className="bg-[#FAF8F5] border border-[#E7E2D7] rounded-2xl p-4 text-xs space-y-2 text-left">
              <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
                <span className="text-[#888577]">Destination</span>
                <span className="font-semibold text-[#1D1C15]">{confirmedBooking.location}</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
                <span className="text-[#888577]">Expedition Dates</span>
                <span className="font-semibold text-[#1D1C15]">{confirmedBooking.dateRange}</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2">
                <span className="text-[#888577]">Voyagers &amp; Group</span>
                <span className="font-semibold text-[#1D1C15]">{confirmedBooking.travelers} Persons ({confirmedBooking.travelType})</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#888577]">Total Budget Target</span>
                <span className="font-bold text-[#006375] font-serif text-sm">{confirmedBooking.totalPrice.toLocaleString()} EGP</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (confirmedBooking.tripId) {
                    navigate(`/trips/${confirmedBooking.tripId}/progress`);
                  } else {
                    navigate('/trips');
                  }
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Compass size={14} />
                <span>Track Expedition Progress</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 bg-white border border-[#E7E2D7] hover:bg-[#F5EFE6] text-[#1D1C15] text-xs font-semibold rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
