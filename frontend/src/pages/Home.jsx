const clsx = (...classes) => classes.filter(Boolean).join(' ');
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { experiencesApi, memoriesApi } from '../services/api';

// Modular Home Components
import HomeHero from '../components/home/HomeHero';
import HomeStoryEngine from '../components/home/HomeStoryEngine';
import ExperienceCard from '../components/home/ExperienceCard';
import TravelerStoryCard from '../components/home/TravelerStoryCard';
import HomeCtaBanner from '../components/home/HomeCtaBanner';

const CATEGORIES = [
  'All (12)', 'Sunset', 'Beach', 'Photography', 'Food',
  'History', 'Adventure', 'Nature', 'Relaxation'
];
const Home = () => {
  const [activeCategory, setActiveCategory] = useState('All (12)');
  const [searchQuery, setSearchQuery] = useState('');

  // Real Database Data
  const [experiences, setExperiences] = useState([]);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllExperiences, setShowAllExperiences] = useState(false);
  const [showAllMemories, setShowAllMemories] = useState(false);

  // Interactive States & Feedback
  const [likedDahab, setLikedDahab] = useState(false);
  const [dahabLikes, setDahabLikes] = useState(547);
  const [savedDahab, setSavedDahab] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [tripToast, setTripToast] = useState('');

  // 🔄 Fetch Live Experiences & Memories from MongoDB
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const expRes = await experiencesApi.getExperiences({ limit: 20 });
        const rawExperiences = expRes?.data?.data?.experiences || expRes?.data?.experiences || [];
        if (rawExperiences.length > 0) {
          setExperiences(rawExperiences);
        }

        const memRes = await memoriesApi.getMemories({ limit: 20 });
        const rawMemories = memRes?.data?.data?.memories || memRes?.data?.memories || [];
        if (rawMemories.length > 0) {
          setMemories(rawMemories);
        }
      } catch (err) {
        console.warn('Notice: Using database with fallback defaults:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handlers
  const handleLikeDahab = () => {
    if (likedDahab) {
      setDahabLikes((prev) => prev - 1);
      setLikedDahab(false);
    } else {
      setDahabLikes((prev) => prev + 1);
      setLikedDahab(true);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2500);
    } catch {
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2500);
    }
  };

  const handleAddToTrip = (experienceName) => {
    setTripToast(`Added "${experienceName}" to your trip ledger!`);
    setTimeout(() => setTripToast(''), 3000);
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  // 🔍 Filtered Experiences based on Category or Search
  const filteredExperiences = experiences.filter((exp) => {
    const matchesSearch = !searchQuery ||
      exp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.location?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeCategory === 'All (12)') return matchesSearch;
    const cleanCat = activeCategory.split(' ')[0].toLowerCase();
    const matchesCat =
      exp.category?.toLowerCase().includes(cleanCat) ||
      (exp.moods && exp.moods.some((m) => m.toLowerCase().includes(cleanCat)));

    return matchesSearch && matchesCat;
  });

  // Extract Dahab memory and experience from live MongoDB data
  const dahabMemory = memories.find((m) => m.title?.toLowerCase().includes('sunset') || m.experience?.name?.toLowerCase().includes('dahab')) || memories[0];
  const dahabExperience = experiences.find((e) => e.name?.toLowerCase().includes('dahab')) || experiences[0];

  // Curated Experiences (Loaded from MongoDB)
  const curatedExperiences = filteredExperiences.filter((e) => !e.name?.toLowerCase().includes('dahab sunset escape')).slice(0, 3);

  // Traveler Stories (Loaded from MongoDB)
  const travelerStories = memories.filter((m) => !m.title?.toLowerCase().includes('quietest sunset')).slice(0, 3);

  return (
    <div className={clsx('min-h-screen', 'bg-[#FFF9EE]', 'flex', 'flex-col', 'font-sans', 'text-[#1D1C15]', 'selection:bg-[#FFDEA6]', 'selection:text-[#1D1C15]')}>
      {/* Toast Notifications */}
      {shareToast && (
        <div className={clsx('fixed', 'bottom-6', 'right-6', 'z-50', 'bg-[#1D1C15]', 'text-[#FFDEA6]', 'px-4', 'py-2.5', 'rounded-full', 'shadow-2xl', 'text-xs', 'font-semibold', 'flex', 'items-center', 'gap-2', 'animate-in', 'fade-in', 'slide-in-from-bottom-2')}>
          <Check size={14} className="text-emerald-400" />
          <span>Story link copied to clipboard!</span>
        </div>
      )}

      {tripToast && (
        <div className={clsx('fixed', 'bottom-6', 'right-6', 'z-50', 'bg-[#006375]', 'text-white', 'px-4', 'py-2.5', 'rounded-full', 'shadow-2xl', 'text-xs', 'font-semibold', 'flex', 'items-center', 'gap-2', 'animate-in', 'fade-in', 'slide-in-from-bottom-2')}>
          <CheckCircle2 size={15} className="text-[#FFDEA6]" />
          <span>{tripToast}</span>
        </div>
      )}

      {/* 🏛️ Main Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* 1. 🌅 Hero Section with Search & Categories */}
        <HomeHero
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          categories={CATEGORIES}
          onScrollToSection={scrollToSection}
        />

        {/* 2. ⚡ The Story Transformation Engine (Live from MongoDB) */}
        <HomeStoryEngine
          memory={dahabMemory}
          experience={dahabExperience}
          likedDahab={likedDahab}
          dahabLikes={dahabLikes}
          handleLikeDahab={handleLikeDahab}
          savedDahab={savedDahab}
          setSavedDahab={setSavedDahab}
          handleShare={handleShare}
          handleAddToTrip={handleAddToTrip}
        />

        {/* 3. 🌿 Curated For You - Experiences Made For You (Live from MongoDB) */}
        <section id="curated-experiences" className={clsx('max-w-[1180px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-12', 'sm:py-16', 'space-y-8')}>
          <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'gap-4')}>
            <div>
              <span className={clsx('text-[11px]', 'font-bold', 'tracking-[0.2em]', 'text-[#006375]', 'uppercase')}>
                Curated For You
              </span>
              <h2 className={clsx('text-2xl', 'sm:text-3xl', 'font-bold', 'text-[#1D1C15]', 'tracking-tight', 'mt-1')}>
                Experiences Made For You
              </h2>
              <p className={clsx('text-xs', 'sm:text-sm', 'text-[#446271]', 'mt-0.5')}>
                Memories aren’t everywhere. The right experience is personal.
              </p>
            </div>

            {filteredExperiences.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllExperiences(!showAllExperiences)}
                className={clsx('text-xs', 'sm:text-sm', 'font-semibold', 'text-[#006375]', 'hover:text-[#004f5e]', 'inline-flex', 'items-center', 'gap-1', 'self-start', 'sm:self-auto', 'group', 'cursor-pointer')}
              >
                <span>{showAllExperiences ? 'Show Less' : `View All ${filteredExperiences.length} Experiences Available`}</span>
                <ArrowRight size={14} className={clsx('transition-transform', showAllExperiences ? '-rotate-90' : 'group-hover:translate-x-1')} />
              </button>
            )}
          </div>

          {/* Reusable Experience Cards Grid (Live from MongoDB) or Empty State */}
          {filteredExperiences.length > 0 ? (
            <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'gap-6')}>
              {(showAllExperiences ? filteredExperiences : filteredExperiences.slice(0, 3)).map((exp) => (
                <ExperienceCard
                  key={exp._id || exp.id}
                  experience={exp}
                  onAddToTrip={handleAddToTrip}
                />
              ))}
            </div>
          ) : (
            <div className={clsx('text-center', 'py-14', 'px-6', 'rounded-2xl', 'bg-white/80', 'border', 'border-[#E7E2D7]', 'space-y-2.5', 'shadow-2xs')}>
              <h3 className={clsx('text-base', 'font-bold', 'text-[#1D1C15]')}>
                No experiences recorded in the database yet
              </h3>
              <p className={clsx('text-xs', 'text-[#767367]', 'max-w-md', 'mx-auto')}>
                There are currently no active experiences matching this category or search criteria.
              </p>
            </div>
          )}
        </section>

        {/* 4. 📖 Traveler Stories - Real People. Real Memories (Live from MongoDB) */}
        <section id="traveler-stories" className={clsx('max-w-[1180px]', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-12', 'sm:py-16', 'space-y-8')}>
          <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'gap-4')}>
            <div className={clsx('space-y-1')}>
              <span className={clsx('text-[11px]', 'font-bold', 'tracking-[0.2em]', 'text-[#936C17]', 'uppercase')}>
                Traveler Stories
              </span>
              <h2 className={clsx('text-2xl', 'sm:text-3xl', 'md:text-4xl', 'font-bold', 'text-[#1D1C15]', 'tracking-tight')}>
                Real People. Real Memories.
              </h2>
              <p className={clsx('text-xs', 'sm:text-sm', 'text-[#446271]', 'max-w-xl')}>
                Unfiltered journeys documented by travelers who found their story.
              </p>
            </div>

            {memories.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllMemories(!showAllMemories)}
                className={clsx('text-xs', 'sm:text-sm', 'font-semibold', 'text-[#936C17]', 'hover:text-[#765400]', 'inline-flex', 'items-center', 'gap-1', 'self-start', 'sm:self-auto', 'group', 'cursor-pointer')}
              >
                <span>{showAllMemories ? 'Show Less' : `View All ${memories.length} Memories Available`}</span>
                <ArrowRight size={14} className={clsx('transition-transform', showAllMemories ? '-rotate-90' : 'group-hover:translate-x-1')} />
              </button>
            )}
          </div>

          {/* Reusable Traveler Story Cards Grid (Live from MongoDB) or Empty State */}
          {memories.length > 0 ? (
            <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-3', 'gap-6')}>
              {(showAllMemories ? memories : memories.slice(0, 3)).map((mem) => (
                <TravelerStoryCard
                  key={mem._id || mem.id}
                  story={{
                    authorName: mem.user?.name || mem.authorName || 'Explorer',
                    authorLocation: mem.experience?.location || mem.authorLocation || 'Egypt',
                    authorDate: new Date(mem.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    image: mem.images?.[0],
                    quote: mem.description || mem.title,
                    likes: mem.likes || Math.floor((mem.rating || 5) * 140),
                    tag: mem.tag || 'Verified Memory',
                  }}
                  onAction={() => handleAddToTrip(mem.title || 'Memory Experience')}
                />
              ))}
            </div>
          ) : (
            <div className={clsx('text-center', 'py-14', 'px-6', 'rounded-2xl', 'bg-white/80', 'border', 'border-[#E7E2D7]', 'space-y-2.5', 'shadow-2xs')}>
              <h3 className={clsx('text-base', 'font-bold', 'text-[#1D1C15]')}>
                No traveler memories published in the journal yet
              </h3>
              <p className={clsx('text-xs', 'text-[#767367]', 'max-w-md', 'mx-auto')}>
                Your archive does not have recorded traveler memories yet. New stories will populate in real-time.
              </p>
            </div>
          )}
        </section>

        {/* 5. ✍️ Bottom Call to Action Banner */}
        <HomeCtaBanner />
      </main>

      {/* 🏛️ Main Footer */}
      <Footer />
    </div>
  );
};

export default Home;
