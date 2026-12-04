import L from 'leaflet';
import { Minus, Navigation, Plus } from 'lucide-react';
import { useMap } from 'react-leaflet';

const CITY_COORDINATES = {
  cairo: { lat: 30.0444, lng: 31.2357 },
  giza: { lat: 29.9792, lng: 31.1342 },
  luxor: { lat: 25.6872, lng: 32.6396 },
  aswan: { lat: 24.0889, lng: 32.8998 },
  alexandria: { lat: 31.2001, lng: 29.9187 },
  siwa: { lat: 29.2032, lng: 25.5195 },
  dahab: { lat: 28.5097, lng: 34.5135 },
  'sharm el sheikh': { lat: 27.9158, lng: 34.3299 },
  'marsa alam': { lat: 25.0676, lng: 34.8790 },
  fayoum: { lat: 29.3084, lng: 30.8428 },
};

export function getCoordsForLocation(loc = '') {
  const clean = loc.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (clean.includes(city)) return coords;
  }
  return null;
}

export function MapControls({ center, zoom }) {
  const map = useMap();

  return (
    <div className="absolute bottom-14 right-4 flex flex-col gap-2 z-[400]">
      <button type="button" onClick={() => map.zoomIn()} title="Zoom In" className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#1d1c15] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer">
        <Plus className="w-4 h-4" />
      </button>
      <button type="button" onClick={() => map.zoomOut()} title="Zoom Out" className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#1d1c15] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer">
        <Minus className="w-4 h-4" />
      </button>
      <button type="button" onClick={() => map.flyTo(center, zoom, { duration: 1.2 })} title="Reset Egypt View" className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#006375] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer">
        <Navigation className="w-4 h-4" />
      </button>
    </div>
  );
}

const escapeHtml = (str) =>
  typeof str !== 'string'
    ? ''
    : str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');

export function createMapPinIcon(pin, isSelected) {
  try {
    const leafletLib = typeof L !== 'undefined' ? L : window?.L || null;
    if (!leafletLib || typeof leafletLib.divIcon !== 'function') return undefined;

    const isCoast = pin.type === 'Beach' || pin.type === 'Relaxation';
    const dotBg = isCoast ? '#006375' : '#765400';
    const ringColor = isCoast ? 'rgba(20, 125, 146, 0.25)' : 'rgba(147, 108, 23, 0.25)';
    const borderColor = isSelected ? dotBg : '#ede8dd';
    const activeShadow = isSelected
      ? `box-shadow: 0 8px 20px -2px ${ringColor}, 0 2px 6px rgba(0,0,0,0.1); transform: scale(1.05);`
      : 'box-shadow: 0 4px 12px -2px rgba(29, 28, 21, 0.12);';

    return leafletLib.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 12px;background:rgba(255,249,238,0.98);border:1.5px solid ${borderColor};border-radius:9999px;backdrop-filter:blur(8px);white-space:nowrap;cursor:pointer;transition:all 0.2s ease-in-out;${activeShadow}">
          <span style="width:9px;height:9px;border-radius:50%;background-color:${dotBg};box-shadow:0 0 0 3px ${ringColor};flex-shrink:0;"></span>
          <div style="display:flex;flex-direction:column;text-align:left;line-height:1.15;">
            <span style="font-family:'Manrope',sans-serif;font-size:12px;font-weight:700;color:#1d1c15;">${escapeHtml(pin.name)}</span>
            <span style="font-family:'Manrope',sans-serif;font-size:10px;font-weight:600;color:#5E6B6E;">${escapeHtml(pin.location)}</span>
          </div>
        </div>
      `,
      iconSize: [120, 36],
      iconAnchor: [60, 18],
      popupAnchor: [0, -20],
    });
  } catch (err) {
    console.warn('Map pin icon warning:', err);
    return undefined;
  }
}
