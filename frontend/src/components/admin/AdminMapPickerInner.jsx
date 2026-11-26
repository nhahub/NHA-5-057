import { GeoJSON, MapContainer, Marker, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertCircle, CheckCircle2, MapPin, Navigation, Trash2 } from 'lucide-react';
import { MAP_PAN_BOUNDS } from './experience/experienceFormUtils';
import {
  LocationViewport,
  MapClickHandler,
  MapFlyTo,
  MapResizer,
  adminPinIcon,
} from './MapPickerHelpers';
import { useAdminMapPicker } from '../../hooks/admin/useAdminMapPicker';

/**
 * Interactive Leaflet map picker constrained to Egypt or a selected governorate/city boundary.
 */
export default function AdminMapPickerInner({
  value,
  onChange,
  label = 'Location coordinates',
  disabled = false,
  height = 'h-72',
  governorate = '',
  city = '',
}) {
  const m = useAdminMapPicker({ value, onChange, governorate, city });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-nile-blue" />
          <span className="text-xs font-bold text-ink uppercase tracking-wider">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {m.hasValidPosition && !disabled && (
            <button type="button" onClick={m.handleClear} className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer">
              <Trash2 className="size-3" />Clear location
            </button>
          )}
          <button type="button" onClick={m.handleResetEgyptView} className="inline-flex items-center gap-1 text-xs font-semibold text-nile-blue hover:underline cursor-pointer">
            <Navigation className="size-3" />
            {m.boundaryLabel ? `${m.boundaryLabel} view` : 'Egypt view'}
          </button>
        </div>
      </div>

      <div className={`relative w-full ${height} overflow-hidden rounded-2xl border border-line bg-surface shadow-xs`}>
        <MapContainer
          center={m.initialCenter}
          zoom={m.hasValidPosition ? 10 : 6}
          minZoom={5}
          maxZoom={16}
          maxBounds={MAP_PAN_BOUNDS}
          scrollWheelZoom={!disabled}
          zoomControl={!disabled}
          attributionControl={true}
          className="h-full w-full"
        >
          <LocationViewport feature={m.selectedBoundary} resetVersion={m.regionViewVersion} maxZoom={m.localityFeature ? 12 : 8} />
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            eventHandlers={{ tileerror: () => m.setTileError(true) }}
          />
          {m.selectedBoundary && (
            <GeoJSON
              key={m.selectedBoundary.properties?.shapeID || `${governorate}-${city}`}
              data={m.selectedBoundary}
              interactive={false}
              style={{ color: '#147d92', weight: 2, opacity: 0.9, fillColor: '#147d92', fillOpacity: 0.08 }}
            />
          )}
          <MapResizer />
          {!disabled && <MapClickHandler disabled={disabled} onPick={m.handlePickCoordinates} />}
          {m.flyTarget && <MapFlyTo target={m.flyTarget} />}

          {m.hasValidPosition && (
            <Marker
              position={[value.lat, value.lng]}
              icon={adminPinIcon}
              draggable={!disabled}
              eventHandlers={{
                dragend: (event) => {
                  if (disabled) return;
                  const pos = event.target.getLatLng();
                  const accepted = m.handlePickCoordinates(pos.lat, pos.lng);
                  if (!accepted && m.hasValidPosition) event.target.setLatLng([value.lat, value.lng]);
                },
              }}
            />
          )}
        </MapContainer>

        {m.tileError && (
          <div className="absolute top-2 left-2 z-[400] rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-amber-700 shadow-sm border border-amber-200">
            Map tiles loading slowly. Manual coordinates input is active below.
          </div>
        )}

        {!disabled && (
          <div className="absolute bottom-2 left-2 z-[400] pointer-events-none rounded-lg bg-white/90 px-2 py-1 text-[10px] font-medium text-muted shadow-xs backdrop-blur-xs">
            {m.hasValidPosition ? 'Drag pin or click map to change location' : `Click inside ${m.boundaryLabel || 'Egypt'} to drop a pin`}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs font-semibold text-muted">
          Latitude (N: 22.0 - 31.7)
          <input
            type="number" step="any" disabled={disabled} placeholder="e.g. 29.9792"
            value={m.latInput} onChange={(e) => m.setLatInput(e.target.value)} onBlur={m.handleInputBlur}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); m.handleInputBlur(); } }}
            className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-3 text-xs text-body disabled:opacity-50"
          />
        </label>
        <label className="block text-xs font-semibold text-muted">
          Longitude (E: 24.7 - 36.9)
          <input
            type="number" step="any" disabled={disabled} placeholder="e.g. 31.1342"
            value={m.lngInput} onChange={(e) => m.setLngInput(e.target.value)} onBlur={m.handleInputBlur}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); m.handleInputBlur(); } }}
            className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-3 text-xs text-body disabled:opacity-50"
          />
        </label>
      </div>

      {m.validationError || m.existingPositionOutsideBoundary ? (
        <div role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-danger">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{m.validationError || `The saved coordinates are outside ${m.boundaryLabel}. Choose a new point inside the selected area.`}</span>
        </div>
      ) : m.hasValidPosition ? (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-palm-green">
          <CheckCircle2 className="size-3.5 shrink-0" />
          <span>Location saved inside {m.boundaryLabel || 'Egypt'}</span>
        </div>
      ) : (
        <p className="text-[11px] text-muted">
          Optional. Coordinates let travelers visualize this stop on the interactive topography map.
        </p>
      )}
    </div>
  );
}
