import L from 'leaflet';

/**
 * Escapes HTML special characters before injecting text into Leaflet divIcons.
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Creates a numbered circular Leaflet pin icon for an itinerary milestone.
 */
export function createMilestonePinIcon(numberStr) {
  try {
    const safeNum = escapeHtml(String(numberStr));
    const leafletLib = typeof L !== 'undefined' ? L : (window && window.L ? window.L : null);
    if (leafletLib && typeof leafletLib.divIcon === 'function') {
      return leafletLib.divIcon({
        className: 'custom-milestone-pin',
        html: `
          <div style="
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #147d92;
            color: #ffffff;
            font-family: Manrope, sans-serif;
            font-size: 12px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid #ffffff;
            box-shadow: 0 4px 12px rgba(20, 125, 146, 0.45);
            cursor: pointer;
          ">
            ${safeNum}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });
    }
  } catch (err) {
    console.warn('Map milestone icon creation warning:', err);
  }
  return undefined;
}

/**
 * Resolves a safe HTTPS Google Maps URL from a place's explicit link, coordinates, or fallback query.
 */
export function getGoogleMapsUrl(place, fallbackLocation = '') {
  if (place?.mapUrl && typeof place.mapUrl === 'string' && place.mapUrl.trim()) {
    try {
      const url = new URL(place.mapUrl.trim());
      const isGoogleMapsHost =
        url.hostname === 'google.com' ||
        url.hostname.endsWith('.google.com') ||
        url.hostname === 'maps.app.goo.gl';
      if (url.protocol === 'https:' && isGoogleMapsHost) return url.href;
    } catch {
      // Fall back to a Google Maps search built from coordinates or name.
    }
  }
  const hasCoords = Number.isFinite(Number(place?.lat)) && Number.isFinite(Number(place?.lng));
  const query = hasCoords
    ? `${Number(place.lat)},${Number(place.lng)}`
    : [place?.name, place?.address, fallbackLocation].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
