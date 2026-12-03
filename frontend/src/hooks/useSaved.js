import { useEffect, useState } from 'react';
import { savedManager } from '../services/savedManager';

// Manages Saved page state synced with `echo:saved-changed` events and toast feedback.
export function useSaved() {
  const [activeTab, setActiveTab] = useState('all');
  const [experiences, setExperiences] = useState(() => savedManager.getSavedExperiences());
  const [memories, setMemories] = useState(() => savedManager.getSavedMemories());
  const [places, setPlaces] = useState(() => savedManager.getSavedPlaces());
  const [toast, setToast] = useState({ show: false, msg: '' });

  useEffect(() => {
    const handleSavedChange = () => {
      setExperiences(savedManager.getSavedExperiences());
      setMemories(savedManager.getSavedMemories());
      setPlaces(savedManager.getSavedPlaces());
    };
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, []);

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 2500);
  };

  const handleRemoveExperience = (id) => {
    setExperiences(savedManager.removeSavedExperience(id));
    showToast('Experience removed from your saved sanctuary collection');
  };

  const handleRemoveMemory = (id) => {
    setMemories(savedManager.removeSavedMemory(id));
    showToast('Memory chronicle removed from your saved collection');
  };

  const handleRemovePlace = (placeId) => {
    setPlaces(savedManager.removeSavedPlace(placeId));
    showToast('Place removed from your saved stays & dining');
  };

  return {
    activeTab,
    setActiveTab,
    experiences,
    memories,
    places,
    totalSavedCount: experiences.length + memories.length + places.length,
    toast,
    handleRemoveExperience,
    handleRemoveMemory,
    handleRemovePlace,
  };
}
