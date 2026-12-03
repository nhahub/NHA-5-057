import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  formatExperienceDuration,
  getExperienceDurationDays,
  getTripDaysFromPreference,
} from '../utils/experienceDuration';
import { tripsStorage } from '../services/tripsStorage';
import { tripManager } from '../services/tripManager';

export const TRAVEL_TYPES = ['Solo', 'Couple', 'Friends', 'Family'];

export function fmtShortDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function todayIso() {
  return new Date().toISOString().split('T')[0];
}

function offsetIsoDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split('T')[0];
}

// Manages concierge booking modal state, date conflict validation, and trip creation.
export function useConciergeBooking({ isOpen, onClose, experience, onBookingConfirmed }) {
  const navigate = useNavigate();
  const defaultPrice = Number(experience?.price) || 0;

  const [budget, setBudget] = useState(() => defaultPrice.toLocaleString());
  const [travelers, setTravelers] = useState(2);
  const [travelType, setTravelType] = useState('Couple');
  const [duration, setDuration] = useState('2 days');
  const [startDate, setStartDate] = useState(() => offsetIsoDate(1));
  const [endDate, setEndDate] = useState(() => offsetIsoDate(2));
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('20:00');
  const [conflictError, setConflictError] = useState(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const experienceDays = getExperienceDurationDays(experience);
  const durations = Array.from(
    { length: Math.max(14, experienceDays || 0) },
    (_, index) => `${index + 1} days`
  ).concat('Flexible');

  useEffect(() => {
    if (!isOpen) return;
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
    if (experience?.price) setBudget(Number(experience.price).toLocaleString());
    const initialDays = getExperienceDurationDays(experience);
    setDuration(`${initialDays || 2} days`);
  }, [isOpen, experience?._id, experience?.id]);

  useEffect(() => {
    if (startDate && duration !== 'Flexible') {
      const days = getTripDaysFromPreference(duration);
      if (!days) return;
      const start = new Date(startDate);
      start.setDate(start.getDate() + days - 1);
      setEndDate(start.toISOString().split('T')[0]);
    }
  }, [startDate, duration]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const title = experience?.name || experience?.title || 'Egyptian Sanctuary';
  const location = experience?.location || 'Egypt';
  const image =
    experience?.images?.[0] ||
    experience?.image ||
    experience?.heroImage ||
    '/hero-nile.jpg';
  const expDuration = formatExperienceDuration(experience, { fallback: 'Curated Slow Day' });
  const budgetPerPersonNum = Number(String(budget).replace(/[^0-9]/g, '')) || defaultPrice;
  const totalPrice = budgetPerPersonNum * travelers;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setConflictError(null);

    if (!startDate) return setConflictError('Please select an expedition start date.');
    if (!endDate) return setConflictError('Please select an expedition return date.');
    if (new Date(endDate) < new Date(startDate)) {
      return setConflictError('Return date cannot be earlier than start date.');
    }

    const conflict = tripsStorage.findDateConflict(startDate, startTime, endDate, endTime);
    if (conflict) {
      return setConflictError(
        `You already have "${conflict.title}" scheduled from ${fmtShortDate(conflict.startDate)} to ${fmtShortDate(conflict.endDate)}. Please pick different dates.`
      );
    }

    setIsSubmitting(true);
    const dateRangeLabel =
      startDate === endDate ? fmtShortDate(startDate) : `${fmtShortDate(startDate)} – ${fmtShortDate(endDate)}`;
    const bookingRef = `ECHO-EXP-${Math.floor(1000 + Math.random() * 9000)}`;

    const places =
      Array.isArray(experience.itinerary?.places) && experience.itinerary.places.length > 0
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

    const experiencePayload = {
      _id: experience._id || experience.id,
      id: experience._id || experience.id,
      title,
      name: title,
      location,
      image,
      heroImage: image,
      price: budgetPerPersonNum,
      duration,
      itinerary: { places },
    };

    const tripPreferences = {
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
    };

    let createdTripId;
    if (localStorage.getItem('token')) {
      const result = await tripManager.createTripFromExperience(experiencePayload, tripPreferences);
      if (!result.success) {
        setIsSubmitting(false);
        setConflictError(result.message || 'Could not save this trip. Please try again.');
        return;
      }
      createdTripId = String(result.trip._id || result.trip.id);
      tripsStorage.saveTrip({
        id: createdTripId,
        _id: createdTripId,
        title: result.trip.title || title,
        destination: result.trip.destination || location,
        coverImage: image,
        targetBudget: Number(result.trip.budget ?? totalPrice) || totalPrice,
        startDate,
        endDate,
        startTime,
        endTime,
        dateRange: dateRangeLabel,
        plannedPlaces: places.map((p, idx) => ({
          ...p,
          id: p.id || `place_${idx + 1}`,
          visited: false,
        })),
        status: 'planned',
      });
    } else {
      const plannedTrip = tripsStorage.createOrGetInProgressTrip(experiencePayload, tripPreferences);
      createdTripId = plannedTrip?.trip?.id || plannedTrip?.id;
    }

    const confirmationDetails = {
      reference: bookingRef,
      tripId: createdTripId,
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

    setIsSubmitting(false);
    setConfirmedBooking(confirmationDetails);
    if (onBookingConfirmed) onBookingConfirmed(confirmationDetails);
  };

  return {
    navigate,
    budget, setBudget,
    travelers, setTravelers,
    travelType, setTravelType,
    duration, setDuration, durations,
    startDate, setStartDate,
    endDate, setEndDate,
    startTime, setStartTime,
    endTime, setEndTime,
    conflictError, setConflictError,
    contactName, setContactName,
    contactEmail, setContactEmail,
    contactPhone, setContactPhone,
    specialRequests, setSpecialRequests,
    isSubmitting, confirmedBooking,
    title, location, image, expDuration,
    budgetPerPersonNum, totalPrice,
    handleConfirm,
  };
}
