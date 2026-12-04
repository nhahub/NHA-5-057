import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { experiencesApi, memoriesApi } from '../services/api';
import { tripManager } from '../services/tripManager';

export const CATEGORIES = ['Sunset', 'Beach', 'Photography', 'Food', 'History', 'Adventure', 'Nature', 'Relaxation'];

export function useHomeData() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllExps, setShowAllExps] = useState(false);
  const [showAllMems, setShowAllMems] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '', type: 'trip' });

  useEffect(() => {
    let active = true;
    Promise.all([
      experiencesApi.getExperiences({ limit: 9, sort: '-rating,-reviewsCount,-createdAt' }),
      memoriesApi.getMemories({ limit: 50 }),
    ])
      .then(([expRes, memRes]) => {
        if (!active) return;
        setExperiences(expRes?.data?.experiences || expRes?.experiences || expRes?.data?.data?.experiences || []);
        setMemories(memRes?.data?.memories || memRes?.memories || memRes?.data?.data?.memories || []);
      })
      .catch((err) => console.warn('Home sync warning:', err?.message))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const triggerToast = (msg, type = 'trip') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'trip' }), 3200);
  };

  const handleAddToTrip = async (exp) => {
    if (!exp) return;
    const res = await tripManager.addExperienceToTrip(exp);
    if (res.needAuth) {
      triggerToast('Please sign in to add sanctuaries to your expedition logbook.', 'trip');
      setTimeout(() => navigate('/login'), 1800);
      return res;
    }
    triggerToast(res.message, 'trip');
    return res;
  };

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); } catch {}
    triggerToast('Story link copied to clipboard!', 'share');
  };

  const isAll = !activeCategory || activeCategory.startsWith('All');

  const filteredExperiences = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const cat = isAll ? '' : activeCategory.toLowerCase();
    return experiences.filter((exp) => {
      const text = `${exp.name || exp.title || ''} ${exp.description || ''} ${exp.location || ''} ${exp.category || ''} ${(exp.moods || exp.moodTags || []).join(' ')}`.toLowerCase();
      return (!q || text.includes(q)) && (!cat || text.includes(cat));
    });
  }, [experiences, searchQuery, activeCategory, isAll]);

  useEffect(() => {
    if (searchQuery.trim() || !isAll) setShowAllExps(true);
  }, [searchQuery, isAll]);

  const storyMemory = memories.find((m) => m.experience) || memories[0] || null;
  const storyExp = storyMemory?.experience && typeof storyMemory.experience === 'object'
    ? storyMemory.experience
    : experiences.find((e) => String(e._id) === String(storyMemory?.experience?._id || storyMemory?.experience)) || experiences[0] || null;

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return {
    navigate,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    experiences,
    memories,
    loading,
    showAllExps,
    setShowAllExps,
    showAllMems,
    setShowAllMems,
    toast,
    triggerToast,
    handleAddToTrip,
    handleShare,
    isAll,
    filteredExperiences,
    storyMemory,
    storyExp,
    scrollTo,
    categories: [`All (${experiences.length})`, ...CATEGORIES],
  };
}
