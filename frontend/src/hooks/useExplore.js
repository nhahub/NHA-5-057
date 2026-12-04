import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { experiencesApi, memoriesApi } from '../services/api';
import { getExperienceDurationDays } from '../utils/experienceDuration';

const DEFAULT_FILTERS = {
  location: 'Egypt Wide',
  budget: null,
  duration: null,
  sort: 'featured',
};

// Manages Explore page data fetching, pagination, search/mood/location/budget filtering.
export function useExplore() {
  const navigate = useNavigate();
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [experiencePage, setExperiencePage] = useState(1);
  const [experiencePages, setExperiencePages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    let isMounted = true;
    const fetchLiveData = async () => {
      setLoading(true);
      try {
        const [expRes, memRes] = await Promise.all([
          experiencesApi.getExperiences({ page: 1, limit: 50 }),
          memoriesApi.getMemories({ page: 1, limit: 8 }),
        ]);

        if (isMounted) {
          const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
          const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
          setExperiences(Array.isArray(expList) ? expList : expRes?.data?.data?.experiences || []);
          setMemories(Array.isArray(memList) ? memList : memRes?.data?.data?.memories || []);
          setExperiencePage(Number(expRes?.page) || 1);
          setExperiencePages(Number(expRes?.totalPages) || 1);
        }
      } catch (err) {
        console.warn('Failed to load MongoDB data in Explore:', err?.message);
        if (isMounted) {
          setExperiences([]);
          setMemories([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchLiveData();
    return () => {
      isMounted = false;
    };
  }, []);

  const loadMoreExperiences = async () => {
    if (loadingMore || experiencePage >= experiencePages) return;
    setLoadingMore(true);
    try {
      const nextPage = experiencePage + 1;
      const response = await experiencesApi.getExperiences({ page: nextPage, limit: 50 });
      const next = response?.data?.experiences || [];
      setExperiences((current) => {
        const ids = new Set(current.map((item) => String(item._id || item.id)));
        return [...current, ...next.filter((item) => !ids.has(String(item._id || item.id)))];
      });
      setExperiencePage(Number(response?.page) || nextPage);
      setExperiencePages(Number(response?.totalPages) || experiencePages);
    } catch (error) {
      console.error('Could not load more experiences:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleFilterChange = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => {
    setSelectedMood(null);
    setSearchQuery('');
    setFilters(DEFAULT_FILTERS);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(searchQuery.trim() ? `/search?q=${encodeURIComponent(searchQuery.trim())}` : '/search');
  };

  const filteredExperiences = useMemo(() => {
    const list = experiences.filter((exp) => {
      const title = (exp.name || exp.title || '').toLowerCase();
      const location = (exp.location || '').toLowerCase();
      const desc = (exp.description || '').toLowerCase();
      const expCat = (exp.category || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (
          !title.includes(q) &&
          !location.includes(q) &&
          !desc.includes(q) &&
          !expCat.includes(q) &&
          !moods.some((m) => m.includes(q))
        ) {
          return false;
        }
      }

      if (selectedMood) {
        const target = selectedMood.toLowerCase().trim();
        const matchesMood =
          expCat.includes(target) ||
          target.includes(expCat) ||
          moods.some((m) => m.includes(target) || target.includes(m));
        if (!matchesMood) return false;
      }

      if (filters.location && filters.location !== 'Egypt Wide') {
        if (!(exp.governorate || location).toLowerCase().includes(filters.location.toLowerCase())) {
          return false;
        }
      }

      if (filters.budget && exp.price > filters.budget) return false;

      const durationDays = getExperienceDurationDays(exp);
      if (filters.duration === '1 Day' && durationDays !== 1) return false;
      if (filters.duration === '2-3 Days' && !(durationDays >= 2 && durationDays <= 3)) return false;
      if (filters.duration === '4+ Days' && !(durationDays >= 4)) return false;

      return true;
    });

    if (filters.sort === 'price_asc') {
      return [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }
    if (filters.sort === 'price_desc') {
      return [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }
    if (filters.sort === 'rating') {
      return [...list].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    }
    return list;
  }, [experiences, searchQuery, selectedMood, filters]);

  return {
    memories,
    loading,
    loadingMore,
    experiencePage,
    experiencePages,
    searchQuery, setSearchQuery,
    selectedMood, setSelectedMood,
    filters,
    filteredExperiences,
    trendingExperiences: filteredExperiences.slice(3, 5),
    loadMoreExperiences,
    handleFilterChange,
    handleSearchSubmit,
    resetFilters,
  };
}
