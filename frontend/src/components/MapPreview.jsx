import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Plus, Minus, Navigation, Sparkles, ArrowRight } from 'lucide-react';
import { formatExperienceDuration } from '../utils/experienceDuration';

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

function getCoordsForLocation(loc = '') {
  const clean = loc.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (clean.includes(city)) return coords;
  }
  return null;
}

// Map control overlay component for custom Figma-style zoom/reset buttons
function MapControls({ center, zoom }) {
  const map = useMap();

  return (
    <div className="absolute bottom-14 right-4 flex flex-col gap-2 z-[400]">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        title="Zoom In"
        className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#1d1c15] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        title="Zoom Out"
        className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#1d1c15] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer"
      >
        <Minus className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => map.flyTo(center, zoom, { duration: 1.2 })}
        title="Reset Egypt View"
        className="w-9 h-9 rounded-xl bg-[#fff9ee]/95 hover:bg-white text-[#147d92] backdrop-blur-[6px] shadow-md flex items-center justify-center transition-colors border border-[#ede8dd] cursor-pointer"
      >
        <Navigation className="w-4 h-4" />
      </button>
    </div>
  );
}

// HTML Escape helper to prevent Cross-Site Scripting (XSS) via Leaflet innerHTML
const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Custom HTML Pin Generator matching ECHO design
function createPinIcon(pin, isSelected) {
  try {
    const leafletLib = typeof L !== 'undefined' ? L : (window && window.L ? window.L : null);
    if (!leafletLib || typeof leafletLib.divIcon !== 'function') return undefined;

    const isCoast = pin.type === 'Beach' || pin.type === 'Relaxation';
    const dotBg = isCoast ? '#147d92' : '#936c17';
    const ringColor = isCoast ? 'rgba(20, 125, 146, 0.25)' : 'rgba(147, 108, 23, 0.25)';
    const borderColor = isSelected ? (isCoast ? '#147d92' : '#936c17') : '#ede8dd';
    const activeShadow = isSelected
      ? `box-shadow: 0 8px 20px -2px ${ringColor}, 0 2px 6px rgba(0,0,0,0.1); transform: scale(1.05);`
      : 'box-shadow: 0 4px 12px -2px rgba(29, 28, 21, 0.12);';

    const safeName = escapeHtml(pin.name);
    const safeLocation = escapeHtml(pin.location);

    return leafletLib.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: rgba(255, 249, 238, 0.98);
          border: 1.5px solid ${borderColor};
          border-radius: 9999px;
          backdrop-filter: blur(8px);
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          ${activeShadow}
        ">
          <span style="
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background-color: ${dotBg};
            box-shadow: 0 0 0 3px ${ringColor};
            flex-shrink: 0;
          "></span>
          <div style="display: flex; flex-direction: column; text-align: left; line-height: 1.15;">
            <span style="font-family: 'Manrope', sans-serif; font-size: 12px; font-weight: 700; color: #1d1c15;">
              ${safeName}
            </span>
            <span style="font-family: 'Manrope', sans-serif; font-size: 10px; font-weight: 600; color: #6e797c;">
              ${safeLocation}
            </span>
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

export default function MapPreview({ experiences = [] }) {
  const [selectedPinId, setSelectedPinId] = useState(null);
  const egyptCenter = [27.2, 31.0];
  const initialZoom = 6;

  // Convert real MongoDB experiences into map pins
  const pins = useMemo(() => {
    const records = Array.isArray(experiences) ? experiences : [];
    return records.map((exp, idx) => {
      if (!exp || typeof exp !== 'object') return null;
      const hasCoordinates = Number.isFinite(Number(exp.coordinates?.lat))
        && Number.isFinite(Number(exp.coordinates?.lng));
      const fallbackCoords = hasCoordinates ? null : getCoordsForLocation(`${exp.city || ''} ${exp.governorate || ''} ${exp.location || ''}`);
      if (!hasCoordinates && !fallbackCoords) return null;
      const labelFallback = exp.city || exp.governorate || String(exp.name || '').trim().split(/\s+/).slice(0, 2).join(' ');
      const exactLabel = typeof exp.mapLabel === 'string' ? exp.mapLabel.trim() : '';
      return {
        id: exp._id || exp.id || `pin-${idx}`,
        experienceId: exp._id || exp.id,
        name: exp.mapLabelDisplay || exactLabel || labelFallback || 'Experience',
        title: exp.name || 'Sanctuary Experience',
        location: exp.location || 'Egypt',
        lat: hasCoordinates ? Number(exp.coordinates.lat) : fallbackCoords.lat,
        lng: hasCoordinates ? Number(exp.coordinates.lng) : fallbackCoords.lng,
        price: exp.price || 0,
        duration: formatExperienceDuration(exp),
        type: exp.category || 'Cultural',
        image: exp.images?.[0] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
      };
    }).filter(Boolean);
  }, [experiences]);

  // Memoize pin icons so they only regenerate when selection changes
  const icons = useMemo(() => {
    const map = {};
    pins.forEach((pin) => {
      if (!pin) return;
      map[pin.id] = createPinIcon(pin, selectedPinId === pin.id);
    });
    return map;
  }, [pins, selectedPinId]);

  return (
    <section className="w-full flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[#446271] text-[12px] font-bold tracking-[1.2px] uppercase">
            GEOGRAPHIC TOPOGRAPHY
          </span>
          <h2 className="text-[#1d1c15] text-[26px] md:text-[30px] font-semibold tracking-tight mt-1 font-serif">
            Interactive Map Preview
          </h2>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[12px] font-semibold text-[#6e797c]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#147d92]" />
            <span>Coast & Marine</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#936c17]" />
            <span>Heritage & Oasis</span>
          </div>
        </div>
      </div>

      {/* Map Display Canvas */}
      <div className="relative w-full h-[400px] md:h-[460px] rounded-3xl overflow-hidden bg-[#f3ede2] shadow-xs border border-[#ede8dd]">
        <MapContainer
          center={egyptCenter}
          zoom={initialZoom}
          minZoom={5}
          maxZoom={12}
          scrollWheelZoom={false}
          zoomControl={false}
          attributionControl={true}
          className="w-full h-full z-0"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={20}
            className="echo-map-tiles"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          />

          <MapControls center={egyptCenter} zoom={initialZoom} />

          {/* Interactive Markers generated from MongoDB */}
          {pins.map((pin) => (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={icons[pin.id]}
              eventHandlers={{
                click: () => setSelectedPinId(pin.id),
              }}
            >
              <Popup className="echo-custom-popup" closeButton={true}>
                <div className="w-[260px] overflow-hidden rounded-2xl bg-[#fff9ee]">
                  <div className="relative h-[120px] w-full overflow-hidden bg-[#f3ede2]">
                    <img
                      src={pin.image}
                      alt={pin.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#fff9ee]/90 backdrop-blur-[4px] text-[#147d92] shadow-sm">
                      {pin.type}
                    </div>
                  </div>

                  <div className="p-3.5 flex flex-col gap-2">
                    <div>
                      <h4 className="text-[14px] font-bold text-[#1d1c15] leading-snug line-clamp-1 font-serif">
                        {pin.title}
                      </h4>
                      <div className="flex items-center justify-between text-[11px] text-[#6e797c] mt-1">
                        <span>{pin.name}</span>
                        <span>•</span>
                        <span>{pin.duration}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#ede8dd] flex items-center justify-between mt-1">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#6e797c] block leading-none">
                          Starting at
                        </span>
                        <span className="text-[14px] font-bold text-[#1d1c15]">
                          {pin.price.toLocaleString()}{' '}
                          <span className="text-[11px] font-semibold text-[#6e797c]">EGP</span>
                        </span>
                      </div>
                      <Link
                        to={`/experiences/${pin.experienceId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#147d92] hover:bg-[#006375] text-white text-[11px] font-bold transition-colors shadow-sm"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Map Callout Bottom Bar */}
        <div className="absolute bottom-4 left-4 backdrop-blur-[8px] bg-white/95 border border-[#ede8dd] rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3 z-[400] max-w-[calc(100%-120px)] pointer-events-auto">
          <div className="w-7 h-7 rounded-full bg-[#147d92]/10 flex items-center justify-center text-[#147d92] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[#1d1c15] text-[13px] font-bold leading-tight">
              {pins.length} Curated Experiences on Map
            </p>
            <p className="text-[#6e797c] text-[11px] font-medium leading-tight mt-0.5">
              {pins.length > 0 ? 'Click any pin or drag around Egypt to explore verified voyages' : 'No experiences currently plotted for this selection.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
