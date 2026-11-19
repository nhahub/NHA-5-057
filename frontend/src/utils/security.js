/**
 * 🛡️ ECHO Egypt - Frontend Security & Defensive Utilities
 * Protects against XSS, malicious URLs, invalid dates, and malformed API data.
 */

export const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80';

/**
 * Validates and sanitizes URLs to prevent XSS (e.g. javascript: schemes).
 * Only allows http:, https:, relative paths, and safe image blobs/data URIs.
 */
export function sanitizeUrl(url, fallback = DEFAULT_FALLBACK_IMAGE) {
  if (!url || typeof url !== 'string') return fallback;

  const trimmed = url.trim();
  if (!trimmed) return fallback;

  // Relative URLs
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  // Safe image data URIs (only images, never text/html or scripts)
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }

  // Safe blob URLs (used by URL.createObjectURL for client file previews)
  if (trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // HTTP and HTTPS URLs
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // Malformed URL
  }

  return fallback;
}

/**
 * HTML Escape helper for any content rendered in innerHTML (such as Leaflet custom HTML markers).
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') {
    if (str === null || str === undefined) return '';
    str = String(str);
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/`/g, '&#x60;');
}

/**
 * Safely parses and formats a date string, avoiding "Invalid Date" or NaN.
 */
export function formatSafeDate(dateInput, options = { month: 'short', day: 'numeric', year: 'numeric' }, fallback = '') {
  if (!dateInput) return fallback;
  const parsed = new Date(dateInput);
  if (isNaN(parsed.getTime())) return fallback;
  try {
    return parsed.toLocaleDateString('en-US', options);
  } catch {
    return fallback;
  }
}

/**
 * Safely sanitizes user-provided or API rating numbers (1 to 5).
 */
export function sanitizeRating(rating, defaultRating = 5) {
  const num = Number(rating);
  if (isNaN(num) || num < 1 || num > 5) {
    return defaultRating;
  }
  return num;
}

/**
 * Filters and sanitizes an array of image URLs.
 */
export function sanitizeImagesArray(images, fallback = DEFAULT_FALLBACK_IMAGE) {
  if (typeof images === 'string') {
    const single = sanitizeUrl(images, fallback);
    return [single];
  }
  if (!Array.isArray(images) || images.length === 0) {
    return [fallback];
  }
  const cleanList = images
    .filter((img) => img && typeof img === 'string')
    .map((img) => sanitizeUrl(img, fallback))
    .filter(Boolean);

  return cleanList.length > 0 ? cleanList : [fallback];
}

/**
 * Safe text getter that prevents displaying null, undefined, or [object Object].
 */
export function safeText(value, fallback = '') {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return fallback;
  const str = String(value).trim();
  return str || fallback;
}
