// Top Curated Egyptian Tourism Destinations & Sanctuaries
export const TOURISM_CITIES = [
  {
    id: 'alexandria',
    name: 'Alexandria',
    tagline: 'Mediterranean Coastline & Cavafy Library',
    coords: "31°12'N 29°54'E",
    lat: 31.2001,
    lon: 29.9187,
    heroImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Alexandria Mediterranean Coastline at Dusk",
  },
  {
    id: 'siwa',
    name: 'Siwa Oasis',
    tagline: 'Western Desert & Emerald Salt Lakes',
    coords: "29°12'N 25°31'E",
    lat: 29.2032,
    lon: 25.5195,
    heroImage: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Siwa Kershef Citadel and Salt Lakes",
  },
  {
    id: 'luxor',
    name: 'Luxor',
    tagline: 'Ancient Theban Temples & Nile Valley',
    coords: "25°41'N 32°38'E",
    lat: 25.6872,
    lon: 32.6396,
    heroImage: "https://www.etbtoursegypt.com/Wiki/Egypt-Travel-Guide/luxor-temple-temple-of-luxor-luxor-temple-facts",
    imageAlt: "Luxor Ancient Temples at Golden Hour",
  },
  {
    id: 'aswan',
    name: 'Aswan',
    tagline: 'Philae Sanctuary & Nubian Cataracts',
    coords: "24°05'N 32°53'E",
    lat: 24.0889,
    lon: 32.8998,
    heroImage: "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Aswan Nile Felucca and Granite Islands",
  },
  {
    id: 'dahab',
    name: 'Dahab & Sinai',
    tagline: 'Red Sea Reefs & Bedouin Mountain Hearth',
    coords: "28°30'N 34°31'E",
    lat: 28.5097,
    lon: 34.5136,
    heroImage: "https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Dahab Coastal Reefs and Sinai Mountains",
  },
  {
    id: 'cairo',
    name: 'Cairo & Giza',
    tagline: 'Giza Plateau & Historic Islamic Quarters',
    coords: "30°02'N 31°14'E",
    lat: 30.0444,
    lon: 31.2357,
    heroImage: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Cairo Skyline and Giza Plateau at Twilight",
  },
  {
    id: 'fayoum',
    name: 'Fayoum Oasis',
    tagline: 'Wadi El Rayan Cascades & Magic Lake',
    coords: "29°18'N 30°50'E",
    lat: 29.2965,
    lon: 30.8418,
    heroImage: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Fayoum Oasis and Golden Sand Dunes",
  },
];

// Helper to interpret WMO Weather Codes into natural atmospheric descriptions
export const getWeatherDescription = (code) => {
  if (code === 0) return 'Clear Sky';
  if (code === 1 || code === 2) return 'Mainly Clear';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Foggy';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Rain Showers';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Fair';
};

