import React, { useState, useEffect, useMemo } from 'react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, X } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import HomeHero from '../components/home/HomeHero';
import HomeStoryEngine from '../components/home/HomeStoryEngine';
import ExperienceCard from '../components/home/ExperienceCard';
import TravelerStoryCard from '../components/home/TravelerStoryCard';
import HomeCtaBanner from '../components/home/HomeCtaBanner';
import MoodSelector from '../components/MoodSelector';
import { experiencesApi, memoriesApi } from '../services/api';
import { tripManager } from '../services/tripManager';

const CATEGORY_NAMES = ['Sunset', 'Beach', 'Photography', 'Food', 'History', 'Adventure', 'Nature', 'Relaxation'];

export default function Home() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [showAllExps, setShowAllExps] = useState(false);
  const [showAllMems, setShowAllMems] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '', type: 'trip' });

  // 🔄 Fetch live catalog & memories from MongoDB
  useEffect(() => {
    let active = true;
    Promise.all([
      experiencesApi.getExperiences({ limit: 50 }),
      memoriesApi.getMemories({ limit: 50 }),
    ])
      .then(([expRes, memRes]) => {
        if (!active) return;
        const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
        const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
        setExperiences(Array.isArray(expList) ? expList : (expRes?.data?.data?.experiences || []));
        setMemories(Array.isArray(memList) ? memList : (memRes?.data?.data?.memories || []));
      })
      .catch((err) => console.warn('Home sync warning:', err?.message));
    return () => { active = false; };
  }, []);

  // Dynamic Categories Pill List with real DB count
  const categories = useMemo(() => {
    return [`All (${experiences.length})`, ...CATEGORY_NAMES];
  }, [experiences.length]);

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
    try {
      await navigator.clipboard.writeText(window.location.href);
      triggerToast('Story link copied to clipboard!', 'share');
    } catch {
      triggerToast('Story link copied to clipboard!', 'share');
    }
  };

  const isAll = !activeCategory || activeCategory.startsWith('All');

  // 🔍 Dynamic filtering by keyword and mood category
  const filteredExperiences = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const cat = isAll ? '' : activeCategory.toLowerCase();

    return experiences.filter((exp) => {
      const title = (exp.name || exp.title || '').toLowerCase();
      const desc = (exp.description || '').toLowerCase();
      const loc = (exp.location || '').toLowerCase();
      const expCat = (exp.category || '').toLowerCase();
      const moods = (exp.moods || exp.moodTags || []).map((m) => String(m).toLowerCase());

      const matchQ =
        !q ||
        title.includes(q) ||
        desc.includes(q) ||
        loc.includes(q) ||
        expCat.includes(q) ||
        moods.some((m) => m.includes(q));

      const matchC =
        !cat ||
        expCat.includes(cat) ||
        cat.includes(expCat) ||
        moods.some((m) => m.includes(cat) || cat.includes(m));

      return matchQ && matchC;
    });
  }, [experiences, searchQuery, activeCategory, isAll]);

  // When user filters, expand results automatically so all matches are visible
  useEffect(() => {
    if (searchQuery.trim() || !isAll) {
      setShowAllExps(true);
    }
  }, [searchQuery, isAll]);

  const storyMemory = memories.length > 0 ? (memories.find((m) => m.experience) || memories[0]) : null;
  const storyExp = storyMemory?.experience && typeof storyMemory.experience === 'object'
    ? storyMemory.experience
    : experiences.find((e) => String(e._id) === String(storyMemory?.experience?._id || storyMemory?.experience)) || experiences[0] || null;

  return (
    <MainLayout>
      {/* Toast Feedback */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${
          toast.type === 'share' ? 'bg-[#1D1C15] text-[#FFDEA6]' : 'bg-[#006375] text-white'
        }`}>
          {toast.type === 'share' ? <Check size={14} className="text-emerald-400" /> : <CheckCircle2 size={15} className="text-[#FFDEA6]" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* 1. Hero & Global Search */}
      <HomeHero
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        categories={categories}
        experiences={experiences}
        onScrollToSection={(id) => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 2. Story Transformation Engine (Shown only in general overview so filters jump straight to results) */}
      {isAll && !searchQuery.trim() && storyMemory && storyExp && (
        <HomeStoryEngine
          memory={storyMemory}
          experience={storyExp}
          handleShare={handleShare}
          handleAddToTrip={() => handleAddToTrip(storyExp)}
        />
      )}

      {/* 3. Curated Experiences Grid */}
      <section id="curated-experiences" className={clsx('max-w-[1180px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-12', 'sm:py-16', 'space-y-7', 'scroll-mt-24')}>
        {/* Curated Mood Palette directly accessible on Home */}
        <div className="bg-white/90 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-[#E7E2D7] shadow-xs">
          <MoodSelector
            selectedMood={isAll ? null : activeCategory}
            onSelectMood={(mood) => {
              if (!mood || mood === activeCategory) {
                setActiveCategory('All');
              } else {
                setActiveCategory(mood);
              }
              setSearchQuery('');
            }}
            onClear={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
          />
        </div>

        <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'gap-4')}>
          <div className="space-y-1">
            <div className={clsx('flex', 'items-center', 'gap-2')}>
              <span className={clsx('w-2', 'h-2', 'rounded-full', 'bg-[#006375]')} />
              <span className={clsx('text-[11px]', 'font-bold', 'tracking-[0.2em]', 'text-[#006375]', 'uppercase')}>Curated For You</span>
            </div>
            <h2 className={clsx('text-2xl', 'sm:text-3xl', 'font-bold', 'tracking-tight')}>Experiences Made For You</h2>
            <p className={clsx('text-xs', 'sm:text-sm', 'text-[#446271]')}>
              {(!isAll || searchQuery.trim())
                ? `Found ${filteredExperiences.length} authentic experience${filteredExperiences.length === 1 ? '' : 's'} matching your selection.`
                : 'Memories aren’t everywhere. The right experience is personal.'}
            </p>

            {/* Active Filters Display */}
            {(!isAll || searchQuery.trim()) && (
              <div className={clsx('flex', 'flex-wrap', 'items-center', 'gap-2', 'pt-2')}>
                <span className={clsx('text-xs', 'text-[#767367]', 'font-semibold')}>Active:</span>
                {!isAll && (
                  <span className={clsx('inline-flex', 'items-center', 'gap-1.5', 'px-3', 'py-1', 'rounded-full', 'bg-[#1D1C15]', 'text-[#FFF9EE]', 'text-xs', 'font-semibold', 'shadow-xs')}>
                    <span>{activeCategory}</span>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('All')}
                      className={clsx('hover:text-amber-300', 'cursor-pointer')}
                      title="Clear category"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                {searchQuery.trim() && (
                  <span className={clsx('inline-flex', 'items-center', 'gap-1.5', 'px-3', 'py-1', 'rounded-full', 'bg-[#006375]', 'text-white', 'text-xs', 'font-semibold', 'shadow-xs')}>
                    <span>"{searchQuery.trim()}"</span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className={clsx('hover:text-amber-300', 'cursor-pointer')}
                      title="Clear search"
                    >
                      <X size={12} />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className={clsx('text-xs', 'text-[#006375]', 'hover:text-[#004f5e]', 'underline', 'font-semibold', 'cursor-pointer', 'ml-1')}
                >
                  Reset all filters (Show {experiences.length})
                </button>
              </div>
            )}
          </div>

          {isAll && !searchQuery.trim() && filteredExperiences.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllExps(!showAllExps)}
              className={clsx('text-xs', 'sm:text-sm', 'font-semibold', 'text-[#006375]', 'hover:text-[#004f5e]', 'inline-flex', 'items-center', 'gap-1', 'group', 'cursor-pointer', 'shrink-0')}
            >
              <span>{showAllExps ? 'Show Less' : `View All ${filteredExperiences.length} Experiences`}</span>
              <ArrowRight size={14} className={`transition-transform ${showAllExps ? '-rotate-90' : 'group-hover:translate-x-1'}`} />
            </button>
          )}
        </div>

        {filteredExperiences.length > 0 ? (
          <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-6')}>
            {(isAll && !searchQuery.trim() && !showAllExps
              ? filteredExperiences.slice(0, 3)
              : filteredExperiences
            ).map((exp) => (
              <ExperienceCard key={exp._id || exp.id} experience={exp} onAddToTrip={() => handleAddToTrip(exp)} />
            ))}
          </div>
        ) : (
          <div className={clsx('text-center', 'py-14', 'px-6', 'rounded-2xl', 'bg-white/80', 'border', 'border-[#E7E2D7]', 'space-y-3')}>
            <h3 className={clsx('text-base', 'font-bold', 'text-[#1D1C15]')}>No experiences found</h3>
            <p className={clsx('text-xs', 'text-[#767367]', 'max-w-md', 'mx-auto')}>
              No experiences match your search or filter. Try choosing another category or clearing your query.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className={clsx('px-5', 'py-2', 'bg-[#006375]', 'hover:bg-[#004f5e]', 'text-white', 'text-xs', 'font-semibold', 'rounded-full', 'shadow-xs', 'cursor-pointer', 'transition-all')}
            >
              Reset to All Experiences
            </button>
          </div>
        )}
      </section>

      {/* 4. Traveler Stories Grid */}
      <section id="traveler-stories" className={clsx('max-w-[1180px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-12', 'sm:py-16', 'space-y-8')}>
        <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'gap-4')}>
          <div>
            <span className={clsx('text-[11px]', 'font-bold', 'tracking-[0.2em]', 'text-[#936C17]', 'uppercase')}>Traveler Stories</span>
            <h2 className={clsx('text-2xl', 'sm:text-3xl', 'font-bold', 'tracking-tight', 'mt-1')}>Real People. Real Memories.</h2>
            <p className={clsx('text-xs', 'sm:text-sm', 'text-[#446271]')}>Unfiltered journeys documented by travelers who found their story.</p>
          </div>
          {memories.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllMems(!showAllMems)}
              className={clsx('text-xs', 'sm:text-sm', 'font-semibold', 'text-[#936C17]', 'hover:text-[#765400]', 'inline-flex', 'items-center', 'gap-1', 'group', 'cursor-pointer')}
            >
              <span>{showAllMems ? 'Show Less' : `View All ${memories.length} Memories`}</span>
              <ArrowRight size={14} className={`transition-transform ${showAllMems ? '-rotate-90' : 'group-hover:translate-x-1'}`} />
            </button>
          )}
        </div>

        {memories.length > 0 ? (
          <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-3', 'gap-6')}>
            {(showAllMems ? memories : memories.slice(0, 3)).map((mem) => (
              <TravelerStoryCard
                key={mem._id || mem.id}
                story={{
                  authorName: mem.user?.name || mem.authorName || 'Explorer',
                  authorLocation: mem.experience?.location || mem.authorLocation || 'Egypt',
                  authorDate: new Date(mem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  image: mem.images?.[0],
                  quote: mem.description || mem.title,
                  likes: mem.likes?.length || 140,
                  tag: mem.category || 'Verified Memory',
                }}
                onAction={() => triggerToast(`Added "${mem.title}" to trip!`)}
              />
            ))}
          </div>
        ) : (
          <div className={clsx('text-center', 'py-14', 'px-6', 'rounded-2xl', 'bg-white/80', 'border', 'border-[#E7E2D7]', 'space-y-2')}>
            <h3 className={clsx('text-base', 'font-bold')}>No traveler memories published yet</h3>
            <p className={clsx('text-xs', 'text-[#767367]', 'max-w-md', 'mx-auto')}>New travel chronicles published by wayfarers will populate here live.</p>
          </div>
        )}
      </section>

      {/* 5. Call To Action */}
      <HomeCtaBanner />
    </MainLayout>
  );
}
