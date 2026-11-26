/**
 * Shared Egypt Geographic Bounding Box and Validation.
 * Standard Egypt boundaries [22.0°-31.7° N, 24.7°-36.9° E].
 */

const EGYPT_BOUNDS = Object.freeze({
  latMin: 22.0,
  latMax: 31.7,
  lngMin: 24.7,
  lngMax: 36.9,
});

/**
 * Validates if numeric latitude and longitude fall within Egypt bounding box.
 * Returns false for non-numeric, NaN, or out-of-bounds coordinates.
 */
function isWithinEgypt(lat, lng) {
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    Number.isNaN(lat) ||
    Number.isNaN(lng)
  ) {
    return false;
  }
  return (
    lat >= EGYPT_BOUNDS.latMin &&
    lat <= EGYPT_BOUNDS.latMax &&
    lng >= EGYPT_BOUNDS.lngMin &&
    lng <= EGYPT_BOUNDS.lngMax
  );
}

module.exports = {
  EGYPT_BOUNDS,
  isWithinEgypt,
};
