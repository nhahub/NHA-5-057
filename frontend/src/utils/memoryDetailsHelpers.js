import L from 'leaflet';
import { escapeHtml, safeText } from './security';

const CITY_COORDINATES = {
  cairo: { lat: 30.0444, lng: 31.2357 },
  giza: { lat: 29.9792, lng: 31.1342 },
  luxor: { lat: 25.6872, lng: 32.6396 },
  aswan: { lat: 24.0889, lng: 32.8998 },
  alexandria: { lat: 31.2001, lng: 29.9187 },
  siwa: { lat: 29.2032, lng: 25.5195 },
  dahab: { lat: 28.5097, lng: 34.5135 },
  'sharm el sheikh': { lat: 27.9158, lng: 34.3299 },
  'marsa alam': { lat: 25.0676, lng: 34.879 },
  fayoum: { lat: 29.3084, lng: 30.8428 },
  nuweiba: { lat: 29.0345, lng: 34.6593 },
};

/**
 * Resolves approximate Egyptian coordinates from a location string, defaulting to Giza.
 */
export function getCoordsForLocation(loc = '') {
  const clean = safeText(loc).toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (clean.includes(city)) return coords;
  }
  return { lat: 29.9792, lng: 31.1342 };
}

/**
 * Generates an XSS-safe Leaflet pill pin icon for a memory location.
 */
export function createPinIcon(name) {
  try {
    const safeName = escapeHtml(safeText(name, 'Sanctuary'));
    const leafletLib = typeof L !== 'undefined' ? L : (window && window.L ? window.L : null);
    if (leafletLib && typeof leafletLib.divIcon === 'function') {
      return leafletLib.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 12px;
            background: rgba(255, 249, 238, 0.98);
            border: 1.5px solid #006375;
            border-radius: 9999px;
            backdrop-filter: blur(8px);
            white-space: nowrap;
            box-shadow: 0 4px 14px rgba(0, 99, 117, 0.25);
          ">
            <span style="
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background-color: #006375;
              box-shadow: 0 0 0 3px rgba(0, 99, 117, 0.2);
              flex-shrink: 0;
            "></span>
            <span style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; color: #1d1c15;">
              ${safeName}
            </span>
          </div>
        `,
        iconSize: [120, 32],
        iconAnchor: [60, 16],
      });
    }
  } catch (err) {
    console.warn('Memory pin icon creation warning:', err);
  }
  return undefined;
}
