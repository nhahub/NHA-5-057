import { useRef, useState } from 'react';
import { memoriesApi } from '../services/api';

/**
 * Manages inline memory creation state, photo upload/URL mode, and submission from Profile.
 */
export function useProfileMemoryCreator({
  rawExperiencesList = [],
  user = {},
  onMemoryCreated,
  setShowCreateMemory,
}) {
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [experienceId, setExperienceId] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [useUrlMode, setUseUrlMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please select a valid image (PNG, JPG, WebP).');
    if (file.size > 8 * 1024 * 1024) return setError('Image size must be less than 8MB.');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl('');
    setError('');
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!title.trim() || !desc.trim()) return setError('Please fill in title and reflections.');

    const expId = experienceId || rawExperiencesList[0]?._id;
    if (!expId) return setError('Please select an associated sanctuary.');

    const finalImg = useUrlMode ? imageUrl.trim() : imagePreview;
    if (!imageFile && !finalImg) return setError('Please provide a photograph or image link.');

    try {
      setLoading(true);
      let payload;
      if (imageFile) {
        payload = new FormData();
        payload.append('title', title.trim());
        payload.append('description', desc.trim());
        payload.append('experience', expId);
        payload.append('rating', rating);
        payload.append('image', imageFile);
      } else {
        payload = { title: title.trim(), description: desc.trim(), experience: expId, rating: Number(rating), images: [finalImg] };
      }

      const res = await memoriesApi.createMemory(payload);
      const memObj = res?.data?.memory || res?.data || res;

      if (onMemoryCreated) {
        onMemoryCreated({
          id: memObj._id || Date.now().toString(),
          title: title.trim(),
          description: desc.trim(),
          location: rawExperiencesList.find((ex) => ex._id === expId)?.location || 'Egypt',
          date: 'Just now',
          platesCount: 1,
          likes: 0,
          author: { name: user.name || 'Explorer', avatar: user.image, badge: user.role },
          image: memObj.images?.[0] || finalImg,
        });
      }

      setSuccess('Memory archived successfully into your living ledger!');
      setTitle('');
      setDesc('');
      clearImage();
      setImageUrl('');
      setTimeout(() => {
        setShowCreateMemory(false);
        setSuccess('');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to archive memory.');
    } finally {
      setLoading(false);
    }
  };

  return {
    fileInputRef,
    title, setTitle, desc, setDesc, experienceId, setExperienceId,
    rating, setRating, hoverRating, setHoverRating,
    imagePreview, setImagePreview, imageUrl, setImageUrl,
    useUrlMode, setUseUrlMode, loading, success, error,
    handleImageChange, clearImage, handleSubmit,
  };
}
