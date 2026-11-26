import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, Sparkles } from 'lucide-react';
import { formatExperienceDuration } from '../utils/experienceDuration';
import { MapControls, createMapPinIcon, getCoordsForLocation } from './map/mapPreviewUtils';

/**
 * Interactive Egypt topography map preview plotting curated experiences with custom pins.
 */
export default function MapPreview({ experiences = [] }) {
  const [selectedPinId, setSelectedPinId] = useState(null);
  const egyptCenter = [27.2, 31.0];
  const initialZoom = 6;

  const pins = useMemo(() => {
    const records = Array.isArray(experiences) ? experiences : [];
    return records
      .map((exp, idx) => {
        if (!exp || typeof exp !== 'object') return null;
        const hasCoordinates =
          Number.isFinite(Number(exp.coordinates?.lat)) && Number.isFinite(Number(exp.coordinates?.lng));
        const fallbackCoords = hasCoordinates
          ? null
          : getCoordsForLocation(`${exp.city || ''} ${exp.governorate || ''} ${exp.location || ''}`);
        if (!hasCoordinates && !fallbackCoords) return null;
        const labelFallback =
          exp.city || exp.governorate || String(exp.name || '').trim().split(/\s+/).slice(0, 2).join(' ');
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
          image: exp.images?.[0] || '/hero-pyramids.jpg',
        };
      })
      .filter(Boolean);
  }, [experiences]);

  const icons = useMemo(() => {
    const map = {};
    pins.forEach((pin) => {
      if (pin) map[pin.id] = createMapPinIcon(pin, selectedPinId === pin.id);
    });
    return map;
  }, [pins, selectedPinId]);

  return (
    <section className="w-full flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[#446271] text-[12px] font-bold tracking-[1.2px] uppercase">GEOGRAPHIC TOPOGRAPHY</span>
          <h2 className="text-[#1d1c15] text-[26px] md:text-[30px] font-semibold tracking-tight mt-1 font-serif">
            Interactive Map Preview
          </h2>
        </div>

        <div className="flex items-center gap-4 text-[12px] font-semibold text-[#6e797c]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#147d92]" /><span>Coast & Marine</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#936c17]" /><span>Heritage & Oasis</span>
          </div>
        </div>
      </div>

      <div className="relative w-full h-[400px] md:h-[460px] rounded-3xl overflow-hidden bg-[#f3ede2] shadow-xs border border-[#ede8dd]">
        <MapContainer center={egyptCenter} zoom={initialZoom} minZoom={5} maxZoom={12} scrollWheelZoom={false} zoomControl={false} attributionControl={true} className="w-full h-full z-0">
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={20} className="echo-map-tiles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' />
          <MapControls center={egyptCenter} zoom={initialZoom} />

          {pins.map((pin) => (
            <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={icons[pin.id]} eventHandlers={{ click: () => setSelectedPinId(pin.id) }}>
              <Popup className="echo-custom-popup" closeButton={true}>
                <div className="w-[260px] overflow-hidden rounded-2xl bg-[#fff9ee]">
                  <div className="relative h-[120px] w-full overflow-hidden bg-[#f3ede2]">
                    <img src={pin.image} alt={pin.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#fff9ee]/90 backdrop-blur-[4px] text-[#147d92] shadow-sm">{pin.type}</div>
                  </div>
                  <div className="p-3.5 flex flex-col gap-2">
                    <div>
                      <h4 className="text-[14px] font-bold text-[#1d1c15] leading-snug line-clamp-1 font-serif">{pin.title}</h4>
                      <div className="flex items-center justify-between text-[11px] text-[#6e797c] mt-1">
                        <span>{pin.name}</span><span>•</span><span>{pin.duration}</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[#ede8dd] flex items-center justify-between mt-1">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#6e797c] block leading-none">Starting at</span>
                        <span className="text-[14px] font-bold text-[#1d1c15]">
                          {pin.price.toLocaleString()} <span className="text-[11px] font-semibold text-[#6e797c]">EGP</span>
                        </span>
                      </div>
                      <Link to={`/experiences/${pin.experienceId}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#147d92] hover:bg-[#006375] text-white text-[11px] font-bold transition-colors shadow-sm">
                        <span>View</span><ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="absolute bottom-4 left-4 backdrop-blur-[8px] bg-white/95 border border-[#ede8dd] rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-3 z-[400] max-w-[calc(100%-120px)] pointer-events-auto">
          <div className="w-7 h-7 rounded-full bg-[#147d92]/10 flex items-center justify-center text-[#147d92] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[#1d1c15] text-[13px] font-bold leading-tight">{pins.length} Curated Experiences on Map</p>
            <p className="text-[#6e797c] text-[11px] font-medium leading-tight mt-0.5">
              {pins.length > 0 ? 'Click any pin or drag around Egypt to explore verified voyages' : 'No experiences currently plotted for this selection.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
