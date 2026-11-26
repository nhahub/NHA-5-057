import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripsStorage } from '../services/tripsStorage';
import { tripManager } from '../services/tripManager';
import { getExperienceDurationDays, getTripDaysFromPreference } from '../utils/experienceDuration';

export const PREFERENCE_TRAVEL_TYPES = ['Solo', 'Couple', 'Friends', 'Family'];

export function fmtPrefDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function todayPrefIso() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Manages PreferencesModal state, date conflict checks, and trip plan generation.
 */
export function usePreferencesModal({ isOpen, onClose, experienceData = {}, onPlanCreated }) {
  const navigate = useNavigate();
  const [budget, setBudget] = useState('2,000');
  const [people, setPeople] = useState('2 people');
  const [travelType, setTravelType] = useState('Couple');
  const [duration, setDuration] = useState('2 days');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('20:00');
  const [conflictError, setConflictError] = useState(null);
  const [saving, setSaving] = useState(false);

  const experienceDays = getExperienceDurationDays(experienceData);
  const durations = Array.from(
    { length: Math.max(14, experienceDays || 0) },
    (_, index) => `${index + 1} days`
  ).concat('Flexible');

  useEffect(() => {
    if (!isOpen) return;
    setConflictError(null);
    setSaving(false);
    setStartDate('');
    setEndDate('');
    setStartTime('09:00');
    setEndTime('20:00');
    const initialDays = getExperienceDurationDays(experienceData);
    setDuration(`${initialDays || 2} days`);
  }, [isOpen, experienceData.durationDays, experienceData.durationUnit, experienceData.duration]);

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

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (saving) return;
    setConflictError(null);

    if (!startDate) return setConflictError('Please choose a start date for your trip.');
    if (!endDate) return setConflictError('Please choose an end date for your trip.');
    if (new Date(endDate) < new Date(startDate)) {
      return setConflictError('End date cannot be before start date.');
    }

    const dateRangeLabel =
      startDate === endDate ? fmtPrefDate(startDate) : `${fmtPrefDate(startDate)} – ${fmtPrefDate(endDate)}`;

    const preferences = { budget, people, travelType, duration, startDate, endDate, startTime, endTime, dateRange: dateRangeLabel };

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
        setConflictError(`You already have "${conflict.title}" scheduled from ${fmtPrefDate(conflict.startDate)} to ${fmtPrefDate(conflict.endDate)}. Choose different dates.`);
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

  return {
    budget, setBudget, people, setPeople, travelType, setTravelType,
    duration, setDuration, durations,
    startDate, setStartDate, endDate, setEndDate, startTime, setStartTime, endTime, setEndTime,
    conflictError, setConflictError, saving, handleGeneratePlan,
  };
}
