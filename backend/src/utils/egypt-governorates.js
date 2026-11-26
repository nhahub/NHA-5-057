const boundaries = require("../../../shared/egypt-governorates.json");
const localities = require("../../../shared/egypt-localities.json");

const GOVERNORATE_BOUNDARY_NAMES = Object.freeze({
  Alexandria: "Alexandria Governorate",
  Aswan: "Aswan Governorate",
  Asyut: "Asyut Governorate",
  Beheira: "Beheira Governorate",
  "Beni Suef": "Beni Suef Governorate",
  Cairo: "Cairo Governorate",
  Dakahlia: "Dakahlia Governorate",
  Damietta: "Damietta Governorate",
  Faiyum: "Faiyum Governorate",
  Gharbiyya: "Gharbiyya Governorate",
  Giza: "Giza Governorate",
  Ismailia: "Ismailia Governorate",
  "Kafr el-Sheikh": "Kafr el-Sheikh Governorate",
  Luxor: "Luxor Governate",
  Matrouh: "Matrouh Governorate",
  Minya: "Minya Governate",
  Monufia: "Monufia Governorate",
  "New Valley": "New Valley Governorate",
  "North Sinai": "North Sinai Governorate",
  "Port Said": "Port Said Governorate",
  Qalyubia: "Qalyubia Governorate",
  Qena: "Qena Governorate",
  "Red Sea": "Red Sea Governorate",
  Sohag: "Sohag Governorate",
  "South Sinai": "South Sinai Governorate",
  Suez: "Suez Governorate",
  "Al Sharqia": "Al Sharqia Governorate",
});

function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function pointInPolygon(lng, lat, polygon) {
  return pointInRing(lng, lat, polygon[0]) && !polygon.slice(1).some((hole) => pointInRing(lng, lat, hole));
}

function isPointInGovernorate(governorate, lat, lng) {
  const boundaryName = GOVERNORATE_BOUNDARY_NAMES[governorate];
  const feature = boundaries.features.find((item) => item.properties?.shapeName === boundaryName);
  if (!feature || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
  const { type, coordinates } = feature.geometry;
  return type === "Polygon"
    ? pointInPolygon(Number(lng), Number(lat), coordinates)
    : type === "MultiPolygon" && coordinates.some((polygon) => pointInPolygon(Number(lng), Number(lat), polygon));
}

function getLocalityFeature(governorate, city) {
  const boundaryName = GOVERNORATE_BOUNDARY_NAMES[governorate];
  if (!boundaryName || !city) return null;
  return localities.features.find((feature) =>
    feature.properties?.governorateBoundary === boundaryName &&
    feature.properties?.name === city
  ) || null;
}

function isPointInLocality(governorate, city, lat, lng) {
  const feature = getLocalityFeature(governorate, city);
  if (!feature || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
  const { type, coordinates } = feature.geometry;
  return type === "Polygon"
    ? pointInPolygon(Number(lng), Number(lat), coordinates)
    : type === "MultiPolygon" && coordinates.some((polygon) => pointInPolygon(Number(lng), Number(lat), polygon));
}

module.exports = { getLocalityFeature, isPointInGovernorate, isPointInLocality };
