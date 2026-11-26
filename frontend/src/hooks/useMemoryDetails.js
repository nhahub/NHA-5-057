import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { memoriesApi, experiencesApi } from '../services/api';
import { savedManager } from '../services/savedManager';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_FALLBACK_IMAGE,
  sanitizeUrl,
  formatSafeDate,
  sanitizeRating,
  sanitizeImagesArray,
  safeText,
} from '../utils/security';
import { getCoordsForLocation } from '../utils/memoryDetailsHelpers';

/**
 * Encapsulates memory fetching, likes, saves, comments/reflections, and derived display fields.
 */
export default function useMemoryDetails(id) {
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, isAdmin } = useAuth();

  const [memory, setMemory] = useState(null);
  const [associatedExperience, setAssociatedExperience] = useState(null);
  const [relatedMemories, setRelatedMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [saved, setSaved] = useState(() => savedManager.isMemorySaved(id));
  const [copied, setCopied] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [reflections, setReflections] = useState([]);
  const [newReflectionText, setNewReflectionText] = useState('');
  const [isSubmittingReflection, setIsSubmittingReflection] = useState(false);
  const [reflectionError, setReflectionError] = useState(null);

  // Sync saved state across tabs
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

  // Load memory, associated experience, and related chronicles
  useEffect(() => {
    let isMounted = true;
    const fetchMemoryData = async () => {
      try {
        if (!id || typeof id !== 'string' || id.trim() === '') throw new Error('Invalid Memory ID provided');
        const res = await memoriesApi.getMemoryById(id.trim());
        const memData = res?.data?.memory || res?.memory || res?.data || res;
        if (!memData || typeof memData !== 'object' || !memData.title) throw new Error('Memory not found');

        if (isMounted) {
          setMemory(memData);
          if (Array.isArray(memData.comments)) setReflections(memData.comments);
          const initialLikes = Array.isArray(memData.likes)
            ? memData.likes.length
            : Number(memData.likes ?? memData.likesCount ?? 0) || 0;
          setLikesCount(Math.max(0, initialLikes));

          if (memData.experience && typeof memData.experience === 'object') {
            setAssociatedExperience(memData.experience);
          } else if (memData.experience && typeof memData.experience === 'string') {
            try {
              const expRes = await experiencesApi.getExperienceById(memData.experience);
              const expData = expRes?.data?.experience || expRes?.experience || expRes?.data;
              if (isMounted && expData && typeof expData === 'object') setAssociatedExperience(expData);
            } catch {
              // Non-fatal
            }
          }
        }

        try {
          const listRes = await memoriesApi.getMemories({ limit: 8 });
          const allList = listRes?.data?.memories || listRes?.memories || listRes?.data || [];
          if (isMounted && Array.isArray(allList)) {
            setRelatedMemories(
              allList.filter((m) => m && typeof m === 'object' && String(m._id || m.id) !== String(id)).slice(0, 3)
            );
          }
        } catch {
          // Non-fatal
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'The requested memory chronicle could not be loaded.');
          setMemory(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchMemoryData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleToggleSave = () => {
    if (!memory) return;
    const res = savedManager.toggleSaveMemory(memory);
    setSaved(res.saved);
  };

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
      if (data?.likesCount !== undefined) setLikesCount(data.likesCount);
      if (data?.liked !== undefined) setLiked(data.liked);
    } catch {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore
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
      if (Array.isArray(data?.comments)) setReflections(data.comments);
      else if (data?.comment) setReflections((prev) => [data.comment, ...prev]);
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
      if (Array.isArray(data?.comments)) setReflections(data.comments);
      else setReflections((prev) => prev.filter((c) => String(c._id || c.id) !== String(commentId)));
    } catch (err) {
      console.warn('Failed to delete comment:', err?.message);
    }
  };

  if (!memory) {
    return { memory: null, loading, error };
  }

  const title = safeText(memory.title, 'Untitled Memory');
  const description = safeText(memory.description || memory.content, 'No written impressions recorded for this memory.');
  const location = safeText(
    memory.location || (typeof memory.experience === 'object' ? memory.experience?.location : null) || associatedExperience?.location,
    'Egypt'
  );
  const authorName = safeText(
    (typeof memory.user === 'object' ? memory.user?.name : null) || (typeof memory.author === 'object' ? memory.author?.name : null),
    'Wayfarer'
  );
  const rawAvatar = typeof memory.user === 'object' ? memory.user?.image : typeof memory.author === 'object' ? memory.author?.avatar : null;
  const authorAvatar = rawAvatar ? sanitizeUrl(rawAvatar, null) : null;
  const rawRole = typeof memory.user === 'object' ? memory.user?.role : typeof memory.author === 'object' ? memory.author?.role : null;
  const authorRole = rawRole === 'admin' ? 'Heritage Keeper' : rawRole === 'guide' ? 'Local Guide' : 'Verified Traveler';
  const rating = sanitizeRating(memory.rating, 5);
  const createdAtFormatted = formatSafeDate(memory.createdAt, { month: 'long', day: 'numeric', year: 'numeric' }, 'Recent Archive');

  const rawImages =
    Array.isArray(memory.images) && memory.images.length > 0
      ? memory.images
      : [memory.coverImage || memory.image || DEFAULT_FALLBACK_IMAGE];
  const images = sanitizeImagesArray(rawImages, DEFAULT_FALLBACK_IMAGE);
  const safeIdx = activeImageIdx >= 0 && activeImageIdx < images.length ? activeImageIdx : 0;
  const activeImage = images[safeIdx] || DEFAULT_FALLBACK_IMAGE;
  const mapCoords = getCoordsForLocation(location);

  return {
    memory,
    loading,
    error,
    currentUser,
    isAuthenticated,
    isAdmin,
    associatedExperience,
    relatedMemories,
    title,
    description,
    location,
    authorName,
    authorAvatar,
    authorRole,
    rating,
    createdAtFormatted,
    images,
    safeIdx,
    activeImage,
    setActiveImageIdx,
    mapCoords,
    liked,
    likesCount,
    isLiking,
    saved,
    copied,
    isReportModalOpen,
    setIsReportModalOpen,
    reflections,
    newReflectionText,
    setNewReflectionText,
    isSubmittingReflection,
    reflectionError,
    handleToggleSave,
    handleLike,
    handleShare,
    handleAddReflection,
    handleDeleteReflection,
  };
}
