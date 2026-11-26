/**
 * Pure dashboard calculation, range validation, and time-series aggregation helpers.
 * Zero database/Mongoose dependencies.
 */

const ALLOWED_RANGES = [7, 30, 90];
const DEFAULT_RANGE = 30;

/**
 * Validates range query parameter, defaulting to 30 days if absent or invalid.
 */
function validateRange(rangeQuery) {
  const parsed = Number.parseInt(rangeQuery, 10);
  if (ALLOWED_RANGES.includes(parsed)) {
    return parsed;
  }
  return DEFAULT_RANGE;
}

/**
 * Computes exact time boundaries for current and previous comparison periods.
 */
function getRangeBoundaries(days = DEFAULT_RANGE, referenceDate = new Date()) {
  const validDays = validateRange(days);
  const now = new Date(referenceDate);

  const to = new Date(now);
  const from = new Date(now.getTime() - validDays * 24 * 60 * 60 * 1000);

  const prevTo = new Date(from);
  const prevFrom = new Date(from.getTime() - validDays * 24 * 60 * 60 * 1000);

  return {
    days: validDays,
    from,
    to,
    prevFrom,
    prevTo,
  };
}

/**
 * Formats a Date object or ISO string to YYYY-MM-DD key.
 */
function formatDateKey(date) {
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Fills zero-count gaps for each calendar day in the date range.
 *
 * @param {Date} from - Range start
 * @param {Date} to - Range end
 * @param {Object} aggregatedCounts - Map of 'YYYY-MM-DD' to category counts
 * @returns {Array<{ date: string, users: number, memories: number, trips: number, reports: number }>}
 */
function fillDailySeries(from, to, aggregatedCounts = {}) {
  const series = [];
  const start = new Date(from);
  const end = new Date(to);

  // Normalize to UTC midnight for consistent bucket iteration
  start.setUTCHours(0, 0, 0, 0);
  end.setUTCHours(0, 0, 0, 0);

  const cursor = new Date(start);
  while (cursor <= end) {
    const key = formatDateKey(cursor);
    const dayData = aggregatedCounts[key] || {};

    series.push({
      date: key,
      users: Number(dayData.users || 0),
      memories: Number(dayData.memories || 0),
      trips: Number(dayData.trips || 0),
      reports: Number(dayData.reports || 0),
    });

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return series;
}

module.exports = {
  ALLOWED_RANGES,
  DEFAULT_RANGE,
  validateRange,
  getRangeBoundaries,
  formatDateKey,
  fillDailySeries,
};
