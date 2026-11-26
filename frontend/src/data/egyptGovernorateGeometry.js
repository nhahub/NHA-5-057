import boundaries from '../../../shared/egypt-governorates.json';
import localities from '../../../shared/egypt-localities.json';
import { getGovernorate } from './egyptLocations';

export function getGovernorateFeature(name) {
  const governorate = getGovernorate(name);
  return governorate
    ? boundaries.features.find((feature) => feature.properties?.shapeName === governorate.boundary) || null
    : null;
}

export function getLocalityFeature(governorate, city) {
  if (!governorate || !city) return null;
  const boundary = getGovernorate(governorate)?.boundary;
  if (!boundary) return null;
  return localities.features.find((feature) =>
    feature.properties?.governorateBoundary === boundary &&
    feature.properties?.name === city
  ) || null;
}

function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const crosses = (yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

function pointInPolygon(lng, lat, polygon) {
  return pointInRing(lng, lat, polygon[0]) && !polygon.slice(1).some((hole) => pointInRing(lng, lat, hole));
}

export function isPointInGovernorate(governorate, lat, lng) {
  const feature = getGovernorateFeature(governorate);
  if (!feature) return false;
  const { type, coordinates } = feature.geometry;
  return type === 'Polygon'
    ? pointInPolygon(lng, lat, coordinates)
    : type === 'MultiPolygon' && coordinates.some((polygon) => pointInPolygon(lng, lat, polygon));
}

export function isPointInLocality(governorate, city, lat, lng) {
  const feature = getLocalityFeature(governorate, city);
  if (!feature || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
  const { type, coordinates } = feature.geometry;
  return type === 'Polygon'
    ? pointInPolygon(Number(lng), Number(lat), coordinates)
    : type === 'MultiPolygon' && coordinates.some((polygon) => pointInPolygon(Number(lng), Number(lat), polygon));
}
