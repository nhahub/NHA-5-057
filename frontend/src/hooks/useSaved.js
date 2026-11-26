import { useEffect, useState } from 'react';
import { savedManager } from '../services/savedManager';

/**
 * Manages Saved page state synced with `echo:saved-changed` events and toast feedback.
 */
export function useSaved() {
  const [activeTab, setActiveTab] = useState('all');
  const [experiences, setExperiences] = useState(() => savedManager.getSavedExperiences());
  const [memories, setMemories] = useState(() => savedManager.getSavedMemories());
  const [toast, setToast] = useState({ show: false, msg: '' });

  useEffect(() => {
    const handleSavedChange = () => {
      setExperiences(savedManager.getSavedExperiences());
      setMemories(savedManager.getSavedMemories());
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

  return {
    activeTab,
    setActiveTab,
    experiences,
    memories,
    totalSavedCount: experiences.length + memories.length,
    toast,
    handleRemoveExperience,
    handleRemoveMemory,
  };
}
