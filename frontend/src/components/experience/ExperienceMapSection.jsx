import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin, Map as MapIcon, Image as ImageIcon } from 'lucide-react';
import ExpandableText from './ExpandableText';
import { createMilestonePinIcon } from '../../utils/experienceDetailsHelpers';

/**
 * Error boundary so Leaflet tile/context errors gracefully fall back to a scenic hero card.
 */
class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn('Map rendering caught error, using scenic fallback:', err?.message);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Section 06: Interactive Leaflet map of experience coordinates & numbered itinerary milestones.
 */
export default function ExperienceMapSection({
  location,
  title,
  heroImage,
  coordsLat,
  coordsLng,
  hasMapCoordinates,
  experienceMapUrl,
  milestones,
  activeStopsCount,
  milestoneViewMode,
  setMilestoneViewMode,
}) {
  const scenicFallback = (
    <div className="relative w-full h-full min-h-[360px]">
      <img src={heroImage} alt={title} className="w-full h-full object-cover opacity-85" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-[6px] px-3.5 py-2 rounded-[10px] text-[12px] font-bold text-[#1d1c15] shadow-sm flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-[#936c17] shrink-0" />
        <span>
          Coordinates: {Number(coordsLat).toFixed(4)}° N, {Number(coordsLng).toFixed(4)}° E • {location} Hub
        </span>
      </div>
    </div>
  );

  return (
    <section className="flex flex-col gap-6">
      <div>
        <span className="text-[#446271] text-[12px] font-bold tracking-widest uppercase">
          GEOGRAPHY &amp; TERRITORY
        </span>
        <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
          {location} Route &amp; Curated Milestones
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Preview Canvas */}
        <div className="lg:col-span-8 bg-[#f3ede2] rounded-[20px] overflow-hidden border border-[#ede8dd] relative min-h-[360px] flex flex-col">
          <div className="absolute top-4 right-4 z-[400] flex items-center gap-1 bg-[#fff9ee]/95 backdrop-blur-[6px] border border-[#ede8dd] rounded-[10px] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setMilestoneViewMode('map')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11px] font-bold transition-colors cursor-pointer ${
                milestoneViewMode === 'map' ? 'bg-[#147d92] text-white shadow-sm' : 'text-[#6e797c] hover:text-[#1d1c15]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Interactive Map</span>
            </button>
            <button
              type="button"
              onClick={() => setMilestoneViewMode('photo')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11px] font-bold transition-colors cursor-pointer ${
                milestoneViewMode === 'photo' ? 'bg-[#147d92] text-white shadow-sm' : 'text-[#6e797c] hover:text-[#1d1c15]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Scenic Photo</span>
            </button>
          </div>

          {milestoneViewMode === 'map' ? (
            <div className="w-full h-full min-h-[360px] relative">
              <MapErrorBoundary fallback={scenicFallback}>
                <MapContainer
                  center={[coordsLat, coordsLng]}
                  zoom={12}
                  scrollWheelZoom={false}
                  zoomControl={false}
                  attributionControl={true}
                  className="w-full h-full min-h-[360px] z-0"
                >
                  <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maxZoom={20}
                    className="echo-map-tiles"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
                  />
                  {milestones
                    .filter((ms) => Number.isFinite(ms.lat) && Number.isFinite(ms.lng))
                    .map((ms) => {
                      const icon = createMilestonePinIcon(ms.number);
                      return (
                        <Marker key={ms.id} position={[ms.lat, ms.lng]} {...(icon ? { icon } : {})}>
                          <Popup className="echo-custom-popup">
                            <div className="p-3 w-[220px]">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#147d92] bg-[#c4e4f6]/40 px-2 py-0.5 rounded-full">
                                Stop {ms.number}
                              </span>
                              <h4 className="[overflow-wrap:anywhere] text-[13px] font-bold text-[#1d1c15] mt-1.5">
                                {ms.title}
                              </h4>
                              {ms.desc && (
                                <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-[11px] leading-snug text-[#6e797c]">
                                  {ms.desc}
                                </p>
                              )}
                              {ms.mapUrl && (
                                <a
                                  href={ms.mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 inline-block text-[11px] font-semibold text-[#147d92] hover:underline"
                                >
                                  Open in Google Maps
                                </a>
                              )}
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                </MapContainer>
              </MapErrorBoundary>
              <a
                href={experienceMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 z-[400] rounded-[10px] border border-[#ede8dd] bg-[#fff9ee]/95 px-3.5 py-2 text-xs font-bold text-[#147d92] shadow-sm hover:bg-[#147d92] hover:text-white"
              >
                Open experience in Google Maps
              </a>
              <div className="absolute bottom-4 left-4 bg-[#fff9ee]/95 backdrop-blur-[6px] px-3.5 py-2 rounded-[10px] text-[12px] font-bold text-[#1d1c15] shadow-sm z-[400] border border-[#ede8dd] flex items-center gap-1.5 pointer-events-none">
                <MapPin className="w-3.5 h-3.5 text-[#936c17] shrink-0" />
                <span>
                  {hasMapCoordinates
                    ? `${location} · ${activeStopsCount} itinerary stops`
                    : 'Experience coordinates have not been added'}
                </span>
              </div>
            </div>
          ) : (
            scenicFallback
          )}
        </div>

        {/* Milestones Checklist */}
        <div className="lg:col-span-4 bg-[#f9f3e8] rounded-[20px] p-6 border border-[#ede8dd] flex flex-col justify-between gap-4">
          <div>
            <h3 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[18px] font-bold">{location} Milestones</h3>
            <p className="text-[#6e797c] text-[12px] mt-0.5">Stops along this experience route:</p>

            <div className="flex flex-col gap-3.5 mt-4">
              {milestones.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#d8d1c4] p-4 text-xs text-[#6e797c]">
                  No itinerary stops have been added to this experience.
                </p>
              ) : (
                milestones.map((ms) => (
                  <div key={ms.id} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#147d92] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {ms.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h5 className="[overflow-wrap:anywhere] font-bold text-[14px] text-[#1d1c15]">{ms.title}</h5>
                      {ms.address && <p className="[overflow-wrap:anywhere] text-[#765400] text-[11px] font-semibold">{ms.address}</p>}
                      {ms.desc && <ExpandableText text={ms.desc} lines={2} className="text-[#6e797c] text-[12px] leading-snug mt-0.5" />}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#ede8dd] text-[#147d92] text-[12px] font-semibold flex items-center justify-between">
            <span>{hasMapCoordinates ? 'Map uses saved experience or stop coordinates.' : 'Map coordinates have not been added yet.'}</span>
            <span aria-hidden="true">⌖</span>
          </div>
        </div>
      </div>
    </section>
  );
}
