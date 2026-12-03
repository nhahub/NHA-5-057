export function formatExperienceDuration(experience, { short = false, fallback = 'Duration not set' } = {}) {
  if (!experience) return fallback;
  const days = Number(experience.durationDays ?? (experience.durationUnit === 'days' ? experience.duration : NaN));
  if (Number.isFinite(days) && days > 0) return `${days} ${days === 1 ? 'day' : 'days'}`;

  // Historical records have no durationUnit and were entered in hours.
  const hours = Number(experience.duration);
  if (Number.isFinite(hours) && hours > 0) return short ? `${hours}h` : `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  return fallback;
}

export function getExperienceDurationDays(experience) {
  const days = Number(experience?.durationDays ?? (experience?.durationUnit === 'days' ? experience.duration : NaN));
  return Number.isFinite(days) && days > 0 ? days : null;
}

export function getTripDaysFromPreference(duration, fallback = 2) {
  if (duration === 'Flexible') return null;
  const days = Number.parseInt(String(duration || ''), 10);
  return Number.isInteger(days) && days > 0 ? days : fallback;
}
