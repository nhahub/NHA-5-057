import { useState, useMemo, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertCircle, Navigation, Trash2, CheckCircle2, MapPin } from 'lucide-react';
import {
  EGYPT_CENTER,
  MAP_PAN_BOUNDS,
  isWithinEgypt,
} from './experience/experienceFormUtils';

const pinIcon = L.divIcon({
  className: 'admin-marker-pin',
  html: `
    <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;background:#147d92;color:#fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.35);cursor:pointer;">
      <div style="width:10px;height:10px;background:#ffffff;border-radius:50%;transform:rotate(45deg);"></div>
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map]);
  return null;
}

function MapClickHandler({ disabled, onPick }) {
  useMapEvents({
    click(event) {
      if (disabled) return;
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function MapFlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target && target[0] != null && target[1] != null) {
      map.flyTo(target, Math.max(map.getZoom(), 8), { duration: 0.8 });
    }
  }, [target, map]);
  return null;
}

export default function AdminMapPickerInner({
  value,
  onChange,
  label = 'Location coordinates',
  disabled = false,
  height = 'h-72',
}) {
  const [latInput, setLatInput] = useState(() => (value?.lat != null ? Number(value.lat).toFixed(6) : ''));
  const [lngInput, setLngInput] = useState(() => (value?.lng != null ? Number(value.lng).toFixed(6) : ''));
  const [prevVal, setPrevVal] = useState(value);
  const [validationError, setValidationError] = useState('');
  const [tileError, setTileError] = useState(false);
  const [flyTarget, setFlyTarget] = useState(null);

  // Sync state with incoming props during render (React recommended pattern)
  if (value !== prevVal) {
    setPrevVal(value);
    setLatInput(value?.lat != null ? Number(value.lat).toFixed(6) : '');
    setLngInput(value?.lng != null ? Number(value.lng).toFixed(6) : '');
    setValidationError('');
  }

  const hasValidPosition = Boolean(
    value &&
      typeof value.lat === 'number' &&
      typeof value.lng === 'number' &&
      isWithinEgypt(value.lat, value.lng)
  );

  const initialCenter = useMemo(() => {
    if (hasValidPosition) {
      return [value.lat, value.lng];
    }
    return EGYPT_CENTER;
  }, [hasValidPosition, value]);

  const handlePickCoordinates = useCallback(
    (rawLat, rawLng) => {
      const lat = Number(Number(rawLat).toFixed(6));
      const lng = Number(Number(rawLng).toFixed(6));

      if (!isWithinEgypt(lat, lng)) {
        setValidationError(
          `Coordinates (${lat}, ${lng}) fall outside Egypt bounds [22.0° to 31.7° N, 24.7° to 36.9° E].`
        );
        return;
      }

      setValidationError('');
      setLatInput(lat.toFixed(6));
      setLngInput(lng.toFixed(6));
      if (typeof onChange === 'function') {
        onChange({ lat, lng });
      }
    },
    [onChange]
  );

  const handleInputBlur = () => {
    if (!latInput.trim() && !lngInput.trim()) {
      setValidationError('');
      if (value !== null && typeof onChange === 'function') {
        onChange(null);
      }
      return;
    }

    const lat = Number.parseFloat(latInput);
    const lng = Number.parseFloat(lngInput);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setValidationError('Both latitude and longitude must be valid numbers.');
      return;
    }

    if (!isWithinEgypt(lat, lng)) {
      setValidationError(
        `Coordinates (${lat}, ${lng}) fall outside Egypt bounds [22.0° to 31.7° N, 24.7° to 36.9° E].`
      );
      return;
    }

    setValidationError('');
    const cleanLat = Number(lat.toFixed(6));
    const cleanLng = Number(lng.toFixed(6));
    setLatInput(cleanLat.toFixed(6));
    setLngInput(cleanLng.toFixed(6));
    setFlyTarget([cleanLat, cleanLng]);

    if (typeof onChange === 'function') {
      onChange({ lat: cleanLat, lng: cleanLng });
    }
  };

  const handleClear = () => {
    setLatInput('');
    setLngInput('');
    setValidationError('');
    if (typeof onChange === 'function') {
      onChange(null);
    }
  };

  const handleResetEgyptView = () => {
    setFlyTarget(EGYPT_CENTER);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-nile-blue" />
          <span className="text-xs font-bold text-ink uppercase tracking-wider">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {hasValidPosition && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
            >
              <Trash2 className="size-3" />
              Clear location
            </button>
          )}
          <button
            type="button"
            onClick={handleResetEgyptView}
            className="inline-flex items-center gap-1 text-xs font-semibold text-nile-blue hover:underline cursor-pointer"
          >
            <Navigation className="size-3" />
            Egypt view
          </button>
        </div>
      </div>

      <div className={`relative w-full ${height} overflow-hidden rounded-2xl border border-line bg-surface shadow-xs`}>
        <MapContainer
          center={initialCenter}
          zoom={hasValidPosition ? 10 : 6}
          minZoom={5}
          maxZoom={16}
          maxBounds={MAP_PAN_BOUNDS}
          scrollWheelZoom={!disabled}
          zoomControl={!disabled}
          attributionControl={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution=""
            eventHandlers={{
              tileerror: () => setTileError(true),
            }}
          />
          <MapResizer />
          {!disabled && <MapClickHandler disabled={disabled} onPick={handlePickCoordinates} />}
          {flyTarget && <MapFlyTo target={flyTarget} />}

          {hasValidPosition && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon}
              draggable={!disabled}
              eventHandlers={{
                dragend: (event) => {
                  if (disabled) return;
                  const pos = event.target.getLatLng();
                  handlePickCoordinates(pos.lat, pos.lng);
                },
              }}
            />
          )}
        </MapContainer>

        {tileError && (
          <div className="absolute top-2 left-2 z-[400] rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-amber-700 shadow-sm border border-amber-200">
            Map tiles loading slowly. Manual coordinates input is active below.
          </div>
        )}

        {!disabled && (
          <div className="absolute bottom-2 left-2 z-[400] pointer-events-none rounded-lg bg-white/90 px-2 py-1 text-[10px] font-medium text-muted shadow-xs backdrop-blur-xs">
            {hasValidPosition ? 'Drag pin or click map to change location' : 'Click anywhere in Egypt to drop a pin'}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block text-xs font-semibold text-muted">
          Latitude (N: 22.0 - 31.7)
          <input
            type="number"
            step="any"
            disabled={disabled}
            placeholder="e.g. 29.9792"
            value={latInput}
            onChange={(event) => setLatInput(event.target.value)}
            onBlur={handleInputBlur}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleInputBlur();
              }
            }}
            className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-3 text-xs text-body disabled:opacity-50"
          />
        </label>
        <label className="block text-xs font-semibold text-muted">
          Longitude (E: 24.7 - 36.9)
          <input
            type="number"
            step="any"
            disabled={disabled}
            placeholder="e.g. 31.1342"
            value={lngInput}
            onChange={(event) => setLngInput(event.target.value)}
            onBlur={handleInputBlur}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleInputBlur();
              }
            }}
            className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-3 text-xs text-body disabled:opacity-50"
          />
        </label>
      </div>

      {validationError ? (
        <div role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-danger">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{validationError}</span>
        </div>
      ) : hasValidPosition ? (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-palm-green">
          <CheckCircle2 className="size-3.5 shrink-0" />
          <span>Location saved within Egypt bounds</span>
        </div>
      ) : (
        <p className="text-[11px] text-muted">
          Optional. Coordinates let travelers visualize this stop on the interactive topography map.
        </p>
      )}
    </div>
  );
}
