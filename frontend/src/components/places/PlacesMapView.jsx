import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { buildPlaceAiPrompt } from '../../utils/placeUtils';

function FitPlacesBounds({ places }) {
  const map = useMap();
  useEffect(() => {
    const valid = places.filter(
      (p) => Number.isFinite(Number(p.location?.lat)) && Number.isFinite(Number(p.location?.lng))
    );
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView([Number(valid[0].location.lat), Number(valid[0].location.lng)], 13);
      return;
    }
    const bounds = L.latLngBounds(valid.map((p) => [Number(p.location.lat), Number(p.location.lng)]));
    map.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 });
  }, [places, map]);
  return null;
}

function createPlaceMarkerIcon(rating) {
  const label = rating ? rating.toFixed(1) : '★';
  return L.divIcon({
    className: 'echo-place-marker',
    html: `<div style="background:#006375;color:#fff;border:2px solid #D6A84F;border-radius:9999px;padding:3px 8px;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(0,0,0,0.25);white-space:nowrap;">★ ${label}</div>`,
    iconSize: [48, 26],
    iconAnchor: [24, 13],
  });
}

export default function PlacesMapView({ places, section, onSelectPlace }) {
  return (
    <section className="rounded-3xl overflow-hidden border border-[#E7E2D7] bg-white shadow-sm h-[540px] relative">
      <MapContainer center={[27.2, 31.0]} zoom={6} scrollWheelZoom={true} className="w-full h-full z-0">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <FitPlacesBounds places={places} />
        {places.map((place) => (
          <Marker
            key={place.placeId}
            position={[Number(place.location.lat), Number(place.location.lng)]}
            icon={createPlaceMarkerIcon(place.rating)}
          >
            <Popup>
              <div className="w-[230px] space-y-2 p-1 font-sans">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#1D1C15] leading-snug">{place.name}</h4>
                  <span className="shrink-0 text-xs font-bold text-[#8A661C]">
                    ★ {place.rating ? place.rating.toFixed(1) : 'New'}
                  </span>
                </div>
                <p className="text-[11px] text-[#626053] leading-relaxed">{place.address}</p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectPlace(place)}
                    className="flex-1 text-center py-1.5 px-2 rounded-lg bg-[#006375] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    View Details
                  </button>
                  {place.googleMapsUri && (
                    <a
                      href={place.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-center py-1.5 px-2 rounded-lg bg-[#FAF5EA] border border-[#E7E2D7] text-[#1D1C15] text-[11px] font-semibold"
                    >
                      Maps
                    </a>
                  )}
                  <Link
                    to={`/ai-curator?prompt=${encodeURIComponent(buildPlaceAiPrompt(place, section))}`}
                    className="flex-1 text-center py-1.5 px-2 rounded-lg bg-[#1D1C15] text-[#FFDEA6] text-[11px] font-semibold"
                  >
                    Ask AI
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </section>
  );
}
