import { useRef, useState } from 'react';
import adminService from '../../services/admin.service';
import { createHeroSlideId } from '../../data/homeHeroDefaults';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
]);
const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export function useAdminHeroEditor({ hero, onChange }) {
  const slides = hero?.slides || [];
  const slidesRef = useRef(slides);
  slidesRef.current = slides;
  const [uploadingSlideId, setUploadingSlideId] = useState('');
  const [error, setError] = useState('');

  const updateField = (field, value) => onChange(`hero.${field}`, value);

  const updateSlide = (slideId, updates) => {
    const nextSlides = slidesRef.current.map((slide) =>
      slide.id === slideId ? { ...slide, ...updates } : slide
    );
    slidesRef.current = nextSlides;
    updateField('slides', nextSlides);
  };

  const addSlide = () => {
    const nextSlides = [
      ...slidesRef.current,
      { id: createHeroSlideId(), image: '', publicId: '', title: '', location: '', alt: '' },
    ];
    slidesRef.current = nextSlides;
    updateField('slides', nextSlides);
    setError('');
  };

  const removeSlide = (slideId) => {
    if (slidesRef.current.length <= 1) {
      setError('Keep at least one image in the homepage hero.');
      return;
    }
    const nextSlides = slidesRef.current.filter((slide) => slide.id !== slideId);
    slidesRef.current = nextSlides;
    updateField('slides', nextSlides);
    setError('');
  };

  const moveSlide = (slideId, direction) => {
    const index = slidesRef.current.findIndex((slide) => slide.id === slideId);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= slidesRef.current.length) return;

    const nextSlides = [...slidesRef.current];
    [nextSlides[index], nextSlides[targetIndex]] = [nextSlides[targetIndex], nextSlides[index]];
    slidesRef.current = nextSlides;
    updateField('slides', nextSlides);
  };

  const uploadSlideImage = async (slideId, file) => {
    if (!file) return;
    const mimeType = file.type.toLowerCase();
    const extensionCanIdentifyImage =
      (!mimeType || mimeType === 'application/octet-stream') && ALLOWED_IMAGE_EXTENSIONS.test(file.name);
    if (!ALLOWED_IMAGE_TYPES.has(mimeType) && !extensionCanIdentifyImage) {
      setError('Choose a JPEG, PNG, WebP, GIF, AVIF, HEIC, or HEIF image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Hero images must be 25 MB or smaller.');
      return;
    }

    setUploadingSlideId(slideId);
    setError('');
    try {
      const payload = new FormData();
      payload.append('image', file);
      payload.append('folder', 'echo-egypt/hero');
      const response = await adminService.uploads.single(payload);
      const uploadedImage = response?.data;
      if (!uploadedImage?.url || !uploadedImage?.publicId) {
        throw new Error('The image upload did not return a usable image reference.');
      }

      const slide = slidesRef.current.find((item) => item.id === slideId);
      const fileAlt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      updateSlide(slideId, {
        image: uploadedImage.url,
        publicId: uploadedImage.publicId,
        alt: slide?.alt || fileAlt,
      });
    } catch (uploadError) {
      const message = uploadError.message || '';
      setError(
        /timeout/i.test(message)
          ? 'The upload timed out. Please retry or choose an image under 25 MB.'
          : message || 'The hero image could not be uploaded.'
      );
    } finally {
      setUploadingSlideId('');
    }
  };

  return {
    slides,
    uploadingSlideId,
    error,
    setError,
    updateField,
    updateSlide,
    addSlide,
    removeSlide,
    moveSlide,
    uploadSlideImage,
  };
}
