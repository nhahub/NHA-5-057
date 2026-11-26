import { useEffect } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MAP_PAN_BOUNDS } from './experience/experienceFormUtils';

export const adminPinIcon = L.divIcon({
  className: 'admin-marker-pin',
  html: `
    <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;background:#147d92;color:#fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.35);cursor:pointer;">
      <div style="width:10px;height:10px;background:#ffffff;border-radius:50%;transform:rotate(45deg);"></div>
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

export function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const resizeMap = () => map.invalidateSize({ pan: false, animate: false });
    const t1 = setTimeout(resizeMap, 100);
    const t2 = setTimeout(resizeMap, 400);
    const container = map.getContainer();
    let frameId;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            cancelAnimationFrame(frameId);
            frameId = requestAnimationFrame(resizeMap);
          })
        : null;
    observer?.observe(container);
    window.addEventListener('resize', resizeMap);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resizeMap);
    };
  }, [map]);
  return null;
}

export function LocationViewport({ feature, resetVersion, maxZoom }) {
  const map = useMap();
  useEffect(() => {
    if (!feature) {
      map.setMaxBounds(MAP_PAN_BOUNDS);
      return;
    }
    const bounds = L.geoJSON(feature).getBounds();
    map.fitBounds(bounds, { padding: [20, 20], maxZoom, animate: false });
    map.setMaxBounds(bounds.pad(0.12));
  }, [feature, map, maxZoom, resetVersion]);
  return null;
}

export function MapClickHandler({ disabled, onPick }) {
  useMapEvents({
    click(event) {
      if (!disabled) onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export function MapFlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target && target[0] != null && target[1] != null) {
      map.flyTo(target, Math.max(map.getZoom(), 8), { duration: 0.8 });
    }
  }, [target, map]);
  return null;
}
