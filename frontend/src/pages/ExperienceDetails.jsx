import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { savedManager } from '../services/savedManager';
import { tripManager } from '../services/tripManager';
import ReportModal from '../components/ReportModal';
import PreferencesModal from '../components/PreferencesModal';
import ConciergeBookingModal from '../components/ConciergeBookingModal';
import { tripsStorage } from '../services/tripsStorage';
import { formatExperienceDuration } from '../utils/experienceDuration';
import {
  Sparkles,
  MapPin,
  Clock,
  DollarSign,
  Check,
  CheckCircle2,
  Bookmark,
  Share2,
  Flag,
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
  ExternalLink,
} from 'lucide-react';

function ExpandableText({ text, lines = 5, className = '' }) {
  const [expanded, setExpanded] = useState(false);
  const content = typeof text === 'string' ? text.trim() : '';
  if (!content) return null;

  const canExpand = content.length > 280;
  return (
    <div className="min-w-0">
      <p
        className={className}
        style={{
          overflowWrap: 'anywhere',
          ...(canExpand && !expanded
            ? { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' }
            : {}),
        }}
      >
        {content}
      </p>
      {canExpand && (
        <button type="button" className="mt-2 min-h-10 text-sm font-semibold text-[#147d92] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147d92]" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function createMilestonePinIcon(numberStr) {
  try {
    const safeNum = escapeHtml(String(numberStr));
    const leafletLib = typeof L !== 'undefined' ? L : (window && window.L ? window.L : null);
    if (leafletLib && typeof leafletLib.divIcon === 'function') {
      return leafletLib.divIcon({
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
    }
  } catch (err) {
    console.warn('Map milestone icon creation warning:', err);
  }
  return undefined;
}

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn('Map rendering caught error, using scenic fallback:', err?.message);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function ExperienceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [relatedExperiences, setRelatedExperiences] = useState([]);
  const [experienceMemories, setExperienceMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(() => savedManager.isExperienceSaved(id));
  const [isAdded, setIsAdded] = useState(() => tripManager.isExperienceInTrip(id));
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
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

  const handleAddTrip = () => {
    if (!experience) return;
    setIsPreferencesModalOpen(true);
  };

  const handlePlanCreated = async (newTrip) => {
    tripManager.markExperienceInTrip(experience?._id || experience?.id || id);
    setIsAdded(true);
    triggerToast('Trip saved. Opening your itinerary...');
    const targetId = newTrip?.id || newTrip?._id;
    if (targetId) {
      setTimeout(() => {
        navigate(`/trips/${targetId}/progress`);
      }, 900);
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
          api.get('/memories', { params: { experience: id, page: 1, limit: 6 } }).catch(() => ({ data: { memories: [] } })),
        ]);

        if (!isMounted) return;

        const expList = expRes?.data?.experiences || expRes?.experiences || expRes?.data || [];
        if (Array.isArray(expList)) {
          const filtered = expList.filter((exp) => String(exp._id || exp.id) !== String(id));
          setRelatedExperiences(filtered.slice(0, 3));
        }

        const memList = memRes?.data?.memories || memRes?.memories || memRes?.data || [];
        setExperienceMemories(Array.isArray(memList) ? memList : []);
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
  const matchPercentage = experience.matchPercentage !== undefined && experience.matchPercentage !== null && Number.isFinite(Number(experience.matchPercentage))
    ? Number(experience.matchPercentage)
    : null;
  const location = experience.location || 'Egypt';
  const duration = formatExperienceDuration(experience, { fallback: 'Flexible' });
  const price = experience.price || 0;
  const heroImage = experience.images?.[0] || experience.heroImage || experience.image || '/hero-pyramids.jpg';
  const moodTags = Array.isArray(experience.moods) ? experience.moods : [];

  const matchDna = Array.isArray(experience.matchDna) ? experience.matchDna : [];

  const rawNarrative = experience.description || experience.editorialNarrative || '';
  const editorialNarrative = typeof rawNarrative === 'string'
    ? {
        chapter: 'EXPERIENCE DETAILS',
        headline: title,
        text1: rawNarrative,
        text2: '',
        quote: '',
        quoteAuthor: '',
      }
    : {
        chapter: rawNarrative?.chapter || 'EXPERIENCE DETAILS',
        headline: rawNarrative?.headline || title,
        text1: rawNarrative?.text1 || rawNarrative?.description || '',
        text2: rawNarrative?.text2 || '',
        quote: rawNarrative?.quote,
        quoteAuthor: rawNarrative?.quoteAuthor || 'Echo Egypt Archive',
      };

  const places = (Array.isArray(experience.places) && experience.places.length > 0)
    ? experience.places
    : [];

  const getGoogleMapsUrl = (place) => {
    if (place.mapUrl && typeof place.mapUrl === 'string' && place.mapUrl.trim()) {
      try {
        const url = new URL(place.mapUrl.trim());
        const isGoogleMapsHost = url.hostname === 'google.com'
          || url.hostname.endsWith('.google.com')
          || url.hostname === 'maps.app.goo.gl';
        if (url.protocol === 'https:' && isGoogleMapsHost) return url.href;
      } catch {
        // Fall back to a Google Maps search built from the venue details.
      }
    }
    const hasCoords = Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng));
    const query = hasCoords
      ? `${Number(place.lat)},${Number(place.lng)}`
      : [place.name, place.address, location].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };

  const activeStops = (Array.isArray(experience.stops) ? experience.stops : [])
    .filter((stop) => stop && stop.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const milestones = activeStops.map((stop, index) => ({
    id: stop._id || index + 1,
    number: index + 1,
    title: stop.name,
    time: stop.time || '',
    desc: stop.description || '',
    lat: Number(stop.coordinates?.lat),
    lng: Number(stop.coordinates?.lng),
    mapUrl: getGoogleMapsUrl({
      mapUrl: stop.mapUrl,
      lat: stop.coordinates?.lat,
      lng: stop.coordinates?.lng,
      name: stop.name,
      address: stop.shortName,
    }),
    address: stop.shortName || '',
    services: Array.isArray(stop.services) ? stop.services.filter((service) => service && service.isActive !== false) : [],
    images: Array.isArray(stop.images) ? stop.images : [],
  }));
  const includedItems = [
    ...places.map((place, index) => ({
      id: place._id || `venue-${index + 1}`,
      name: place.name,
      description: place.details || '',
      address: place.address || '',
      image: place.photo || '',
      mapUrl: getGoogleMapsUrl(place),
      label: 'Venue',
    })),
    ...milestones.map((stop) => ({
      id: stop.id,
      name: stop.title,
      description: stop.desc,
      services: stop.services,
      address: stop.address,
      image: stop.images[0]?.url || stop.images[0] || '',
      mapUrl: stop.mapUrl,
      label: `Stop #${stop.number}`,
    })),
  ];
  const hasExperienceCoordinates = Number.isFinite(Number(experience.coordinates?.lat))
    && Number.isFinite(Number(experience.coordinates?.lng));
  const firstStopWithCoordinates = milestones.find((stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng));
  const hasMapCoordinates = hasExperienceCoordinates || Boolean(firstStopWithCoordinates);
  const coordsLat = hasExperienceCoordinates ? Number(experience.coordinates.lat) : (firstStopWithCoordinates?.lat ?? 26.8);
  const coordsLng = hasExperienceCoordinates ? Number(experience.coordinates.lng) : (firstStopWithCoordinates?.lng ?? 30.8);
  const experienceMapUrl = getGoogleMapsUrl({
    mapUrl: experience.mapUrl,
    lat: experience.coordinates?.lat,
    lng: experience.coordinates?.lng,
    name: title,
    address: location,
  });
  const tripItineraryPlaces = [
    ...places.map((place, index) => ({
      id: place._id || `venue-${index + 1}`,
      kind: 'venue',
      name: place.name,
      address: place.address || '',
      description: place.details || '',
      photos: place.photo ? [place.photo] : [],
      mapUrl: getGoogleMapsUrl(place),
      experienceId: experience._id || experience.id,
    })),
    ...milestones.map((stop) => ({
      id: stop.id,
      kind: 'stop',
      name: stop.title,
      address: stop.address || '',
      description: stop.desc || '',
      photos: stop.images.map((image) => image.url || image).filter(Boolean),
      coordinates: Number.isFinite(stop.lat) && Number.isFinite(stop.lng) ? { lat: stop.lat, lng: stop.lng } : null,
      services: stop.services,
      experienceId: experience._id || experience.id,
    })),
  ];

  const memories = experienceMemories.length > 0
    ? experienceMemories
    : (Array.isArray(experience.memories) ? experience.memories : []);

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#fff9ee] text-[#1d1c15] selection:bg-[#ffdea6] flex flex-col justify-between font-sans">
      <Navbar />
      {/* Main Editorial Content Container */}
      <div className="min-w-0 flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col gap-8 md:gap-14 pb-28">

        {/* Top Breadcrumbs & Back Navigation */}
        <nav className="flex items-center justify-between gap-4 text-[13px] font-medium text-[#6e797c] border-b border-[#ede8dd]/60 pb-4">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <Link to="/explore" className="hover:text-[#147d92] transition-colors">
              Explore
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#bec8cc] shrink-0" />
            <Link to="/search" className="hover:text-[#147d92] transition-colors">
              Experiences
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#bec8cc] shrink-0" />
            <span className="text-[#1d1c15] font-semibold truncate max-w-[200px] sm:max-w-[400px]">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#888577] hover:text-[#936c17] transition-colors py-1 px-2.5 rounded-full border border-[#ede8dd] hover:bg-[#f3ede2] cursor-pointer"
              title="Report this experience"
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report</span>
            </button>

            <Link
              to="/explore"
              className="flex items-center gap-1.5 text-[#147d92] hover:text-[#006375] font-bold text-[13px] transition-colors"
            >
              <span>â† Back to Explore</span>
            </Link>
          </div>
        </nav>

        {/* Section 01: Hero Cinematic Banner */}
        <section className="relative w-full rounded-[24px] overflow-hidden shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] border border-[#ede8dd]">
          <div className="relative h-[480px] md:h-[540px] w-full flex flex-col justify-end p-6 sm:p-10 md:p-12">
            {/* Background Image */}
            <img
              src={heroImage}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Editorial Dark Scrim Gradient (Matching Figma) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(50,48,41,0.95)] via-[rgba(50,48,41,0.5)] to-transparent pointer-events-none" />

            {/* Overlaid Metadata Content */}
            <div className="relative z-10 flex min-w-0 max-w-full flex-col gap-4 sm:max-w-[900px] text-white">
              {/* Top Row: Match Pill & Mood Badges */}
              <div className="flex flex-wrap items-center gap-2.5">
                {matchPercentage !== null && (
                  <div className="bg-[#fff9ee]/95 backdrop-blur-[6px] text-[#1d1c15] text-[13px] font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#765400]" />
                    <span>{matchPercentage}% Match For You</span>
                  </div>
                )}

                {experience.category && <span className="[overflow-wrap:anywhere] backdrop-blur-[6px] bg-[#fff9ee]/20 text-[#fff9ee] text-[12px] font-semibold px-3 py-1 rounded-full border border-white/10">{experience.category}</span>}

                {moodTags.map((tag) => (
                  <span
                    key={tag}
                    className="backdrop-blur-[6px] bg-[#fff9ee]/20 text-[#fff9ee] text-[12px] font-semibold px-3 py-1 rounded-full border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Heading 1 - Title */}
              <h1 className="[overflow-wrap:anywhere] text-[38px] sm:text-[52px] md:text-[64px] font-extrabold tracking-tight leading-[1.05] drop-shadow-md text-white">
                {title}
              </h1>

              {/* Geographic Metadata Bar */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[#ede8dd] text-[14px] font-semibold pt-1">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#ffdea6]" />
                  <span className="[overflow-wrap:anywhere]">{location}</span>
                </div>
                <span className="text-[#bec8cc]/60">â€¢</span>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#ffdea6]" />
                  <span>{duration}</span>
                </div>
                <span className="text-[#bec8cc]/60">â€¢</span>
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#ffdea6]" />
                  <span>From {price.toLocaleString()} EGP / traveler</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02 & 03: Dual Essay (Match DNA + Editorial Narrative) */}
        <section className={`grid grid-cols-1 ${matchDna.length ? 'lg:grid-cols-12' : ''} gap-8 items-start`}>
          {/* Left Column (5 cols): Why This Matches You */}
          {matchDna.length > 0 && (
          <div className="lg:col-span-5 bg-[#f3ede2] rounded-[20px] p-6 sm:p-8 border border-[#ede8dd] shadow-sm flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-[#e7e2d7] pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#765400]" />
                <h2 className="text-[#1d1c15] text-[20px] md:text-[22px] font-semibold">
                  Why This Matches You
                </h2>
              </div>
              {matchPercentage !== null && <span className="bg-[#ffdea6] text-[#271900] text-[13px] font-bold px-2.5 py-1 rounded-[6px]">{matchPercentage}%</span>}
            </div>

            {/* Checklist */}
            <div className="flex flex-col gap-4">
              {matchDna.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#c4e4f6] text-[#006375] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] font-semibold text-[15px] leading-snug">
                      {item.title}
                    </h4>
                    <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] leading-[19px] mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
          )}

          {/* Right Column (7 cols): Editorial Narrative */}
          <div className={`${matchDna.length ? 'lg:col-span-7 lg:pl-4' : ''} flex flex-col gap-6`}>
            <div>
              <span className="text-[#765400] text-[12px] font-bold tracking-widest uppercase">
                {editorialNarrative?.chapter || 'CHAPTER 1: THE SETTING'}
              </span>
              <h2 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[30px] md:text-[38px] font-semibold tracking-tight leading-[1.15] mt-1">
                {editorialNarrative?.headline || 'Melancholic Romance on the Mediterranean Shore'}
              </h2>
            </div>

            <div className="text-[#3e484c] text-[16px] md:text-[17px] leading-[29px] flex flex-col gap-4">
              <ExpandableText text={editorialNarrative?.text1} lines={3} />
              <ExpandableText text={editorialNarrative?.text2} lines={3} />
            </div>

            {/* Pull Quote */}
            {editorialNarrative?.quote && (
              <div className="bg-[#f9f3e8] border-l-4 border-[#147d92] rounded-r-[16px] p-5 md:p-6 flex flex-col gap-2 mt-2">
                <Quote className="w-6 h-6 text-[#147d92]/40" />
                <p className="[overflow-wrap:anywhere] text-[#1d1c15] font-serif italic text-[17px] md:text-[18px] leading-[28px]">
                  <span className="[overflow-wrap:anywhere]">{editorialNarrative.quote}</span>
                </p>
                <span className="[overflow-wrap:anywhere] text-[#765400] text-[12px] font-semibold tracking-wide">
                  â€” {editorialNarrative.quoteAuthor}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Section 04: What's Included - Curated Places & Stops */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#ede8dd] pb-4 gap-2">
            <div>
              <span className="text-[#765400] text-[12px] font-bold tracking-widest uppercase">
                CURATED ARCHITECTURE
              </span>
              <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
                What Is Included
              </h2>
            </div>
            <span className="text-[#6e797c] text-[13px] italic">
              <span className="[overflow-wrap:anywhere]">Featured restaurants, stops, and heritage venues curated for this experience.</span>
            </span>
          </div>

          {includedItems.length === 0 ? (
            <div className="bg-white rounded-[16px] p-8 border border-[#ede8dd] text-center text-[#6e797c] flex flex-col items-center justify-center gap-2 shadow-xs">
              <MapPin className="w-8 h-8 text-[#147d92]/40" />
              <p className="font-semibold text-sm text-[#1d1c15]">No specific venues or stops added yet.</p>
              <p className="text-xs">Places and dining recommendations for this experience will be curated by our heritage specialists.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {includedItems.map((place) => (
                <div
                  key={place.id}
                  className="min-w-0 bg-white rounded-[16px] border border-[#ede8dd] shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md transition-all group"
                >
                  <div>
                    {/* Photo */}
                    <div className="relative w-full h-44 bg-[#f3ede2] overflow-hidden">
                      <img
                        src={place.image || heroImage}
                        alt={place.name || title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = heroImage;
                        }}
                      />
                      <div className="absolute top-3 left-3 bg-[#1d1c15]/75 backdrop-blur-xs text-[#f3ede2] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full">
                        {place.label}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex flex-col gap-2">
                      <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[17px] font-bold leading-snug">
                        {place.name}
                      </h4>
                      {place.description && (
                        <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] leading-[21px] line-clamp-3">
                          {place.description}
                        </p>
                      )}
                      {place.address && (
                        <div className="flex items-start gap-1.5 text-[#6e797c] text-[12px] mt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#147d92] shrink-0 mt-0.5" />
                          <span className="[overflow-wrap:anywhere] line-clamp-2">{place.address}</span>
                        </div>
                      )}
                      {place.services?.length > 0 && (
                        <div className="mt-2 border-t border-[#ede8dd] pt-3">
                          <h5 className="text-xs font-bold uppercase tracking-wide text-[#765400]">Services at this stop</h5>
                          <ul className="mt-2 space-y-2">
                            {place.services.map((service) => (
                              <li key={service._id || service.name} className="min-w-0 rounded-lg bg-[#f9f3e8] px-3 py-2">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="[overflow-wrap:anywhere] text-sm font-semibold text-[#1d1c15]">{service.name}</span>
                                  <span className="shrink-0 text-[11px] font-semibold text-[#147d92]">
                                    {service.isIncluded !== false ? 'Included' : `${Number(service.price || 0).toLocaleString()} ${service.currency || 'EGP'}`}
                                  </span>
                                </div>
                                {service.description && (
                                  <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-xs leading-relaxed text-[#6e797c]">{service.description}</p>
                                )}
                                {service.options?.length > 0 && (
                                  <p className="mt-1 [overflow-wrap:anywhere] text-[11px] text-[#6e797c]">
                                    Options: {service.options.map((option) => option.name).join(', ')}
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Google Maps Button */}
                  <div className="px-5 pb-5 pt-3 border-t border-[#f3ede2]">
                    <a
                      href={place.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#f3ede2] hover:bg-[#147d92] text-[#147d92] hover:text-white font-semibold text-[13px] transition-all border border-[#ede8dd] hover:border-transparent group-hover:bg-[#147d92] group-hover:text-white shadow-xs"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>View on Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 05: Real Memories From This Journey */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#ede8dd] pb-4 gap-2">
            <div>
              <span className="text-[#936c17] text-[12px] font-bold tracking-widest uppercase">
                VIVID EXPERIENCES
              </span>
              <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
                Real Memories From This Journey
              </h2>
            </div>

            {memories.length > 0 && (
              <Link
                to="/memories"
                className="text-[#147d92] hover:text-[#0e5c6b] text-[14px] font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Explore all {memories.length} {memories.length === 1 ? 'memory' : 'memories'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {memories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {memories.map((mem) => {
                const memAuthor = mem.user?.name || mem.authorName || 'Anonymous Voyager';
                const memAvatar = mem.user?.image || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
                const memRole = mem.user?.badge || 'Slow Voyager';
                const memDate = mem.createdAt ? new Date(mem.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recent';
                const memPhotos = (Array.isArray(mem.images) && mem.images.length > 0) ? mem.images : [heroImage];

                return (
                  <div
                    key={mem._id || mem.id}
                    className="bg-white rounded-[18px] p-6 border border-[#ede8dd] shadow-sm flex flex-col justify-between gap-5"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={memAvatar}
                            alt={memAuthor}
                            className="w-10 h-10 rounded-full object-cover border border-[#147d92]"
                          />
                          <div>
                            <div className="text-[#1d1c15] font-bold text-[15px]">{memAuthor}</div>
                            <div className="text-[#6e797c] text-[12px]">{memRole} â€¢ {memDate}</div>
                          </div>
                        </div>
                        <span className="text-[#6e797c] text-[11px] bg-[#f3ede2] px-2.5 py-1 rounded-full">
                          {memPhotos.length} {memPhotos.length === 1 ? 'Photo' : 'Photos'} included
                        </span>
                      </div>

                      <p className="text-[#1d1c15] text-[15px] leading-[26px] italic">
                        â€œ{mem.description || mem.title}â€
                      </p>

                      {/* Photo Gallery Grid */}
                      <div className="grid grid-cols-3 gap-2 h-[110px] rounded-[10px] overflow-hidden mt-1">
                        {memPhotos.slice(0, 3).map((p, i) => (
                          <div
                            key={i}
                            onClick={() => setSelectedPhoto(p)}
                            className="h-full overflow-hidden cursor-pointer"
                          >
                            <img
                              src={p}
                              alt=""
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#f3ede2] pt-3 flex items-center justify-between">
                      <span className="text-[#6e797c] text-[12px] font-semibold flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-[#e11d48]" />
                        {mem.likes?.length || 0} travelers inspired
                      </span>

                      <Link
                        to={`/memories/create?experienceId=${encodeURIComponent(experience._id || experience.id)}`}
                        className="text-[#147d92] hover:text-[#0e5c6b] text-[13px] font-semibold border border-[#147d92]/30 px-3.5 py-1.5 rounded-[8px] hover:bg-[#147d92]/5 transition-colors flex items-center gap-1.5"
                      >
                        <span>Share Memory</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white/80 rounded-[18px] p-8 sm:p-10 border border-[#ede8dd] text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#f3ede2] text-[#936c17] flex items-center justify-center">
                <Quote className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#1d1c15]">
                No Traveler Memories Yet
              </h3>
              <p className="text-[#6e797c] text-xs sm:text-sm max-w-md leading-relaxed">
                This sanctuary is waiting for its first slow voyager chronicle. Journey here and be the first to record your living impressions.
              </p>
              <Link
                to={`/memories/create?experienceId=${encodeURIComponent(experience._id || experience.id)}`}
                className="mt-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-xs transition-all"
              >
                Share the First Memory
              </Link>
            </div>
          )}
        </section>

        {/* Section 06: Coastline & Curated Milestones */}
        <section className="flex flex-col gap-6">
          <div>
            <span className="text-[#446271] text-[12px] font-bold tracking-widest uppercase">
              GEOGRAPHY & TERRITORY
            </span>
            <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
              {location} Route & Curated Milestones
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Map Preview Canvas */}
            <div className="lg:col-span-8 bg-[#f3ede2] rounded-[20px] overflow-hidden border border-[#ede8dd] relative min-h-[360px] flex flex-col">
              {/* View toggle */}
              <div className="absolute top-4 right-4 z-[400] flex items-center gap-1 bg-[#fff9ee]/95 backdrop-blur-[6px] border border-[#ede8dd] rounded-[10px] p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setMilestoneViewMode('map')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11px] font-bold transition-colors cursor-pointer ${milestoneViewMode === 'map'
                      ? 'bg-[#147d92] text-white shadow-sm'
                      : 'text-[#6e797c] hover:text-[#1d1c15]'
                    }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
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
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Scenic Photo</span>
                </button>
              </div>

              {milestoneViewMode === 'map' ? (
                <div className="w-full h-full min-h-[360px] relative">
                  <MapErrorBoundary
                    fallback={
                      <div className="relative w-full h-full min-h-[360px]">
                        <img
                          src={heroImage}
                          alt={title}
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-[6px] px-3.5 py-2 rounded-[10px] text-[12px] font-bold text-[#1d1c15] shadow-sm flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#936c17] shrink-0" />
                          <span>Coordinates: {Number(coordsLat).toFixed(4)}Â° N, {Number(coordsLng).toFixed(4)}Â° E â€¢ {location} Hub</span>
                        </div>
                      </div>
                    }
                  >
                    <MapContainer
                      center={[coordsLat, coordsLng]}
                      zoom={12}
                      scrollWheelZoom={false}
                      zoomControl={false}
                      attributionControl={true}
                      className="w-full h-full min-h-[360px] z-0"
                    >
                      <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maxZoom={20}
                        className="echo-map-tiles"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
                      />
                      {milestones
                        .filter((ms) => Number.isFinite(ms.lat) && Number.isFinite(ms.lng))
                        .map((ms) => (
                          <Marker
                            key={ms.id}
                            position={[ms.lat, ms.lng]}
                            {...(typeof createMilestonePinIcon === 'function' && createMilestonePinIcon(ms.number) ? { icon: createMilestonePinIcon(ms.number) } : {})}
                          >
                            <Popup className="echo-custom-popup">
                              <div className="p-3 w-[220px]">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#147d92] bg-[#c4e4f6]/40 px-2 py-0.5 rounded-full">
                                  Stop {ms.number}
                                </span>
                                <h4 className="[overflow-wrap:anywhere] text-[13px] font-bold text-[#1d1c15] mt-1.5">
                                  {ms.title}
                                </h4>
                                {ms.desc && <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-[11px] leading-snug text-[#6e797c]">{ms.desc}</p>}
                                {ms.mapUrl && <a href={ms.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[11px] font-semibold text-[#147d92] hover:underline">Open in Google Maps</a>}
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                    </MapContainer>
                  </MapErrorBoundary>
                  <a href={experienceMapUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-4 right-4 z-[400] rounded-[10px] border border-[#ede8dd] bg-[#fff9ee]/95 px-3.5 py-2 text-xs font-bold text-[#147d92] shadow-sm hover:bg-[#147d92] hover:text-white">
                    Open experience in Google Maps
                  </a>
                  <div className="absolute bottom-4 left-4 bg-[#fff9ee]/95 backdrop-blur-[6px] px-3.5 py-2 rounded-[10px] text-[12px] font-bold text-[#1d1c15] shadow-sm z-[400] border border-[#ede8dd] flex items-center gap-1.5 pointer-events-none">
                    <MapPin className="w-3.5 h-3.5 text-[#936c17] shrink-0" />
                    <span>{hasMapCoordinates ? `${location} Â· ${activeStops.length} itinerary stops` : 'Experience coordinates have not been added'}</span>
                  </div>
                </div>
              ) : (
                <div className="relative w-full h-full min-h-[360px]">
                  <img
                    src={heroImage}
                    alt={title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-[6px] px-3.5 py-2 rounded-[10px] text-[12px] font-bold text-[#1d1c15] shadow-sm flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#936c17] shrink-0" />
                    <span>Coordinates: {Number(coordsLat).toFixed(4)}Â° N, {Number(coordsLng).toFixed(4)}Â° E â€¢ {location} Hub</span>
                  </div>
                </div>
              )}
            </div>

            {/* Milestones Checklist */}
            <div className="lg:col-span-4 bg-[#f9f3e8] rounded-[20px] p-6 border border-[#ede8dd] flex flex-col justify-between gap-4">
              <div>
                <h3 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[18px] font-bold">{location} Milestones</h3>
                <p className="text-[#6e797c] text-[12px] mt-0.5">Stops along this experience route:</p>

                <div className="flex flex-col gap-3.5 mt-4">
                  {milestones.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#d8d1c4] p-4 text-xs text-[#6e797c]">No itinerary stops have been added to this experience.</p>
                  ) : milestones.map((ms) => (
                    <div key={ms.id} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#147d92] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">{ms.number}</span>
                      <div className="min-w-0 flex-1">
                        <h5 className="[overflow-wrap:anywhere] font-bold text-[14px] text-[#1d1c15]">{ms.title}</h5>
                        {ms.address && <p className="[overflow-wrap:anywhere] text-[#765400] text-[11px] font-semibold">{ms.address}</p>}
                        {ms.desc && <ExpandableText text={ms.desc} lines={2} className="text-[#6e797c] text-[12px] leading-snug mt-0.5" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#ede8dd] text-[#147d92] text-[12px] font-semibold flex items-center justify-between">
                <span>{hasMapCoordinates ? 'Map uses saved experience or stop coordinates.' : 'Map coordinates have not been added yet.'}</span>
                <span aria-hidden="true">âŒ–</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 07: Travelers Who Loved This Also Explored */}
        {relatedExperiences.length > 0 && (
          <section className="flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-[#ede8dd] pb-4">
              <div>
                <span className="text-[#765400] text-[12px] font-bold tracking-widest uppercase">
                  PARALLEL VOYAGES
                </span>
                <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
                  Travelers Who Loved This Also Explored
                </h2>
              </div>
              <Link to="/explore" className="text-[#147d92] hover:underline text-[13px] font-semibold">
                View all cultural escapes â†’
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedExperiences.map((exp) => {
                const expId = exp._id || exp.id;
                const expTitle = exp.name || exp.title || 'Curated Escape';
                const expImage = exp.images?.[0] || exp.heroImage || exp.image || '/hero-pyramids.jpg';
                const expPrice = exp.price || 0;
                const expLocation = exp.location || 'Egypt';
                const expCategory = exp.category || '';

                return (
                  <div
                    key={expId}
                    className="min-w-0 bg-white rounded-[16px] overflow-hidden border border-[#ede8dd] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="relative h-[180px]">
                        <img src={expImage} alt={expTitle} className="w-full h-full object-cover" />
                        {expCategory && <span className="absolute top-2.5 left-2.5 bg-[#fff9ee]/90 text-[#006375] text-[11px] font-bold px-2.5 py-0.5 rounded-full">{expCategory}</span>}
                      </div>
                      <div className="p-4 flex flex-col gap-1.5">
                        <span className="text-[#6e797c] text-[11px] font-semibold">{expLocation}</span>
                        <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] font-bold text-[17px] leading-snug">
                          <Link to={`/experiences/${expId}`} className="hover:text-[#147d92]">
                            {expTitle}
                          </Link>
                        </h4>
                        <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] line-clamp-2 mt-1">
                          {typeof exp.description === 'string' ? exp.description : exp.subtitle || ''}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-[#f3ede2] flex items-center justify-between mt-2">
                      <span className="text-[#765400] font-bold text-[14px]">
                        {expPrice.toLocaleString()} EGP
                      </span>
                      <Link
                        to={`/experiences/${expId}`}
                        className="text-[#147d92] hover:underline text-[13px] font-semibold flex items-center gap-1"
                      >
                        <span>Explore</span>
                        <ChevronRight className="w-3.5 h-3.5" />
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
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-[10px] border-t border-[#ede8dd] shadow-[0px_-4px_20px_rgba(0,0,0,0.06)] z-40 py-3.5 px-4 sm:px-8">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Price & Summary */}
          <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-start">
            <div>
              <div className="text-[#1d1c15] text-[22px] md:text-[24px] font-extrabold leading-none">
                {price.toLocaleString()} EGP{' '}
                <span className="text-[#6e797c] text-[13px] font-normal">EGP</span>
              </div>
              <div className="text-[#6e797c] text-[11px] mt-1 font-medium">
                {duration}{experience.category ? ` Â· ${experience.category}` : ''}
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleToggleSave}
              className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] transition-colors cursor-pointer"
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
              className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] transition-colors cursor-pointer"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="p-2.5 rounded-[10px] border border-[#ede8dd] hover:bg-[#f3ede2] text-[#3e484c] hover:text-[#936c17] transition-colors cursor-pointer"
              title="Report an issue with this experience"
            >
              <Flag className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsBookingModalOpen(true)}
              className="bg-[#147d92] hover:bg-[#0e6374] text-white text-[14px] font-semibold px-6 py-2.5 rounded-[10px] transition-all flex items-center gap-2 shadow-sm shrink-0 active:scale-95 cursor-pointer"
            >
              <span>I Want This Experience</span>
              <ArrowRight className="w-4 h-4" />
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

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        initialPlace={location}
        initialTargetType="experience"
        initialTargetId={experience?._id || experience?.id || id}
      />

      {/* Trip Preferences Modal */}
      <PreferencesModal
        isOpen={isPreferencesModalOpen}
        onClose={() => setIsPreferencesModalOpen(false)}
        experienceData={{
          id: experience._id || experience.id,
          title,
          location,
          image: heroImage,
          price,
          duration,
          durationDays: experience.durationDays ?? (experience.durationUnit === 'days' ? experience.duration : undefined),
          itinerary: { places: tripItineraryPlaces },
        }}
        onPlanCreated={handlePlanCreated}
      />

      {/* Concierge Booking & Custom Trip Planning Modal */}
      <ConciergeBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        experience={{
          ...experience,
          title,
          location,
          heroImage,
          price,
          duration,
          milestones,
        }}
        onBookingConfirmed={() => {
          setIsAdded(true);
          triggerToast(`Expedition scheduled for "${title}"!`);
        }}
      />

      <Footer />
    </div>
  );
}
