import { useState } from 'react';
import { SECTION_STYLES } from '../../components/places/placesConstants';

export function usePlacesFilters() {
  const [section, setSection] = useState('hotels');
  const [viewMode, setViewMode] = useState('grid');
  const [governorate, setGovernorate] = useState('All');
  const [style, setStyle] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const isRestaurants = section === 'restaurants';
  const isAttractions = section === 'attractions';
  const activeStyleList = SECTION_STYLES[section] || SECTION_STYLES.hotels;

  const handleSectionChange = (nextSection) => {
    if (nextSection === section) return;
    setSection(nextSection);
    setStyle('all');
    setSearchInput('');
    setActiveSearch('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  };

  const resetFilters = () => {
    setGovernorate('All');
    setStyle('all');
    setSearchInput('');
    setActiveSearch('');
  };

  return {
    section,
    isRestaurants,
    isAttractions,
    activeStyleList,
    viewMode,
    setViewMode,
    governorate,
    setGovernorate,
    style,
    setStyle,
    searchInput,
    setSearchInput,
    activeSearch,
    handleSectionChange,
    handleSearchSubmit,
    resetFilters,
  };
}
