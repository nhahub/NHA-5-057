const GOVERNORATE_FALLBACK_IMAGES = {
  cairo: '/images/admin/cairo.png',
  giza: '/hero-pyramids.jpg',
  luxor: '/hero-karnak.jpg',
  aswan: '/hero-abusimbel.jpg',
  alexandria: '/images/admin/alexandria.png',
  'red sea': '/images/admin/dahab.png',
  'south sinai': '/images/admin/dahab.png',
  dahab: '/images/admin/dahab.png',
  siwa: '/images/admin/siwa.png',
  matrouh: '/images/admin/siwa.png',
  faiyum: '/hero-nile.jpg',
  fayoum: '/hero-nile.jpg',
};

export function getPlaceFallbackImage(place) {
  const gov = String(place?.governorate || place?.city || '').toLowerCase().trim();
  for (const [key, src] of Object.entries(GOVERNORATE_FALLBACK_IMAGES)) {
    if (gov.includes(key)) return src;
  }
  return '/hero-nile.jpg';
}

export function getPlaceImage(place) {
  if (place?.photoName) {
    const base = import.meta.env.VITE_API_BASE_URL || '/api';
    return `${base}/hotels/photo?name=${encodeURIComponent(place.photoName)}`;
  }
  if (place?.imageUrl) {
    return place.imageUrl;
  }
  return getPlaceFallbackImage(place);
}

export function hasRealImage(place) {
  return Boolean(place?.photoName || place?.imageUrl);
}

export function formatPriceLevel(level) {
  switch (level) {
    case 'PRICE_LEVEL_INEXPENSIVE':
      return '$';
    case 'PRICE_LEVEL_MODERATE':
      return '$$';
    case 'PRICE_LEVEL_EXPENSIVE':
      return '$$$';
    case 'PRICE_LEVEL_VERY_EXPENSIVE':
      return '$$$$';
    default:
      return null;
  }
}

export function buildPlaceAiPrompt(place, section) {
  const loc = place?.governorate && place.governorate !== 'Egypt' ? ` in ${place.governorate}` : ' in Egypt';
  if (section === 'attractions') {
    return `Tell me the history, best time to visit, and nearby Echo Egypt experiences around ${place.name}${loc}.`;
  }
  if (section === 'restaurants') {
    return `Tell me about ${place.name}${loc}, what dishes to try, and nearby Echo Egypt experiences for a slow-travel day.`;
  }
  return `Plan a slow-travel day starting near ${place.name}${loc}, including nearby Echo Egypt experiences and dining.`;
}
