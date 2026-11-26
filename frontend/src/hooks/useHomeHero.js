import { useEffect, useRef, useState } from 'react';

export const HERO_SLIDES = [
  { image: '/hero-nile.jpg', title: 'Nile Felucca at Sunset', location: 'Aswan & Nile Valley', alt: 'Nile Felucca under golden Egyptian sunset' },
  { image: '/hero-pyramids.jpg', title: 'The Great Pyramids of Giza', location: 'Giza Plateau, Cairo', alt: 'Great Pyramids under warm sunlight' },
  { image: '/hero-karnak.jpg', title: 'Grand Columns of Karnak Temple', location: 'Thebes & Karnak, Luxor', alt: 'Columns of Karnak Temple' },
  { image: '/hero-abusimbel.jpg', title: 'Colossal Temple of Abu Simbel', location: 'Nubia, Lake Nasser', alt: 'Abu Simbel rock-cut temple' },
];

const ARABIC_KEYWORDS = {
  'دهب': 'dahab', 'سيوة': 'siwa', 'اسوان': 'aswan', 'أسوان': 'aswan',
  'الاقصر': 'luxor', 'الأقصر': 'luxor', 'قاهرة': 'cairo', 'القاهرة': 'cairo',
  'اسكندرية': 'alexandria', 'الإسكندرية': 'alexandria', 'بحر': 'beach',
  'شاطئ': 'beach', 'غروب': 'sunset', 'مغامرة': 'adventure', 'تاريخ': 'history',
  'استرخاء': 'relaxation', 'تصوير': 'photography', 'طبيعة': 'nature',
};

const ALL_MOODS = [
  'Sunset', 'Beach', 'Photography', 'Adventure', 'Nature',
  'Relaxation', 'History', 'Food', 'Slow Travel', 'Golden Hour', 'Quiet Corners',
];

/**
 * Manages HomeHero carousel autoplay, click-outside/ESC handling, and bilingual search suggestions.
 */
export function useHomeHero({ searchQuery, setSearchQuery, setActiveCategory, experiences = [], onScrollToSection }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) setShowSuggestions(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    if (onScrollToSection) onScrollToSection('curated-experiences');
  };

  const handleSelectExperienceSuggestion = (exp) => {
    setSearchQuery(exp.name || exp.title || '');
    setActiveCategory('All');
    setShowSuggestions(false);
    if (onScrollToSection) onScrollToSection('curated-experiences');
  };

  const handleSelectMoodSuggestion = (mood) => {
    setActiveCategory(mood);
    setSearchQuery('');
    setShowSuggestions(false);
    if (onScrollToSection) onScrollToSection('curated-experiences');
  };

  const trimmedQ = searchQuery.toLowerCase().trim();
  const mappedArabic = ARABIC_KEYWORDS[trimmedQ] || '';

  const matchedExperiences = experiences
    .filter((exp) => {
      if (!trimmedQ) return true;
      const title = (exp.name || exp.title || '').toLowerCase();
      const loc = (exp.location || '').toLowerCase();
      const cat = (exp.category || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());
      const matchesEn = title.includes(trimmedQ) || loc.includes(trimmedQ) || cat.includes(trimmedQ) || moods.some((m) => m.includes(trimmedQ));
      const matchesAr = mappedArabic ? title.includes(mappedArabic) || loc.includes(mappedArabic) || cat.includes(mappedArabic) || moods.some((m) => m.includes(mappedArabic)) : false;
      return matchesEn || matchesAr;
    })
    .slice(0, trimmedQ ? 6 : 4);

  const matchedMoods = ALL_MOODS.filter((m) => {
    if (!trimmedQ) return true;
    const norm = m.toLowerCase();
    return norm.includes(trimmedQ) || (mappedArabic && norm.includes(mappedArabic));
  }).slice(0, trimmedQ ? 6 : 8);

  return {
    currentSlide, setCurrentSlide,
    setIsPaused, showSuggestions, setShowSuggestions,
    searchContainerRef, slide: HERO_SLIDES[currentSlide],
    trimmedQ, matchedExperiences, matchedMoods,
    handleSearchSubmit, handleSelectExperienceSuggestion, handleSelectMoodSuggestion,
  };
}
