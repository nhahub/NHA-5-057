import React, { useState, useEffect, Component } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  ChevronRight,
  MapPin,
  Calendar,
  Star,
  Heart,
  Bookmark,
  Share2,
  Check,
  Compass,
  Sparkles,
  ArrowRight,
  Plus,
  MessageCircle,
  Quote,
  Send,
  Camera,
  Trash2,
  Flag,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import MemoryCard from '../components/MemoryCard';
import { memoriesApi, experiencesApi } from '../services/api';
import { savedManager } from '../services/savedManager';
import ReportModal from '../components/ReportModal';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_FALLBACK_IMAGE,
  sanitizeUrl,
  escapeHtml,
  formatSafeDate,
  sanitizeRating,
  sanitizeImagesArray,
  safeText,
} from '../utils/security';

const CITY_COORDINATES = {
  cairo: { lat: 30.0444, lng: 31.2357 },
  giza: { lat: 29.9792, lng: 31.1342 },
  luxor: { lat: 25.6872, lng: 32.6396 },
  aswan: { lat: 24.0889, lng: 32.8998 },
  alexandria: { lat: 31.2001, lng: 29.9187 },
  siwa: { lat: 29.2032, lng: 25.5195 },
  dahab: { lat: 28.5097, lng: 34.5135 },
  'sharm el sheikh': { lat: 27.9158, lng: 34.3299 },
  'marsa alam': { lat: 25.0676, lng: 34.8790 },
  fayoum: { lat: 29.3084, lng: 30.8428 },
  nuweiba: { lat: 29.0345, lng: 34.6593 },
};

function getCoordsForLocation(loc = '') {
  const clean = safeText(loc).toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (clean.includes(city)) return coords;
  }
  return { lat: 29.9792, lng: 31.1342 }; // Default to Giza Nile Valley
}

// XSS-Safe HTML Pin Generator with full entity escaping
function createPinIcon(name) {
  try {
    const safeName = escapeHtml(safeText(name, 'Sanctuary'));
    const leafletLib = typeof L !== 'undefined' ? L : (window && window.L ? window.L : null);
    if (leafletLib && typeof leafletLib.divIcon === 'function') {
      return leafletLib.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 12px;
            background: rgba(255, 249, 238, 0.98);
            border: 1.5px solid #006375;
            border-radius: 9999px;
            backdrop-filter: blur(8px);
            white-space: nowrap;
            box-shadow: 0 4px 14px rgba(0, 99, 117, 0.25);
          ">
            <span style="
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background-color: #006375;
              box-shadow: 0 0 0 3px rgba(0, 99, 117, 0.2);
              flex-shrink: 0;
            "></span>
            <span style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 700; color: #1d1c15;">
              ${safeName}
            </span>
          </div>
        `,
        iconSize: [120, 32],
        iconAnchor: [60, 16],
      });
    }
  } catch (err) {
    console.warn('Memory pin icon creation warning:', err);
  }
  return undefined;
}

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn('Memory map fallback:', err?.message);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function MemoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, isAdmin } = useAuth();

  const [memory, setMemory] = useState(null);
  const [associatedExperience, setAssociatedExperience] = useState(null);
  const [relatedMemories, setRelatedMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gallery active index
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Interactions
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [saved, setSaved] = useState(() => savedManager.isMemorySaved(id));
  const [copied, setCopied] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setSaved(savedManager.isMemorySaved(id));
    const handleSavedChange = (e) => {
      if (!e.detail?.id || String(e.detail.id) === String(id)) {
        setSaved(savedManager.isMemorySaved(id));
      }
    };
    window.addEventListener('echo:saved-changed', handleSavedChange);
    return () => window.removeEventListener('echo:saved-changed', handleSavedChange);
  }, [id]);

  const handleToggleSave = () => {
    if (!memory) return;
    const res = savedManager.toggleSaveMemory(memory);
    setSaved(res.saved);
  };

  // Community reflection state (real backend-persisted comments)
  const [reflections, setReflections] = useState([]);
  const [newReflectionText, setNewReflectionText] = useState('');
  const [isSubmittingReflection, setIsSubmittingReflection] = useState(false);
  const [reflectionError, setReflectionError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchMemoryData = async () => {
      try {
        if (!id || typeof id !== 'string' || id.trim() === '') {
          throw new Error('Invalid Memory ID provided');
        }

        const res = await memoriesApi.getMemoryById(id.trim());
        const memData = res?.data?.memory || res?.memory || res?.data || res;

        if (!memData || typeof memData !== 'object' || !memData.title) {
          throw new Error('Memory not found');
        }

        if (isMounted) {
          setMemory(memData);
          if (Array.isArray(memData.comments)) {
            setReflections(memData.comments);
          }
          const initialLikes = Array.isArray(memData.likes)
            ? memData.likes.length
            : Number(memData.likes ?? memData.likesCount ?? 0) || 0;
          setLikesCount(Math.max(0, initialLikes));

          // If experience is populated as an object
          if (memData.experience && typeof memData.experience === 'object') {
            setAssociatedExperience(memData.experience);
          } else if (memData.experience && typeof memData.experience === 'string') {
            // Defensively fetch experience details if only ID string was provided
            try {
              const expRes = await experiencesApi.getExperienceById(memData.experience);
              const expData = expRes?.data?.experience || expRes?.experience || expRes?.data;
              if (isMounted && expData && typeof expData === 'object') {
                setAssociatedExperience(expData);
              }
            } catch {
              // Gracefully continue without extra experience data
            }
          }
        }

        // Fetch related memories
        try {
          const listRes = await memoriesApi.getMemories({ limit: 8 });
          const allList = listRes?.data?.memories || listRes?.memories || listRes?.data || [];
          if (isMounted && Array.isArray(allList)) {
            const others = allList.filter(
              (m) => m && typeof m === 'object' && String(m._id || m.id) !== String(id)
            );
            setRelatedMemories(others.slice(0, 3));
          }
        } catch {
          // Ignore related memories failure
        }
      } catch (err) {
        console.warn('Error loading memory details:', err?.message);
        if (isMounted) {
          setError(err.message || 'The requested memory chronicle could not be loaded.');
          setMemory(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMemoryData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Debounced / locked like interaction
  const handleLike = async () => {
    if (isLiking || !id) return;

    const prevLiked = liked;
    const prevCount = likesCount;

    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    setIsLiking(true);

    try {
      const res = await memoriesApi.likeMemory(id);
      const data = res?.data || res;
      if (data?.likesCount !== undefined) {
        setLikesCount(data.likesCount);
      }
      if (data?.liked !== undefined) {
        setLiked(data.liked);
      }
    } catch (err) {
      console.warn('Failed to like memory:', err?.message);
      setLiked(prevLiked);
      setLikesCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Graceful fallback
    }
  };

  const handleAddReflection = async (e) => {
    e.preventDefault();
    const cleanText = newReflectionText.trim().slice(0, 500);
    if (!cleanText || !id) return;

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsSubmittingReflection(true);
    setReflectionError(null);

    try {
      const res = await memoriesApi.addComment(id, { text: cleanText });
      const data = res?.data || res;
      if (Array.isArray(data?.comments)) {
        setReflections(data.comments);
      } else if (data?.comment) {
        setReflections((prev) => [data.comment, ...prev]);
      }
      setNewReflectionText('');
    } catch (err) {
      setReflectionError(err.message || 'Could not post reflection. Please try again.');
    } finally {
      setIsSubmittingReflection(false);
    }
  };

  const handleDeleteReflection = async (commentId) => {
    if (!commentId || !id) return;
    try {
      const res = await memoriesApi.deleteComment(id, commentId);
      const data = res?.data || res;
      if (Array.isArray(data?.comments)) {
        setReflections(data.comments);
      } else {
        setReflections((prev) => prev.filter((c) => String(c._id || c.id) !== String(commentId)));
      }
    } catch (err) {
      console.warn('Failed to delete comment:', err?.message);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
          <div className="w-10 h-10 border-3 border-[#006375] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-[#006375] uppercase">
            Loading Sacred Memory Chronicle...
          </span>
        </div>
        <Footer />
      </div>
    );
  }

  // Not Found or Error State
  if (error || !memory) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto my-12 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F3EDE2] text-[#006375] flex items-center justify-center shadow-xs border border-[#E7E2D7]">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
            Memory Chronicle Not Found
          </h2>
          <p className="text-xs sm:text-sm text-[#446271] leading-relaxed">
            {error ||
              'The requested traveler story could not be found or may have been unarchived. Explore other living chronicles from across Egypt.'}
          </p>
          <div className="pt-2">
            <Link
              to="/memories"
              className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-colors inline-flex items-center gap-2"
            >
              <ArrowLeft size={14} />
              <span>Return to Memories Feed</span>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Defensive field resolution
  const title = safeText(memory.title, 'Untitled Memory Chronicle');
  const description = safeText(
    memory.description || memory.snippet,
    'No written impressions recorded for this memory.'
  );

  const location = safeText(
    memory.location ||
      (typeof memory.experience === 'object' ? memory.experience?.location : null) ||
      associatedExperience?.location,
    'Egypt'
  );

  const authorName = safeText(
    (typeof memory.user === 'object' ? memory.user?.name : null) ||
      (typeof memory.author === 'object' ? memory.author?.name : null),
    'Wayfarer'
  );

  const rawAvatar = typeof memory.user === 'object'
    ? memory.user?.image
    : (typeof memory.author === 'object' ? memory.author?.avatar : null);
  const authorAvatar = rawAvatar ? sanitizeUrl(rawAvatar, null) : null;

  const rawRole = typeof memory.user === 'object'
    ? memory.user?.role
    : (typeof memory.author === 'object' ? memory.author?.role : null);
  const authorRole = rawRole === 'admin'
    ? 'Heritage Keeper'
    : rawRole === 'guide'
    ? 'Local Guide'
    : 'Verified Traveler';

  const rating = sanitizeRating(memory.rating, 5);

  const createdAtFormatted = formatSafeDate(
    memory.createdAt,
    { month: 'long', day: 'numeric', year: 'numeric' },
    'Recent Archive'
  );

  // Sanitized image gallery
  const rawImages = Array.isArray(memory.images) && memory.images.length > 0
    ? memory.images
    : [memory.coverImage || memory.image || DEFAULT_FALLBACK_IMAGE];
  const images = sanitizeImagesArray(rawImages, DEFAULT_FALLBACK_IMAGE);

  const safeIdx = activeImageIdx >= 0 && activeImageIdx < images.length ? activeImageIdx : 0;
  const activeImage = images[safeIdx] || DEFAULT_FALLBACK_IMAGE;

  // Geographic coordinates for Leaflet preview
  const mapCoords = getCoordsForLocation(location);

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Top Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs font-medium text-[#446271] flex-wrap"
        >
          <Link to="/" className="hover:text-[#006375] transition-colors">
            Home
          </Link>
          <ChevronRight size={13} className="text-gray-300" />
          <Link to="/memories" className="hover:text-[#006375] transition-colors">
            Memories
          </Link>
          <ChevronRight size={13} className="text-gray-300" />
          <span className="text-[#006375] font-semibold truncate max-w-xs sm:max-w-md">
            {title}
          </span>
        </nav>

        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/memories"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#006375] hover:text-[#004f5e] transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to all traveler stories</span>
          </Link>
        </div>

        {/* Header / Title & Author Meta */}
        <header className="mb-8 space-y-4">
          {/* Kicker tag */}
          <div className="flex items-center gap-2">
            <span className="w-5 h-[1.5px] bg-[#936C17]"></span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#936C17] uppercase">
              {safeText(associatedExperience?.name, 'SACRED VOYAGER CHRONICLE')}
            </span>
          </div>
          {memory.trip?.title && memory.trip?._id && (
            <Link to={`/trips/${memory.trip._id}/progress`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#006375] hover:underline">
              <Calendar size={13} /> Part of trip: {memory.trip.title}
            </Link>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#1D1C15] tracking-tight leading-tight break-words">
            {title}
          </h1>

          {/* Author & Expedition Meta Bar */}
          <div className="pt-2 pb-4 border-b border-[#E7E2D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Author info */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#006375] text-white flex items-center justify-center font-serif font-bold text-base overflow-hidden shadow-xs shrink-0">
                {authorAvatar ? (
                  <img
                    src={authorAvatar}
                    alt={authorName}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{(authorName.charAt(0) || 'W').toUpperCase()}</span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#1D1C15]">{authorName}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E5F3F6] text-[#006375]">
                    {authorRole}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#446271] mt-0.5 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} className="text-[#936C17]" />
                    <span>{location}</span>
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} />
                    <span>{createdAtFormatted}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Engagement & Action Controls */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {/* Rating score */}
              <div className="flex items-center gap-1 px-3 py-1.5 bg-white border border-[#EFE8DA] rounded-full text-xs font-bold text-[#936C17] shadow-2xs">
                <Star size={13} className="fill-[#936C17] text-[#936C17]" />
                <span>{rating.toFixed(1)} / 5</span>
              </div>

              {/* Like Button */}
              <button
                type="button"
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs disabled:opacity-60 ${
                  liked
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-white border-[#EFE8DA] text-[#446271] hover:text-[#006375] hover:border-[#006375]'
                }`}
                title="Appreciate memory"
                aria-label="Appreciate memory"
              >
                <Heart size={14} className={liked ? 'fill-red-600 text-red-600' : ''} />
                <span>{likesCount}</span>
              </button>

              {/* Share Button */}
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#EFE8DA] hover:border-[#006375] text-[#446271] hover:text-[#006375] rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                title="Share link"
                aria-label="Share memory link"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} />
                    <span>Share</span>
                  </>
                )}
              </button>

              {/* Bookmark Button */}
              <button
                type="button"
                onClick={handleToggleSave}
                className={`p-2 rounded-full border transition-all cursor-pointer shadow-2xs ${
                  saved
                    ? 'bg-[#E5F3F6] border-[#006375] text-[#006375]'
                    : 'bg-white border-[#EFE8DA] text-[#446271] hover:text-[#006375]'
                }`}
                title={saved ? 'Saved' : 'Save to Profile'}
                aria-label={saved ? 'Saved' : 'Save to Profile'}
              >
                <Bookmark size={15} className={saved ? 'fill-[#006375]' : ''} />
              </button>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE8DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#446271] hover:border-amber-600 hover:text-amber-700"
                aria-label="Report this memory"
              >
                <Flag size={14} /> Report
              </button>
            </div>
          </div>
        </header>

        {/* Media & Visual Plate Showcase */}
        <section className="mb-12 space-y-4">
          {/* Main Hero Photo */}
          <div className="relative w-full h-80 sm:h-[460px] lg:h-[520px] rounded-3xl overflow-hidden bg-[#F3EDE2] border border-[#EFE8DA] shadow-xs group">
            <img
              src={activeImage}
              alt={title}
              onError={(e) => {
                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />

            {/* Bottom Photo Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end justify-between text-white">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                <Camera size={15} className="text-[#FFDEA6]" />
                <span>
                  Visual Plate {safeIdx + 1} of {images.length}
                </span>
                <span className="text-white/60">•</span>
                <span className="text-white/80">{location}</span>
              </div>

              {images.length > 1 && (
                <div className="text-[11px] font-semibold text-white/90 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-md">
                  Click thumbnails below to switch plate
                </div>
              )}
            </div>
          </div>

          {/* Multiple Images Thumbnails Gallery (if > 1) */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative w-24 sm:w-28 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    safeIdx === idx
                      ? 'border-[#006375] shadow-md scale-102'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`Plate ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  {safeIdx === idx && (
                    <div className="absolute inset-0 bg-[#006375]/15" />
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Content Layout: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Full Story Chronicle (8 Columns) */}
          <div className="lg:col-span-8 space-y-10">
            {/* Story Text */}
            <article className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#765400] uppercase tracking-wider">
                <Sparkles size={14} />
                <span>Traveler Reflections & Sensory Notes</span>
              </div>

              {/* Story Body Paragraphs (React safe text rendering) */}
              <div className="text-[#1D1C15] text-base sm:text-lg leading-relaxed space-y-4 font-sans font-normal break-words">
                {description
                  .split('\n')
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {para}
                    </p>
                  ))}
              </div>

              {/* Editorial Quote Callout */}
              <div className="p-6 bg-[#FFF9EE] rounded-2xl border-l-4 border-[#006375] space-y-2 mt-6">
                <Quote size={24} className="text-[#006375]/40" />
                <p className="text-sm sm:text-base font-serif italic text-[#1D1C15]">
                  “Egypt cannot be hurried. Its sacred temples and silent desert wadis speak only to those who pause and listen.”
                </p>
                <span className="text-[11px] font-semibold text-[#936C17] uppercase tracking-wider block">
                  — ECHO Cultural Archives
                </span>
              </div>

              {/* Story Tags */}
              <div className="pt-6 border-t border-[#F3EDE2] flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#8A857C] font-semibold mr-1">Impressions:</span>
                <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#006375] font-medium border border-[#EFE8DA]">
                  Slow Travel
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#006375] font-medium border border-[#EFE8DA]">
                  {location}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#765400] font-medium border border-[#EFE8DA]">
                  Cultural Sanctuary
                </span>
                <span className="px-3 py-1 rounded-full bg-[#F9F3E8] text-[#446271] font-medium border border-[#EFE8DA]">
                  Analog Memories
                </span>
              </div>
            </article>

            {/* Community Reflections / Notes */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EFE8DA] shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#F3EDE2]">
                <div className="flex items-center gap-2">
                  <MessageCircle size={18} className="text-[#006375]" />
                  <h3 className="text-lg font-serif font-bold text-[#1D1C15]">
                    Wayfarer Notes & Reflections ({reflections.length})
                  </h3>
                </div>
                <span className="text-xs text-[#446271]">Community Ledger</span>
              </div>

              {/* New Reflection Input or Auth prompt */}
              {!isAuthenticated ? (
                <div className="p-4 sm:p-5 bg-[#FFF9EE] rounded-2xl border border-[#E7E2D7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#1D1C15]">Join the Living Chronicle</p>
                    <p className="text-[11px] text-[#446271]">Sign in with your traveler passport to contribute real notes and reflections.</p>
                  </div>
                  <Link
                    to="/login"
                    className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-full shadow-xs transition-all whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Sign In to Note
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleAddReflection} className="space-y-3">
                  {reflectionError && (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                      <span>{reflectionError}</span>
                    </div>
                  )}
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={newReflectionText}
                    onChange={(e) => setNewReflectionText(e.target.value)}
                    placeholder={`Write your thoughtful reflection as ${currentUser?.name || 'Voyager'}...`}
                    className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-2xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed transition-all resize-none shadow-2xs"
                  />
                  <div className="flex justify-between items-center text-[11px] text-[#8A857C]">
                    <span>{500 - newReflectionText.length} characters left</span>
                    <button
                      type="submit"
                      disabled={!newReflectionText.trim() || isSubmittingReflection}
                      className="px-5 py-2.5 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-50 text-white text-xs font-semibold rounded-full shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isSubmittingReflection ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Posting...</span>
                        </>
                      ) : (
                        <>
                          <Send size={13} />
                          <span>Post Note</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Real Reflections List */}
              <div className="space-y-3.5 pt-2">
                {reflections.length === 0 ? (
                  <div className="text-center py-8 px-4 bg-[#FFF9EE] rounded-2xl border border-dashed border-[#E7E2D7] space-y-2">
                    <MessageCircle size={28} className="text-[#006375]/40 mx-auto" />
                    <p className="text-xs font-bold text-[#1D1C15]">No wayfarer notes recorded yet</p>
                    <p className="text-[11px] text-[#8A857C]">Be the first traveler to write your reflection on this sacred memory.</p>
                  </div>
                ) : (
                  reflections.map((ref) => {
                    const commentUser = ref.user || {};
                    const commenterName = commentUser.name || ref.author || 'Voyager';
                    const commenterAvatar = commentUser.image || null;
                    const commenterBadge = commentUser.role === 'admin' ? 'Chief Curator' : (commentUser.badge || ref.role || 'Verified Voyager');
                    const canDelete = currentUser && (
                      String(commentUser._id || commentUser.id || ref.user) === String(currentUser._id || currentUser.id) ||
                      isAdmin
                    );
                    const formattedDate = ref.createdAt
                      ? formatSafeDate(ref.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })
                      : (ref.date || 'Recent');

                    return (
                      <div
                        key={ref._id || ref.id}
                        className="p-4 bg-[#FFF9EE] rounded-2xl border border-[#EFE8DA] space-y-2 transition-all hover:border-[#006375]/30 group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {/* Avatar */}
                            <div className="w-8 h-8 rounded-full bg-[#006375] text-white flex items-center justify-center font-bold text-xs overflow-hidden shrink-0 shadow-2xs">
                              {commenterAvatar ? (
                                <img
                                  src={commenterAvatar}
                                  alt={commenterName}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{(commenterName.charAt(0) || 'W').toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#1D1C15]">{commenterName}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  commentUser.role === 'admin'
                                    ? 'bg-[#936C17]/15 text-[#936C17]'
                                    : 'bg-[#E5F3F6] text-[#006375]'
                                }`}>
                                  {commenterBadge}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-[#8A857C]">{formattedDate}</span>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReflection(ref._id || ref.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 transition-all cursor-pointer rounded-md hover:bg-red-50"
                                title="Delete reflection"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-[#3E484C] leading-relaxed break-words pl-10.5">
                          {ref.text}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* RIGHT SIDEBAR: Associated Experience & Location Map (4 Columns) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Associated Experience Card (If available) */}
            {associatedExperience && (
              <div className="bg-white rounded-3xl p-6 border border-[#EFE8DA] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#F3EDE2]">
                  <span className="text-[11px] font-bold text-[#936C17] uppercase tracking-wider">
                    Associated Sanctuary
                  </span>
                  <span className="text-[11px] font-semibold text-[#006375] bg-[#E5F3F6] px-2.5 py-0.5 rounded-full">
                    Story Source
                  </span>
                </div>

                {/* Experience Photo */}
                <div className="relative h-44 rounded-2xl overflow-hidden bg-[#F3EDE2] border border-[#EFE8DA]">
                  <img
                    src={sanitizeUrl(
                      associatedExperience.images?.[0] || associatedExperience.image,
                      DEFAULT_FALLBACK_IMAGE
                    )}
                    alt={safeText(associatedExperience.name, 'Experience')}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  {associatedExperience.location && (
                    <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 bg-black/60 backdrop-blur-xs text-white rounded-md text-[11px] flex items-center gap-1 max-w-[80%]">
                      <MapPin size={11} className="text-[#FFDEA6] shrink-0" />
                      <span className="truncate">{associatedExperience.location}</span>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-base font-bold font-serif text-[#1D1C15] break-words">
                    {safeText(associatedExperience.name, 'Sanctuary')}
                  </h4>
                  {associatedExperience.description && (
                    <p className="text-xs text-[#446271] mt-1 line-clamp-2 leading-relaxed break-words">
                      {associatedExperience.description}
                    </p>
                  )}
                </div>

                {/* Experience Specs */}
                <div className="flex items-center justify-between pt-2 text-xs text-[#1D1C15] font-semibold">
                  {associatedExperience.price && (
                    <div>
                      <span className="text-sm font-bold text-[#006375]">
                        {Number(associatedExperience.price).toLocaleString()} EGP
                      </span>
                      <span className="text-[10px] text-[#446271] ml-1 font-normal">/ traveler</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1 text-[#936C17]">
                    <Star size={13} className="fill-[#936C17]" />
                    <span>{sanitizeRating(associatedExperience.rating, 4.9)} ★</span>
                  </div>
                </div>

                {/* CTAs */}
                <div className="pt-2 space-y-2">
                  <Link
                    to={`/experiences/${associatedExperience._id || associatedExperience.id}`}
                    className="w-full py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>View Sanctuary Details</span>
                    <ArrowUpRightIcon />
                  </Link>

                  <Link
                    to="/trips"
                    className="w-full py-2.5 bg-[#F9F3E8] hover:bg-[#F3EDE2] text-[#1D1C15] text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Plan Route in My Trip</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Geographic Location Map Card */}
            <div className="bg-white rounded-3xl p-6 border border-[#EFE8DA] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#F3EDE2]">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#006375]" />
                  <span className="text-xs font-bold text-[#1D1C15] uppercase tracking-wider">
                    Location Coordinates
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#936C17]">{location}</span>
              </div>

              {/* Leaflet Mini Map Container with XSS-sanitized marker */}
              <div className="h-48 rounded-2xl overflow-hidden border border-[#EFE8DA] relative z-0">
                <MapErrorBoundary
                  fallback={
                    <div className="w-full h-full bg-[#F3EDE2] flex items-center justify-center p-4 text-center">
                      <div className="text-xs text-[#006375] font-semibold flex items-center gap-1.5">
                        <MapPin size={14} className="text-[#936C17]" />
                        <span>{location} Sanctuary Territory</span>
                      </div>
                    </div>
                  }
                >
                  <MapContainer
                    center={[Number(mapCoords.lat) || 30.0444, Number(mapCoords.lng) || 31.2357]}
                    zoom={11}
                    scrollWheelZoom={false}
                    className="w-full h-full"
                      attributionControl={true}
                  >
                    {/* CARTO Voyager Tile Layer */}
                      <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                      maxZoom={20}
                      className="echo-map-tiles"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
                    />
                    <Marker
                      position={[Number(mapCoords.lat) || 30.0444, Number(mapCoords.lng) || 31.2357]}
                      icon={createPinIcon(title)}
                    >
                      <Popup>
                        <div className="p-3 text-xs">
                          <strong className="block text-[#1D1C15] break-words">{title}</strong>
                          <span className="text-[#446271]">{location}</span>
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </MapErrorBoundary>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#446271]">
                <span>
                  Coordinates: {mapCoords.lat.toFixed(4)}° N, {mapCoords.lng.toFixed(4)}° E
                </span>
                <span className="text-[#006375] font-semibold">Egypt Discovery</span>
              </div>
            </div>

            {/* Contributor Action Card */}
            <div className="bg-gradient-to-br from-[#FFF9EE] to-[#F3EDE2] rounded-3xl p-6 border border-[#E7E2D7] space-y-3">
              <span className="text-[10px] font-bold tracking-widest text-[#936C17] uppercase block">
                YOUR STORY MATTERS
              </span>
              <h4 className="text-base font-serif font-bold text-[#1D1C15]">
                Have you traveled this path?
              </h4>
              <p className="text-xs text-[#446271] leading-relaxed">
                Add your own impressions, advice, or photograph from this destination to preserve Egypt's living history.
              </p>
              <Link
                to="/memories/create"
                className="w-full py-2.5 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Plus size={14} />
                <span>Share a Memory</span>
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Memories Section */}
        {relatedMemories.length > 0 && (
          <section className="mt-16 sm:mt-20 pt-10 border-t border-[#E7E2D7] space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#936C17] uppercase tracking-[0.2em] block mb-1">
                  MORE STORIES TO DISCOVER
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D1C15]">
                  Related Egyptian Chronicles
                </h3>
              </div>
              <Link
                to="/memories"
                className="text-xs sm:text-sm font-semibold text-[#006375] hover:text-[#004f5e] inline-flex items-center gap-1.5"
              >
                <span>View all archives</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {relatedMemories.map((related) => (
                <MemoryCard key={related._id || related.id} memory={related} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        initialPlace={location}
        initialTargetType="memory"
        initialTargetId={memory?._id || id}
      />
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H7M17 7V17" />
    </svg>
  );
}
