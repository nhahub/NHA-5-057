import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { experiencesApi, memoriesApi, tripsApi } from '../services/api';

/**
 * Manages CreateMemory form state, experience/trip loading, photo selection, and submission.
 */
export function useCreateMemory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get('tripId') || '';
  const preselectedExperienceId = searchParams.get('experienceId') || '';
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [useUrlMode, setUseUrlMode] = useState(false);

  const [experiences, setExperiences] = useState([]);
  const [linkedTrip, setLinkedTrip] = useState(null);
  const [loadingExperiences, setLoadingExperiences] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        setLoadingExperiences(true);
        const [res, tripRes] = await Promise.all([
          experiencesApi.getExperiences({ limit: 100 }),
          tripId ? tripsApi.getTripById(tripId).catch(() => null) : Promise.resolve(null),
        ]);
        const exps = res?.data?.experiences || [];
        const trip = tripRes?.data?.trip || null;
        setLinkedTrip(trip);
        const tripExperiences = Array.isArray(trip?.experiences) ? trip.experiences : [];
        const options = [...tripExperiences, ...exps].filter(
          (item, index, all) =>
            item &&
            (item._id || item.id) &&
            all.findIndex((c) => String(c?._id || c?.id) === String(item._id || item.id)) === index
        );
        setExperiences(options);
        const preferredId = preselectedExperienceId || tripExperiences[0]?._id || tripExperiences[0]?.id;
        setSelectedExperience(
          options.some((item) => String(item._id || item.id) === String(preferredId))
            ? String(preferredId)
            : String(options[0]?._id || options[0]?.id || '')
        );
      } catch (err) {
        console.error('Failed to load experiences:', err);
        setExperiences([]);
        setSelectedExperience('');
      } finally {
        setLoadingExperiences(false);
      }
    };
    fetchExperiences();
  }, [tripId, preselectedExperienceId]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return setErrorMessage('Please select a valid image file (PNG, JPG, WebP).');
    }
    if (file.size > 8 * 1024 * 1024) {
      return setErrorMessage('Image file size must be less than 8MB.');
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrlInput('');
    setErrorMessage('');
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageUrlInput('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUrlInputChange = (url) => {
    setImageUrlInput(url);
    setImagePreview(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!title.trim()) return setErrorMessage('Please enter a descriptive title for this memory.');
    if (!description.trim() || description.trim().length < 10) {
      return setErrorMessage('Please write at least 10 characters describing your experience.');
    }
    if (!selectedExperience) return setErrorMessage('Please select an associated sanctuary or experience.');

    const finalImageUrl = useUrlMode ? imageUrlInput.trim() : imagePreview || '';
    if (!imageFile && !finalImageUrl) {
      return setErrorMessage('Please upload a visual plate (photo) or provide an image link.');
    }

    try {
      setSubmitting(true);
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('experience', selectedExperience);
        if (tripId) formData.append('tripId', tripId);
        formData.append('rating', rating);
        await memoriesApi.createMemory(formData);
      } else {
        await memoriesApi.createMemory({
          title: title.trim(),
          description: description.trim(),
          experience: selectedExperience,
          ...(tripId && { tripId }),
          images: [finalImageUrl],
          rating: Number(rating),
        });
      }

      setSuccessMessage("Memory archived successfully into Egypt's Living Chronicles!");
      setTimeout(() => {
        navigate(tripId ? `/trips/${tripId}/progress` : '/profile');
      }, 1200);
    } catch (err) {
      console.error('Failed to create memory:', err);
      setErrorMessage(err.message || 'Failed to archive memory. Please verify your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    fileInputRef,
    title, setTitle,
    description, setDescription,
    selectedExperience, setSelectedExperience,
    rating, setRating,
    hoverRating, setHoverRating,
    imagePreview, imageUrlInput,
    useUrlMode, setUseUrlMode,
    experiences, linkedTrip, loadingExperiences,
    submitting, errorMessage, setErrorMessage, successMessage,
    handleFileChange, handleRemoveImage, handleUrlInputChange, handleSubmit,
  };
}
