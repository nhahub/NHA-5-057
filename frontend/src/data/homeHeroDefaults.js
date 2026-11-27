export const DEFAULT_HOME_HERO = {
  eyebrow: 'Authentic Egypt Travel Journal',
  headline: 'Don’t Just Visit Egypt.',
  accentHeadline: 'Live a Story.',
  description: 'Discover real memories, find experiences that match you, and turn someone else’s story into your own.',
  slides: [
    { id: 'nile-felucca', image: '/hero-nile.jpg', title: 'Nile Felucca at Sunset', location: 'Aswan & Nile Valley', alt: 'Nile Felucca under golden Egyptian sunset' },
    { id: 'giza-pyramids', image: '/hero-pyramids.jpg', title: 'The Great Pyramids of Giza', location: 'Giza Plateau, Cairo', alt: 'Great Pyramids under warm sunlight' },
    { id: 'karnak-temple', image: '/hero-karnak.jpg', title: 'Grand Columns of Karnak Temple', location: 'Thebes & Karnak, Luxor', alt: 'Columns of Karnak Temple' },
    { id: 'abu-simbel', image: '/hero-abusimbel.jpg', title: 'Colossal Temple of Abu Simbel', location: 'Nubia, Lake Nasser', alt: 'Abu Simbel rock-cut temple' },
  ],
};

export function withDefaultHero(hero) {
  const configuredSlides = Array.isArray(hero?.slides)
    ? hero.slides.filter((slide) => slide?.image)
    : [];

  return {
    ...DEFAULT_HOME_HERO,
    ...hero,
    slides: configuredSlides.length ? configuredSlides : DEFAULT_HOME_HERO.slides,
  };
}

export function createHeroSlideId() {
  return globalThis.crypto?.randomUUID?.()
    || `hero-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getHeroPublicIds(hero) {
  return [...new Set((hero?.slides || []).map((slide) => slide.publicId).filter(Boolean))];
}

export function validateHeroSettings(hero) {
  const slides = hero?.slides || [];
  if (!slides.length) return 'Add at least one image to the homepage hero.';
  if (slides.length > 10) return 'The homepage hero can contain up to 10 slides.';
  if (slides.some((slide) => !slide.image?.trim())) return 'Upload an image for every hero slide before saving.';
  if (slides.some((slide) => !slide.id)) return 'Every hero slide must have a unique identifier. Remove and add the affected slide again.';
  if (new Set(slides.map((slide) => slide.id)).size !== slides.length) return 'Hero slides must have unique identifiers.';
  return '';
}
