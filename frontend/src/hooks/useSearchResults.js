import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { experiencesApi, memoriesApi } from '../services/api';

/**
 * Manages global search query and experiences/memories results.
 */
export function useSearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState('All');
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchSearchData = async () => {
      try {
        setLoading(true);
        const [expRes, memRes] = await Promise.all([
          experiencesApi.getExperiences({ limit: 50, search: query.trim() || undefined }).catch(() => ({ data: { experiences: [] } })),
          memoriesApi.getMemories({ limit: 50, search: query.trim() || undefined }).catch(() => ({ data: { memories: [] } })),
        ]);
        if (isMounted) {
          const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
          const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
          setExperiences(Array.isArray(expList) ? expList : []);
          setMemories(Array.isArray(memList) ? memList : []);
        }
      } catch (err) {
        console.warn('Failed to load search data:', err?.message);
        if (isMounted) {
          setExperiences([]);
          setMemories([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchSearchData();
    return () => {
      isMounted = false;
    };
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  const clearSearch = () => {
    setQuery('');
    setSearchParams({});
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return experiences.filter((exp) => {
      const title = (exp.name || exp.title || '').toLowerCase();
      const location = (exp.location || '').toLowerCase();
      const desc = (exp.description || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());
      return !q || title.includes(q) || location.includes(q) || desc.includes(q) || moods.some((m) => m.includes(q));
    });
  }, [experiences, query]);

  const tabs = [
    { name: 'All', count: searchResults.length + memories.length },
    { name: 'Experiences', count: searchResults.length },
    { name: 'Memories', count: memories.length },
  ];

  return {
    query, setQuery,
    activeTab, setActiveTab,
    memories, loading,
    searchResults, tabs,
    handleSearch, clearSearch,
  };
}
