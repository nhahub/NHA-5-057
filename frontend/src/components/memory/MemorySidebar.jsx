import { Component } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin, Plus, Star } from 'lucide-react';
import { DEFAULT_FALLBACK_IMAGE, safeText, sanitizeRating, sanitizeUrl } from '../../utils/security';
import { createPinIcon } from '../../utils/memoryDetailsHelpers';

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn('Memory map fallback:', err?.message);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Right 4-column sidebar: Associated Experience card, Leaflet mini-map, and Share Memory CTA.
 */
export default function MemorySidebar({ associatedExperience, title, location, mapCoords }) {
  return (
    <aside className="lg:col-span-4 space-y-6">
      {associatedExperience && (
        <div className="bg-white rounded-3xl p-6 border border-[#EFE8DA] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#F3EDE2]">
            <span className="text-[11px] font-bold text-[#936C17] uppercase tracking-wider">Associated Sanctuary</span>
            <span className="text-[11px] font-semibold text-[#006375] bg-[#E5F3F6] px-2.5 py-0.5 rounded-full">Story Source</span>
          </div>

          <div className="relative h-44 rounded-2xl overflow-hidden bg-[#F3EDE2] border border-[#EFE8DA]">
            <img
              src={sanitizeUrl(associatedExperience.images?.[0] || associatedExperience.image, DEFAULT_FALLBACK_IMAGE)}
              alt={safeText(associatedExperience.name, 'Experience')}
              onError={(e) => {
                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
            {associatedExperience.location && (
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 bg-black/60 backdrop-blur-xs text-white rounded-md text-[11px] flex items-center gap-1 max-w-[80%]">
                <MapPin size={11} className="text-[#FFDEA6] shrink-0" />
                <span className="truncate">{associatedExperience.location}</span>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-base font-bold font-serif text-[#1D1C15] break-words">
              {safeText(associatedExperience.name, 'Sanctuary')}
            </h4>
            {associatedExperience.description && (
              <p className="text-xs text-[#446271] mt-1 line-clamp-2 leading-relaxed break-words">
                {associatedExperience.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-[#1D1C15] font-semibold">
            {associatedExperience.price && (
              <div>
                <span className="text-sm font-bold text-[#006375]">{Number(associatedExperience.price).toLocaleString()} EGP</span>
                <span className="text-[10px] text-[#446271] ml-1 font-normal">/ traveler</span>
              </div>
            )}
            <div className="flex items-center gap-1 text-[#936C17]">
              <Star size={13} className="fill-[#936C17]" />
              <span>{sanitizeRating(associatedExperience.rating, 4.9)} ★</span>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <Link
              to={`/experiences/${associatedExperience._id || associatedExperience.id}`}
              className="w-full py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>View Sanctuary Details</span>
            </Link>
            <Link
              to="/trips"
              className="w-full py-2.5 bg-[#F9F3E8] hover:bg-[#F3EDE2] text-[#1D1C15] text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus size={14} />
              <span>Plan Route in My Trip</span>
            </Link>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 border border-[#EFE8DA] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#F3EDE2]">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-[#006375]" />
            <span className="text-xs font-bold text-[#1D1C15] uppercase tracking-wider">Location Coordinates</span>
          </div>
          <span className="text-[11px] font-semibold text-[#936C17]">{location}</span>
        </div>

        <div className="h-48 rounded-2xl overflow-hidden border border-[#EFE8DA] relative z-0">
          <MapErrorBoundary
            fallback={
              <div className="w-full h-full bg-[#F3EDE2] flex items-center justify-center p-4 text-center">
                <div className="text-xs text-[#006375] font-semibold flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#936C17]" />
                  <span>{location} Sanctuary Territory</span>
                </div>
              </div>
            }
          >
            <MapContainer
              center={[Number(mapCoords.lat) || 30.0444, Number(mapCoords.lng) || 31.2357]}
              zoom={11}
              scrollWheelZoom={false}
              className="w-full h-full"
              attributionControl={true}
            >
              <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={20}
                className="echo-map-tiles"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
              />
              <Marker position={[Number(mapCoords.lat) || 30.0444, Number(mapCoords.lng) || 31.2357]} icon={createPinIcon(title)}>
                <Popup>
                  <div className="p-3 text-xs">
                    <strong className="block text-[#1D1C15] break-words">{title}</strong>
                    <span className="text-[#446271]">{location}</span>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </MapErrorBoundary>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#446271]">
          <span>
            Coordinates: {mapCoords.lat.toFixed(4)}° N, {mapCoords.lng.toFixed(4)}° E
          </span>
          <span className="text-[#006375] font-semibold">Egypt Discovery</span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#FFF9EE] to-[#F3EDE2] rounded-3xl p-6 border border-[#E7E2D7] space-y-3">
        <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase block">YOUR STORY MATTERS</span>
        <h4 className="text-base font-serif font-bold text-[#1D1C15]">Have you traveled this path?</h4>
        <p className="text-xs text-[#446271] leading-relaxed">
          Add your own impressions, advice, or photograph from this destination to preserve Egypt&apos;s living history.
        </p>
        <Link
          to="/memories/create"
          className="w-full py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Plus size={14} />
          <span>Share a Memory</span>
        </Link>
      </div>
    </aside>
  );
}
