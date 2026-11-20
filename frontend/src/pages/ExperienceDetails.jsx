import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { savedManager } from '../services/savedManager';
import { tripManager } from '../services/tripManager';
import {
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  Check,
  CheckCircle2,
  Bookmark,
  Share2,
  Plus,
  Compass,
  ArrowRight,
  Heart,
  Hotel,
  Coffee,
  Camera,
  Car,
  ChevronRight,
  Quote,
  Map as MapIcon,
  Image as ImageIcon,
} from 'lucide-react';

const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const createMilestonePinIcon = (numberStr) => {
  const safeNum = escapeHtml(String(numberStr));
  return L.divIcon({
    className: 'custom-milestone-pin',
    html: `
      <div style="
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #147d92;
        color: #ffffff;
        font-family: Manrope, sans-serif;
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2.5px solid #ffffff;
        box-shadow: 0 4px 12px rgba(20, 125, 146, 0.45);
        cursor: pointer;
      ">
        ${safeNum}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

export default function ExperienceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [relatedExperiences, setRelatedExperiences] = useState([]);
  const [experienceMemories, setExperienceMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(() => savedManager.isExperienceSaved(id));
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(id));
  const [toast, setToast] = useState({ show: false, msg: '' });
  const [, setSelectedPhoto] = useState(null);
  const [milestoneViewMode, setMilestoneViewMode] = useState('map');

  const triggerToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3200);
  };

  const handleToggleSave = () => {
    if (!experience) return;
    const res = savedManager.toggleSaveExperience(experience);
    setIsSaved(res.saved);
    triggerToast(res.saved ? 'Preserved in your Saved Sanctuaries!' : 'Removed from Saved collection');
  };

  const handleAddTrip = async () => {
    if (!experience || isAdded) return;
    const res = await tripManager.addExperienceToTrip(experience);
    if (res.needAuth) {
      triggerToast('Please sign in to add sanctuaries to your expedition logbook.');
      setTimeout(() => navigate('/login'), 1800);
      return;
    }
    if (res.success || res.alreadyInTrip) {
      setIsAdded(true);
      triggerToast(res.message);
    } else {
      triggerToast(res.message || 'Unable to update expedition ledger.');
    }
  };

  useEffect(() => {
    const handleTripChanged = (e) => {
      const expId = e?.detail?.expId;
      const targetId = experience?._id || experience?.id || id;
      if (!expId || String(expId) === String(targetId)) {
        setIsAdded(tripManager.isExperienceInTrip(targetId));
      }
    };
    window.addEventListener('echo:trip-changed', handleTripChanged);
    return () => window.removeEventListener('echo:trip-changed', handleTripChanged);
  }, [id, experience]);

  useEffect(() => {
    let isMounted = true;
    const fetchExperience = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/experiences/${id}`);
        const item = res?.data?.experience || res?.experience || res?.data?.data?.experience || res?.data || null;
        const resolved = item?.experience || item;
        if (isMounted) {
          setExperience(resolved);
          if (resolved) {
            const expId = resolved._id || resolved.id || id;
            setIsSaved(savedManager.isExperienceSaved(expId));
            setIsAdded(tripManager.isExperienceInTrip(expId));
          }
        }
      } catch (err) {
        if (isMounted) setExperience(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchExperience();
    return () => { isMounted = false; };
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    const fetchRelatedAndMemories = async () => {
      try {
        const [expRes, memRes] = await Promise.all([
          api.get('/experiences').catch(() => ({ data: { experiences: [] } })),
          api.get('/memories').catch(() => ({ data: { memories: [] } })),
        ]);

        if (!isMounted) return;

        const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
        if (Array.isArray(expList)) {
          const filtered = expList.filter((exp) => String(exp._id || exp.id) !== String(id));
          setRelatedExperiences(filtered.slice(0, 3));
        }

        const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
        if (Array.isArray(memList)) {
          const matched = memList.filter((m) => {
            const expId = m.experience?._id || m.experience?.id || m.experience;
            return String(expId) === String(id);
          });
          setExperienceMemories(matched);
        }
      } catch {
        if (isMounted) {
          setRelatedExperiences([]);
          setExperienceMemories([]);
        }
      }
    };
    if (id) fetchRelatedAndMemories();
    return () => { isMounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-3">
          <div className="w-8 h-8 border-2 border-[#006375] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold tracking-wider text-[#006375] uppercase">
            Loading Experience from Archive...
          </span>
        </div>
        <Footer />
      </div>
    );
  }

  // Edge case: Handle non-existent Experience in database
  if (!experience) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#f3ede2] text-[#147d92] flex items-center justify-center shadow-xs border border-[#ede8dd]">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">Experience Not Found</h2>
          <p className="text-[#6e797c] text-sm max-w-md">
            The requested experience could not be found or may have been updated. Explore other authentic Egyptian sanctuaries.
          </p>
          <div className="flex items-center justify-center gap-3 mt-2">
            <Link
              to="/experiences"
              className="bg-[#006375] hover:bg-[#004f5e] text-white px-6 py-2.5 rounded-full font-semibold text-xs tracking-wider transition-all shadow-xs"
            >
              Return to Experiences
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const title = experience.name || experience.title || 'Untitled Experience';
  const matchPercentage = experience.matchPercentage || 95;
  const location = experience.location || 'Egypt';
  const duration = experience.duration ? `${experience.duration} ${typeof experience.duration === 'number' ? 'Hours' : ''}` : 'Flexible';
  const price = experience.price || 0;
  const heroImage = experience.images?.[0] || experience.heroImage || experience.image || '/hero-pyramids.jpg';
  const moodTags = (Array.isArray(experience.moods) && experience.moods.length > 0)
    ? experience.moods
    : (Array.isArray(experience.moodTags) && experience.moodTags.length > 0 ? experience.moodTags : ['Culture', 'History']);

  const matchDna = (Array.isArray(experience.matchDna) && experience.matchDna.length > 0)
    ? experience.matchDna
    : [
        {
          title: 'Slow-Paced Immersion',
          desc: 'Curated timing allowing you to linger, observe, and connect without tourist rush.',
        },
        {
          title: 'Authentic Heritage Context',
          desc: `Direct encounters with local culture and time-honored traditions in ${location}.`,
        },
        {
          title: 'Conscious Travel Footprint',
          desc: 'Designed in partnership with local guides to support native communities.',
        },
      ];

  const rawNarrative = experience.description || experience.editorialNarrative || '';
  const editorialNarrative = typeof rawNarrative === 'string'
    ? {
        chapter: 'CHAPTER 1: THE ESSENCE',
        headline: title,
        text1: rawNarrative || `Immerse yourself in this curated slow-travel voyage through ${location}.`,
        text2: `Designed for conscious travelers seeking mindful connection, heritage appreciation, and tranquil discovery in ${location}.`,
        quote: 'Slow travel is not just about moving through places, but letting places move through you.',
        quoteAuthor: 'Echo Egypt Heritage Ledger',
      }
    : {
        chapter: rawNarrative?.chapter || 'CHAPTER 1: THE ESSENCE',
        headline: rawNarrative?.headline || title,
        text1: rawNarrative?.text1 || rawNarrative?.description || `Immerse yourself in ${location}.`,
        text2: rawNarrative?.text2 || '',
        quote: rawNarrative?.quote,
        quoteAuthor: rawNarrative?.quoteAuthor || 'Echo Egypt Archive',
      };

  const rawWhatsIncluded = (Array.isArray(experience.whatsIncluded) && experience.whatsIncluded.length > 0)
    ? experience.whatsIncluded
    : [
        { title: 'Private Local Guide', desc: 'Licensed heritage keepers guiding your voyage.', tag: 'HERITAGE' },
        { title: 'Authentic Refreshments', desc: 'Curated seasonal Egyptian tastings and tea.', tag: 'CULINARY' },
        { title: 'Permits & Access', desc: 'All sanctuary admissions and route logistics arranged.', tag: 'CONCIERGE' },
        { title: 'Chauffeured Transit', desc: 'Comfortable, air-conditioned slow mobility.', tag: 'MOBILITY' },
      ];

  const whatsIncluded = rawWhatsIncluded.map((item, idx) => {
    if (typeof item === 'string') {
      const defaultTags = ['HERITAGE', 'CULINARY', 'CONCIERGE', 'MOBILITY'];
      return {
        title: item,
        desc: 'Included in this curated slow-travel itinerary.',
        tag: defaultTags[idx % defaultTags.length],
      };
    }
    return item;
  });

  const coordsLat = experience.coordinates?.lat || 30.0444;
  const coordsLng = experience.coordinates?.lng || 31.2357;

  const milestones = (Array.isArray(experience.milestones) && experience.milestones.length > 0)
    ? experience.milestones
    : [
        {
          id: 1,
          title: 'Heritage Meeting & Welcome',
          time: '09:00 AM',
          desc: `Meet your slow-travel guide and embark into ${location}.`,
          lat: coordsLat,
          lng: coordsLng,
        },
        {
          id: 2,
          title: 'Living Sanctuary Immersion',
          time: '12:00 PM',
          desc: 'Unhurried exploration of historic pathways and local crafts.',
          lat: coordsLat + 0.008,
          lng: coordsLng + 0.008,
        },
        {
          id: 3,
          title: 'Sunset Tea & Local Hospitality',
          time: '04:30 PM',
          desc: 'Panoramic viewpoints and authentic Egyptian hospitality.',
          lat: coordsLat - 0.006,
          lng: coordsLng - 0.004,
        },
      ];

  const memories = experienceMemories.length > 0
    ? experienceMemories
    : (Array.isArray(experience.memories) ? experience.memories : []);

  return (
    <div className={clsx('min-h-screen', 'bg-[#fff9ee]', 'text-[#1d1c15]', 'selection:bg-[#ffdea6]', 'flex', 'flex-col', 'justify-between', 'font-sans')}>
      <Navbar />
      {/* Main Editorial Content Container */}
      <div className={clsx('flex-1', 'max-w-[1240px]', 'w-full', 'mx-auto', 'px-4', 'sm:px-6', 'lg:px-8', 'py-6', 'md:py-10', 'flex', 'flex-col', 'gap-8', 'md:gap-14', 'pb-28')}>

        {/* Top Breadcrumbs & Back Navigation */}
        <nav className={clsx('flex', 'items-center', 'justify-between', 'gap-4', 'text-[13px]', 'font-medium', 'text-[#6e797c]', 'border-b', 'border-[#ede8dd]/60', 'pb-4')}>
          <div className={clsx('flex', 'items-center', 'gap-2', 'overflow-hidden', 'text-ellipsis', 'whitespace-nowrap')}>
            <Link to="/explore" className={clsx('hover:text-[#147d92]', 'transition-colors')}>
              Explore
            </Link>
            <ChevronRight className={clsx('w-3.5', 'h-3.5', 'text-[#bec8cc]', 'shrink-0')} />
            <Link to="/search" className={clsx('hover:text-[#147d92]', 'transition-colors')}>
              Experiences
            </Link>
            <ChevronRight className={clsx('w-3.5', 'h-3.5', 'text-[#bec8cc]', 'shrink-0')} />
            <span className={clsx('text-[#1d1c15]', 'font-semibold', 'truncate', 'max-w-[200px]', 'sm:max-w-[400px]')}>
              {title}
            </span>
          </div>

          <Link
            to="/explore"
            className={clsx('flex', 'items-center', 'gap-1.5', 'text-[#147d92]', 'hover:text-[#006375]', 'font-bold', 'text-[13px]', 'transition-colors', 'shrink-0')}
          >
            <span>← Back to Explore</span>
          </Link>
        </nav>

        {/* Section 01: Hero Cinematic Banner */}
        <section className={clsx('relative', 'w-full', 'rounded-[24px]', 'overflow-hidden', 'shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]', 'border', 'border-[#ede8dd]')}>
          <div className={clsx('relative', 'h-[480px]', 'md:h-[540px]', 'w-full', 'flex', 'flex-col', 'justify-end', 'p-6', 'sm:p-10', 'md:p-12')}>
            {/* Background Image */}
            <img
              src={heroImage}
              alt={title}
              className={clsx('absolute', 'inset-0', 'w-full', 'h-full', 'object-cover')}
            />
            {/* Editorial Dark Scrim Gradient (Matching Figma) */}
            <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-t', 'from-[rgba(50,48,41,0.95)]', 'via-[rgba(50,48,41,0.5)]', 'to-transparent', 'pointer-events-none')} />

            {/* Overlaid Metadata Content */}
            <div className={clsx('relative', 'z-10', 'flex', 'flex-col', 'gap-4', 'max-w-[900px]', 'text-white')}>
              {/* Top Row: Match Pill & Mood Badges */}
              <div className={clsx('flex', 'flex-wrap', 'items-center', 'gap-2.5')}>
                <div className={clsx('bg-[#fff9ee]/95', 'backdrop-blur-[6px]', 'text-[#1d1c15]', 'text-[13px]', 'font-bold', 'px-3.5', 'py-1.5', 'rounded-full', 'shadow-md', 'flex', 'items-center', 'gap-1.5')}>
                  <Sparkles className={clsx('w-4', 'h-4', 'text-[#765400]')} />
                  <span>{matchPercentage}% Match For You</span>
                </div>

                {moodTags.map((tag) => (
                  <span
                    key={tag}
                    className={clsx('backdrop-blur-[6px]', 'bg-[#fff9ee]/20', 'text-[#fff9ee]', 'text-[12px]', 'font-semibold', 'px-3', 'py-1', 'rounded-full', 'border', 'border-white/10')}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Heading 1 - Title */}
              <h1 className={clsx('text-[38px]', 'sm:text-[52px]', 'md:text-[64px]', 'font-extrabold', 'tracking-tight', 'leading-[1.05]', 'drop-shadow-md', 'text-white')}>
                {title}
              </h1>

              {/* Geographic Metadata Bar */}
              <div className={clsx('flex', 'flex-wrap', 'items-center', 'gap-4', 'sm:gap-6', 'text-[#ede8dd]', 'text-[14px]', 'font-semibold', 'pt-1')}>
                <div className={clsx('flex', 'items-center', 'gap-1.5')}>
                  <MapPin className={clsx('w-4', 'h-4', 'text-[#ffdea6]')} />
                  <span>{location}</span>
                </div>
                <span className="text-[#bec8cc]/60">•</span>
                <div className={clsx('flex', 'items-center', 'gap-1.5')}>
                  <Clock className={clsx('w-4', 'h-4', 'text-[#ffdea6]')} />
                  <span>{duration}</span>
                </div>
                <span className="text-[#bec8cc]/60">•</span>
                <div className={clsx('flex', 'items-center', 'gap-1.5')}>
                  <DollarSign className={clsx('w-4', 'h-4', 'text-[#ffdea6]')} />
                  <span>From {price.toLocaleString()} EGP / traveler</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02 & 03: Dual Essay (Match DNA + Editorial Narrative) */}
        <section className={clsx('grid', 'grid-cols-1', 'lg:grid-cols-12', 'gap-8', 'items-start')}>
          {/* Left Column (5 cols): Why This Matches You */}
          <div className={clsx('lg:col-span-5', 'bg-[#f3ede2]', 'rounded-[20px]', 'p-6', 'sm:p-8', 'border', 'border-[#ede8dd]', 'shadow-sm', 'flex', 'flex-col', 'gap-6')}>
            <div className={clsx('flex', 'items-center', 'justify-between', 'border-b', 'border-[#e7e2d7]', 'pb-4')}>
              <div className={clsx('flex', 'items-center', 'gap-2')}>
                <Sparkles className={clsx('w-5', 'h-5', 'text-[#765400]')} />
                <h2 className={clsx('text-[#1d1c15]', 'text-[20px]', 'md:text-[22px]', 'font-semibold')}>
                  Why This Matches You
                </h2>
              </div>
              <span className={clsx('bg-[#ffdea6]', 'text-[#271900]', 'text-[13px]', 'font-bold', 'px-2.5', 'py-1', 'rounded-[6px]')}>
                {matchPercentage}%
              </span>
            </div>

            {/* Checklist */}
            <div className={clsx('flex', 'flex-col', 'gap-4')}>
              {matchDna.map((item, idx) => (
                <div key={idx} className={clsx('flex', 'items-start', 'gap-3')}>
                  <div className={clsx('w-6', 'h-6', 'rounded-full', 'bg-[#c4e4f6]', 'text-[#006375]', 'flex', 'items-center', 'justify-center', 'shrink-0', 'mt-0.5')}>
                    <Check className={clsx('w-3.5', 'h-3.5', 'stroke-[3]')} />
                  </div>
                  <div>
                    <h4 className={clsx('text-[#1d1c15]', 'font-semibold', 'text-[15px]', 'leading-snug')}>
                      {item.title}
                    </h4>
                    <p className={clsx('text-[#3e484c]', 'text-[13px]', 'leading-[19px]', 'mt-0.5')}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Aesthetic Radar / DNA Tag */}
            <div className={clsx('bg-white/80', 'rounded-[14px]', 'p-4', 'border', 'border-[#ede8dd]', 'flex', 'items-center', 'gap-3', 'mt-2')}>
              <div className={clsx('w-9', 'h-9', 'rounded-full', 'bg-[#147d92]/10', 'text-[#147d92]', 'flex', 'items-center', 'justify-center', 'shrink-0')}>
                <Compass className={clsx('w-5', 'h-5')} />
              </div>
              <div>
                <span className={clsx('text-[#1d1c15]', 'text-[13px]', 'font-bold', 'block')}>
                  Aesthetic: Bohemian Profile
                </span>
                <span className={clsx('text-[#6e797c]', 'text-[11px]')}>
                  Applied yesterday from your recent book-marking history.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Editorial Narrative */}
          <div className={clsx('lg:col-span-7', 'flex', 'flex-col', 'gap-6', 'lg:pl-4')}>
            <div>
              <span className={clsx('text-[#765400]', 'text-[12px]', 'font-bold', 'tracking-widest', 'uppercase')}>
                {editorialNarrative?.chapter || 'CHAPTER 1: THE SETTING'}
              </span>
              <h2 className={clsx('text-[#1d1c15]', 'text-[30px]', 'md:text-[38px]', 'font-semibold', 'tracking-tight', 'leading-[1.15]', 'mt-1')}>
                {editorialNarrative?.headline || 'Melancholic Romance on the Mediterranean Shore'}
              </h2>
            </div>

            <div className={clsx('text-[#3e484c]', 'text-[16px]', 'md:text-[17px]', 'leading-[29px]', 'flex', 'flex-col', 'gap-4')}>
              <p>{editorialNarrative?.text1}</p>
              <p>{editorialNarrative?.text2}</p>
            </div>

            {/* Pull Quote */}
            {editorialNarrative?.quote && (
              <div className={clsx('bg-[#f9f3e8]', 'border-l-4', 'border-[#147d92]', 'rounded-r-[16px]', 'p-5', 'md:p-6', 'flex', 'flex-col', 'gap-2', 'mt-2')}>
                <Quote className={clsx('w-6', 'h-6', 'text-[#147d92]/40')} />
                <p className={clsx('text-[#1d1c15]', 'font-serif', 'italic', 'text-[17px]', 'md:text-[18px]', 'leading-[28px]')}>
                  {editorialNarrative.quote}
                </p>
                <span className={clsx('text-[#765400]', 'text-[12px]', 'font-semibold', 'tracking-wide')}>
                  — {editorialNarrative.quoteAuthor}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Section 04: What's Included & Quick Details */}
        <section className={clsx('flex', 'flex-col', 'gap-6')}>
          <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'border-b', 'border-[#ede8dd]', 'pb-4', 'gap-2')}>
            <div>
              <span className={clsx('text-[#765400]', 'text-[12px]', 'font-bold', 'tracking-widest', 'uppercase')}>
                CURATED ARCHITECTURE
              </span>
              <h2 className={clsx('text-[#1d1c15]', 'text-[26px]', 'md:text-[32px]', 'font-semibold', 'tracking-tight', 'mt-1')}>
                What Is Included
              </h2>
            </div>
            <span className={clsx('text-[#6e797c]', 'text-[13px]', 'italic')}>
              All logistics arranged with verified heritage keepers.
            </span>
          </div>

          <div className={clsx('grid', 'grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-4', 'gap-5')}>
            {whatsIncluded.map((item, idx) => (
              <div
                key={idx}
                className={clsx('bg-white', 'rounded-[16px]', 'p-5', 'border', 'border-[#ede8dd]', 'shadow-sm', 'flex', 'flex-col', 'justify-between', 'gap-4', 'hover:shadow-md', 'transition-shadow')}
              >
                <div className={clsx('flex', 'flex-col', 'gap-3')}>
                  <div className={clsx('w-10', 'h-10', 'rounded-[12px]', 'bg-[#f3ede2]', 'text-[#147d92]', 'flex', 'items-center', 'justify-center')}>
                    {idx === 0 && <Hotel className={clsx('w-5', 'h-5')} />}
                    {idx === 1 && <Coffee className={clsx('w-5', 'h-5')} />}
                    {idx === 2 && <Camera className={clsx('w-5', 'h-5')} />}
                    {idx === 3 && <Car className={clsx('w-5', 'h-5')} />}
                  </div>
                  <h4 className={clsx('text-[#1d1c15]', 'text-[17px]', 'font-bold')}>{item.title}</h4>
                  <p className={clsx('text-[#3e484c]', 'text-[13px]', 'leading-[21px]')}>{item.desc}</p>
                </div>

                <div className={clsx('pt-2', 'border-t', 'border-[#f3ede2]')}>
                  <span className={clsx('text-[#765400]', 'text-[11px]', 'font-semibold')}>
                    {item.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 05: Real Memories From This Journey */}
        <section className={clsx('flex', 'flex-col', 'gap-6')}>
          <div className={clsx('flex', 'flex-col', 'sm:flex-row', 'sm:items-end', 'justify-between', 'border-b', 'border-[#ede8dd]', 'pb-4', 'gap-2')}>
            <div>
              <span className={clsx('text-[#936c17]', 'text-[12px]', 'font-bold', 'tracking-widest', 'uppercase')}>
                VIVID EXPERIENCES
              </span>
              <h2 className={clsx('text-[#1d1c15]', 'text-[26px]', 'md:text-[32px]', 'font-semibold', 'tracking-tight', 'mt-1')}>
                Real Memories From This Journey
              </h2>
            </div>

            {memories.length > 0 && (
              <Link
                to="/memories"
                className={clsx('text-[#147d92]', 'hover:text-[#0e5c6b]', 'text-[14px]', 'font-semibold', 'flex', 'items-center', 'gap-1', 'transition-colors')}
              >
                <span>Explore all {memories.length} {memories.length === 1 ? 'memory' : 'memories'}</span>
                <ArrowRight className={clsx('w-4', 'h-4')} />
              </Link>
            )}
          </div>

          {memories.length > 0 ? (
            <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-6')}>
              {memories.map((mem) => {
                const memAuthor = mem.user?.name || mem.authorName || 'Anonymous Voyager';
                const memAvatar = mem.user?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
                const memRole = mem.user?.badge || 'Slow Voyager';
                const memDate = mem.createdAt ? new Date(mem.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recent';
                const memPhotos = (Array.isArray(mem.images) && mem.images.length > 0) ? mem.images : [heroImage];

                return (
                  <div
                    key={mem._id || mem.id}
                    className={clsx('bg-white', 'rounded-[18px]', 'p-6', 'border', 'border-[#ede8dd]', 'shadow-sm', 'flex', 'flex-col', 'justify-between', 'gap-5')}
                  >
                    <div className={clsx('flex', 'flex-col', 'gap-3')}>
                      <div className={clsx('flex', 'items-center', 'justify-between')}>
                        <div className={clsx('flex', 'items-center', 'gap-3')}>
                          <img
                            src={memAvatar}
                            alt={memAuthor}
                            className={clsx('w-10', 'h-10', 'rounded-full', 'object-cover', 'border', 'border-[#147d92]')}
                          />
                          <div>
                            <div className={clsx('text-[#1d1c15]', 'font-bold', 'text-[15px]')}>{memAuthor}</div>
                            <div className={clsx('text-[#6e797c]', 'text-[12px]')}>{memRole} • {memDate}</div>
                          </div>
                        </div>
                        <span className={clsx('text-[#6e797c]', 'text-[11px]', 'bg-[#f3ede2]', 'px-2.5', 'py-1', 'rounded-full')}>
                          {memPhotos.length} {memPhotos.length === 1 ? 'Photo' : 'Photos'} included
                        </span>
                      </div>

                      <p className={clsx('text-[#1d1c15]', 'text-[15px]', 'leading-[26px]', 'italic')}>
                        “{mem.description || mem.title}”
                      </p>

                      {/* Photo Gallery Grid */}
                      <div className={clsx('grid', 'grid-cols-3', 'gap-2', 'h-[110px]', 'rounded-[10px]', 'overflow-hidden', 'mt-1')}>
                        {memPhotos.slice(0, 3).map((p, i) => (
                          <div
                            key={i}
                            onClick={() => setSelectedPhoto(p)}
                            className={clsx('h-full', 'overflow-hidden', 'cursor-pointer')}
                          >
                            <img
                              src={p}
                              alt=""
                              className={clsx('w-full', 'h-full', 'object-cover', 'hover:scale-105', 'transition-transform')}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className={clsx('border-t', 'border-[#f3ede2]', 'pt-3', 'flex', 'items-center', 'justify-between')}>
                      <span className={clsx('text-[#6e797c]', 'text-[12px]', 'font-semibold', 'flex', 'items-center', 'gap-1.5')}>
                        <Heart className={clsx('w-3.5', 'h-3.5', 'text-[#e11d48]')} />
                        {mem.likes?.length || 0} travelers inspired
                      </span>

                      <Link
                        to="/create-memory"
                        className={clsx('text-[#147d92]', 'hover:text-[#0e5c6b]', 'text-[13px]', 'font-semibold', 'border', 'border-[#147d92]/30', 'px-3.5', 'py-1.5', 'rounded-[8px]', 'hover:bg-[#147d92]/5', 'transition-colors', 'flex', 'items-center', 'gap-1.5')}
                      >
                        <span>Share Memory</span>
                        <ArrowRight className={clsx('w-3.5', 'h-3.5')} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={clsx('bg-white/80', 'rounded-[18px]', 'p-8 sm:p-10', 'border', 'border-[#ede8dd]', 'text-center', 'flex', 'flex-col', 'items-center', 'gap-3')}>
              <div className={clsx('w-12', 'h-12', 'rounded-full', 'bg-[#f3ede2]', 'text-[#936c17]', 'flex', 'items-center', 'justify-center')}>
                <Quote className={clsx('w-6', 'h-6')} />
              </div>
              <h3 className={clsx('text-lg', 'font-serif', 'font-bold', 'text-[#1d1c15]')}>
                No Traveler Memories Yet
              </h3>
              <p className={clsx('text-[#6e797c]', 'text-xs sm:text-sm', 'max-w-md', 'leading-relaxed')}>
                This sanctuary is waiting for its first slow voyager chronicle. Journey here and be the first to record your living impressions.
              </p>
              <Link
                to="/create-memory"
                className={clsx('mt-2', 'bg-[#006375]', 'hover:bg-[#004f5e]', 'text-white', 'text-xs', 'font-semibold', 'px-5', 'py-2.5', 'rounded-full', 'shadow-xs', 'transition-all')}
              >
                Share the First Memory
              </Link>
            </div>
          )}
        </section>

        {/* Section 06: Coastline & Curated Milestones */}
        <section className={clsx('flex', 'flex-col', 'gap-6')}>
          <div>
            <span className={clsx('text-[#446271]', 'text-[12px]', 'font-bold', 'tracking-widest', 'uppercase')}>
              GEOGRAPHY & TERRITORY
            </span>
            <h2 className={clsx('text-[#1d1c15]', 'text-[26px]', 'md:text-[32px]', 'font-semibold', 'tracking-tight', 'mt-1')}>
              {location} Route & Curated Milestones
            </h2>
          </div>

          <div className={clsx('grid', 'grid-cols-1', 'lg:grid-cols-12', 'gap-6', 'items-stretch')}>
            {/* Map Preview Canvas */}
            <div className={clsx('lg:col-span-8', 'bg-[#f3ede2]', 'rounded-[20px]', 'overflow-hidden', 'border', 'border-[#ede8dd]', 'relative', 'min-h-[360px]', 'flex', 'flex-col')}>
              {/* View toggle */}
              <div className={clsx('absolute', 'top-4', 'right-4', 'z-[400]', 'flex', 'items-center', 'gap-1', 'bg-[#fff9ee]/95', 'backdrop-blur-[6px]', 'border', 'border-[#ede8dd]', 'rounded-[10px]', 'p-1', 'shadow-sm')}>
                <button
                  type="button"
                  onClick={() => setMilestoneViewMode('map')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11px] font-bold transition-colors cursor-pointer ${milestoneViewMode === 'map'
                      ? 'bg-[#147d92] text-white shadow-sm'
                      : 'text-[#6e797c] hover:text-[#1d1c15]'
                    }`}
                >
                  <MapIcon className={clsx('w-3.5', 'h-3.5')} />
                  <span>Interactive Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMilestoneViewMode('photo')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11px] font-bold transition-colors cursor-pointer ${milestoneViewMode === 'photo'
                      ? 'bg-[#147d92] text-white shadow-sm'
                      : 'text-[#6e797c] hover:text-[#1d1c15]'
                    }`}
                >
                  <ImageIcon className={clsx('w-3.5', 'h-3.5')} />
                  <span>Scenic Photo</span>
                </button>
              </div>

              {milestoneViewMode === 'map' ? (
                <div className={clsx('w-full', 'h-full', 'min-h-[360px]', 'relative')}>
                  <MapContainer
                    center={[coordsLat, coordsLng]}
                    zoom={12}
                    scrollWheelZoom={false}
                    zoomControl={false}
                    attributionControl={false}
                    className={clsx('w-full', 'h-full', 'min-h-[360px]', 'z-0')}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution=""
                      className="echo-map-tiles"
                    />
                    {milestones
                      .filter((ms) => ms.lat && ms.lng)
                      .map((ms) => (
                        <Marker
                          key={ms.id}
                          position={[ms.lat, ms.lng]}
                          icon={createMilestonePinIcon(ms.id)}
                        >
                          <Popup className="echo-custom-popup">
                            <div className={clsx('p-3', 'w-[220px]')}>
                              <span className={clsx('text-[10px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-[#147d92]', 'bg-[#c4e4f6]/40', 'px-2', 'py-0.5', 'rounded-full')}>
                                Stop {ms.id} • {ms.time}
                              </span>
                              <h4 className={clsx('text-[13px]', 'font-bold', 'text-[#1d1c15]', 'mt-1.5')}>
                                {ms.title}
                              </h4>
                              <p className={clsx('text-[11px]', 'text-[#6e797c]', 'mt-1', 'leading-snug')}>
                                {ms.desc}
                              </p>
                            </div>
                          </Popup>
                        </Marker>
                      ))}
                  </MapContainer>
                  <div className={clsx('absolute', 'bottom-4', 'left-4', 'bg-[#fff9ee]/95', 'backdrop-blur-[6px]', 'px-3.5', 'py-2', 'rounded-[10px]', 'text-[12px]', 'font-bold', 'text-[#1d1c15]', 'shadow-sm', 'z-[400]', 'border', 'border-[#ede8dd]', 'flex', 'items-center', 'gap-1.5')}>
                    <MapPin className={clsx('w-3.5', 'h-3.5', 'text-[#936c17]', 'shrink-0')} />
                    <span>{location} Route • {milestones.length} Curated Milestones</span>
                  </div>
                </div>
              ) : (
                <div className={clsx('relative', 'w-full', 'h-full', 'min-h-[360px]')}>
                  <img
                    src={heroImage}
                    alt={title}
                    className={clsx('w-full', 'h-full', 'object-cover', 'opacity-85')}
                  />
                  <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-t', 'from-black/50', 'via-transparent', 'to-transparent')} />
                  <div className={clsx('absolute', 'bottom-4', 'left-4', 'bg-white/90', 'backdrop-blur-[6px]', 'px-3.5', 'py-2', 'rounded-[10px]', 'text-[12px]', 'font-bold', 'text-[#1d1c15]', 'shadow-sm', 'flex', 'items-center', 'gap-1.5')}>
                    <MapPin className={clsx('w-3.5', 'h-3.5', 'text-[#936c17]', 'shrink-0')} />
                    <span>Coordinates: {coordsLat.toFixed(4)}° N, {coordsLng.toFixed(4)}° E • {location} Hub</span>
                  </div>
                </div>
              )}
            </div>

            {/* Milestones Checklist */}
            <div className={clsx('lg:col-span-4', 'bg-[#f9f3e8]', 'rounded-[20px]', 'p-6', 'border', 'border-[#ede8dd]', 'flex', 'flex-col', 'justify-between', 'gap-4')}>
              <div>
                <h3 className={clsx('text-[#1d1c15]', 'text-[18px]', 'font-bold')}>{location} Milestones</h3>
                <p className={clsx('text-[#6e797c]', 'text-[12px]', 'mt-0.5')}>Sequential stops along the private chauffeured itinerary:</p>

                <div className={clsx('flex', 'flex-col', 'gap-3.5', 'mt-4')}>
                  {milestones.map((ms) => (
                    <div key={ms.id} className={clsx('flex', 'items-start', 'gap-3')}>
                      <span className={clsx('w-6', 'h-6', 'rounded-full', 'bg-[#147d92]', 'text-white', 'text-[11px]', 'font-bold', 'flex', 'items-center', 'justify-center', 'shrink-0', 'mt-0.5')}>
                        {ms.id}
                      </span>
                      <div>
                        <div className={clsx('flex', 'items-center', 'gap-2')}>
                          <h5 className={clsx('font-bold', 'text-[14px]', 'text-[#1d1c15]')}>{ms.title}</h5>
                          <span className={clsx('text-[#765400]', 'text-[11px]', 'font-bold')}>{ms.time}</span>
                        </div>
                        <p className={clsx('text-[#6e797c]', 'text-[12px]', 'leading-snug', 'mt-0.5')}>{ms.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={clsx('pt-3', 'border-t', 'border-[#ede8dd]', 'text-[#147d92]', 'text-[12px]', 'font-semibold', 'flex', 'items-center', 'justify-between')}>
                <span>Includes digital GPS offline map</span>
                <span>▲</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 07: Travelers Who Loved This Also Explored */}
        {relatedExperiences.length > 0 && (
          <section className={clsx('flex', 'flex-col', 'gap-6')}>
            <div className={clsx('flex', 'items-center', 'justify-between', 'border-b', 'border-[#ede8dd]', 'pb-4')}>
              <div>
                <span className={clsx('text-[#765400]', 'text-[12px]', 'font-bold', 'tracking-widest', 'uppercase')}>
                  PARALLEL VOYAGES
                </span>
                <h2 className={clsx('text-[#1d1c15]', 'text-[26px]', 'md:text-[32px]', 'font-semibold', 'tracking-tight', 'mt-1')}>
                  Travelers Who Loved This Also Explored
                </h2>
              </div>
              <Link to="/explore" className={clsx('text-[#147d92]', 'hover:underline', 'text-[13px]', 'font-semibold')}>
                View all cultural escapes →
              </Link>
            </div>

            <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-3', 'gap-6')}>
              {relatedExperiences.map((exp) => {
                const expId = exp._id || exp.id;
                const expTitle = exp.name || exp.title || 'Curated Escape';
                const expImage = exp.images?.[0] || exp.heroImage || exp.image || '/hero-pyramids.jpg';
                const expPrice = exp.price || 0;
                const expLocation = exp.location || 'Egypt';
                const expMatch = exp.matchPercentage || 95;

                return (
                  <div
                    key={expId}
                    className={clsx('bg-white', 'rounded-[16px]', 'overflow-hidden', 'border', 'border-[#ede8dd]', 'shadow-sm', 'flex', 'flex-col', 'justify-between', 'hover:shadow-md', 'transition-shadow')}
                  >
                    <div>
                      <div className={clsx('relative', 'h-[180px]')}>
                        <img src={expImage} alt={expTitle} className={clsx('w-full', 'h-full', 'object-cover')} />
                        <span className={clsx('absolute', 'top-2.5', 'left-2.5', 'bg-[#fff9ee]/90', 'text-[#006375]', 'text-[11px]', 'font-bold', 'px-2.5', 'py-0.5', 'rounded-full')}>
                          {expMatch}% Match
                        </span>
                      </div>
                      <div className={clsx('p-4', 'flex', 'flex-col', 'gap-1.5')}>
                        <span className={clsx('text-[#6e797c]', 'text-[11px]', 'font-semibold')}>{expLocation}</span>
                        <h4 className={clsx('text-[#1d1c15]', 'font-bold', 'text-[17px]', 'leading-snug')}>
                          <Link to={`/experiences/${expId}`} className="hover:text-[#147d92]">
                            {expTitle}
                          </Link>
                        </h4>
                        <p className={clsx('text-[#3e484c]', 'text-[13px]', 'line-clamp-2', 'mt-1')}>
                          {typeof exp.description === 'string' ? exp.description : exp.subtitle || ''}
                        </p>
                      </div>
                    </div>

                    <div className={clsx('p-4', 'pt-0', 'border-t', 'border-[#f3ede2]', 'flex', 'items-center', 'justify-between', 'mt-2')}>
                      <span className={clsx('text-[#765400]', 'font-bold', 'text-[14px]')}>
                        {expPrice.toLocaleString()} EGP
                      </span>
                      <Link
                        to={`/experiences/${expId}`}
                        className={clsx('text-[#147d92]', 'hover:underline', 'text-[13px]', 'font-semibold', 'flex', 'items-center', 'gap-1')}
                      >
                        <span>Explore</span>
                        <ChevronRight className={clsx('w-3.5', 'h-3.5')} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      </div>

      {/* Floating Sticky Bottom Booking Bar (Matching Figma) */}
      <div className={clsx('fixed', 'bottom-0', 'left-0', 'right-0', 'bg-white/95', 'backdrop-blur-[10px]', 'border-t', 'border-[#ede8dd]', 'shadow-[0px_-4px_20px_rgba(0,0,0,0.06)]', 'z-40', 'py-3.5', 'px-4', 'sm:px-8')}>
        <div className={clsx('max-w-[1240px]', 'mx-auto', 'flex', 'flex-col', 'sm:flex-row', 'items-center', 'justify-between', 'gap-4')}>
          {/* Price & Summary */}
          <div className={clsx('flex', 'items-center', 'gap-4', 'sm:gap-6', 'w-full', 'sm:w-auto', 'justify-between', 'sm:justify-start')}>
            <div>
              <div className={clsx('text-[#1d1c15]', 'text-[22px]', 'md:text-[24px]', 'font-extrabold', 'leading-none')}>
                {price.toLocaleString()} EGP{' '}
                <span className={clsx('text-[#6e797c]', 'text-[13px]', 'font-normal')}>/ person</span>
              </div>
              <div className={clsx('text-[#6e797c]', 'text-[11px]', 'mt-1', 'font-medium')}>
                All inclusive curated itinerary • Best time: Oct–Apr
              </div>
            </div>

            <div className={clsx('hidden', 'lg:flex', 'items-center', 'gap-2', 'pl-4', 'border-l', 'border-[#ede8dd]', 'text-[11px]', 'text-[#6e797c]')}>
              <span>Transport: 650 EGP</span>
              <span>•</span>
              <span>Stay: 300 EGP</span>
              <span>•</span>
              <span>Activities: 900 EGP</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={clsx('flex', 'items-center', 'gap-2.5', 'w-full', 'sm:w-auto', 'justify-end')}>
            <button
              type="button"
              onClick={handleToggleSave}
              className={clsx('p-2.5', 'rounded-[10px]', 'border', 'border-[#ede8dd]', 'hover:bg-[#f3ede2]', 'text-[#3e484c]', 'transition-colors', 'cursor-pointer')}
              title={isSaved ? "Remove from Saved" : "Save Experience"}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#765400] text-[#765400]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                triggerToast('Experience link copied to clipboard!');
              }}
              className={clsx('p-2.5', 'rounded-[10px]', 'border', 'border-[#ede8dd]', 'hover:bg-[#f3ede2]', 'text-[#3e484c]', 'transition-colors', 'cursor-pointer')}
              title="Share"
            >
              <Share2 className={clsx('w-4', 'h-4')} />
            </button>

            <button
              type="button"
              onClick={handleAddTrip}
              disabled={isAdded}
              className={clsx(
                'text-[13px] font-semibold px-4 py-2.5 rounded-[10px] transition-all flex items-center gap-1.5',
                isAdded
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold cursor-default shadow-2xs'
                  : 'bg-[#f3ede2] hover:bg-[#ebdcc8] text-[#1d1c15] cursor-pointer'
              )}
            >
              {isAdded ? <Check className="w-4 h-4 text-emerald-600" /> : <Plus className="w-4 h-4" />}
              <span>{isAdded ? 'Added to Trip' : 'Add to My Trip'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerToast(`Concierge booking initiated for "${title}"!`);
              }}
              className={clsx('bg-[#147d92]', 'hover:bg-[#0e6374]', 'text-white', 'text-[14px]', 'font-semibold', 'px-6', 'py-2.5', 'rounded-[10px]', 'transition-all', 'flex', 'items-center', 'gap-2', 'shadow-sm', 'shrink-0', 'active:scale-95', 'cursor-pointer')}
            >
              <span>I Want This Experience</span>
              <ArrowRight className={clsx('w-4', 'h-4')} />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Toast Alert */}
      {toast.show && (
        <div className="fixed bottom-24 right-6 z-50 bg-[#1D1C15] text-[#FFDEA6] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 border border-[#E7E2D7]/20">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toast.msg}</span>
        </div>
      )}

      <Footer />
    </div>
  );
}
