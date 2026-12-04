import { Building2, Compass, UtensilsCrossed } from 'lucide-react';

export const GOVERNORATES = [
  'All',
  'Cairo',
  'Giza',
  'Luxor',
  'Aswan',
  'Alexandria',
  'Red Sea',
  'South Sinai',
  'Siwa',
  'Faiyum',
];

export const SECTION_STYLES = {
  hotels: [
    { id: 'all', label: 'All Top Stays' },
    { id: 'luxury', label: '5-Star Luxury' },
    { id: 'boutique', label: 'Boutique Heritage' },
    { id: 'eco', label: 'Eco-Lodges & Desert' },
    { id: 'nile', label: 'Nile View' },
  ],
  restaurants: [
    { id: 'all', label: 'All Top Dining' },
    { id: 'traditional', label: 'Authentic Egyptian' },
    { id: 'fine', label: 'Fine Dining' },
    { id: 'nile', label: 'Nile & Rooftop' },
    { id: 'cafes', label: 'Historic Cafes' },
  ],
  attractions: [
    { id: 'all', label: 'All Top Landmarks' },
    { id: 'historical', label: 'Ancient & Historical' },
    { id: 'museums', label: 'Museums & Culture' },
    { id: 'nature', label: 'Nature & Oases' },
    { id: 'hidden', label: 'Markets & Souks' },
  ],
};

export const SECTION_META = {
  hotels: {
    eyebrow: 'Top-Rated Stays Across Egypt',
    titlePrefix: 'Egypt’s Finest',
    titleHighlight: 'Sanctuary Stays',
    subtitle:
      'Discover the highest-rated hotels, historic palaces, Nile-view retreats, and desert eco-lodges — ranked by verified traveler reviews on Google.',
    placeholder: 'Search hotel name or area (e.g. Mena House, Old Cataract, Zamalek)...',
    submitLabel: 'Find Stays',
  },
  restaurants: {
    eyebrow: 'Top-Rated Dining & Cafes',
    titlePrefix: 'Egypt’s Finest',
    titleHighlight: 'Restaurants & Cafes',
    subtitle:
      'Savor authentic Egyptian cuisine, historic tea houses, and Nile-side dining — ranked by verified traveler reviews on Google.',
    placeholder: 'Search restaurant or cuisine (e.g. Koshary, Zamalek, Khan El Khalili)...',
    submitLabel: 'Find Dining',
  },
  attractions: {
    eyebrow: 'Top Landmarks & Attractions',
    titlePrefix: 'Egypt’s Iconic',
    titleHighlight: 'Places & Landmarks',
    subtitle:
      'Explore ancient temples, museums, oases, and historic souks across Egypt — directly sourced with coordinates and ratings from Google Maps.',
    placeholder: 'Search landmark or place (e.g. Karnak Temple, Siwa Salt Lakes, Citadel)...',
    submitLabel: 'Find Places',
  },
};

export const SECTION_TABS = [
  { id: 'hotels', label: 'Hotels & Stays', Icon: Building2 },
  { id: 'restaurants', label: 'Restaurants & Cafes', Icon: UtensilsCrossed },
  { id: 'attractions', label: 'Places & Landmarks', Icon: Compass },
];
