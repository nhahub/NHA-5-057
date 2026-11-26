import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { REPORT_CATEGORIES } from '../services/reportsStorage';
import { tripsStorage } from '../services/tripsStorage';
import { formatReportDescription, reportService } from '../services/report.service';
import { useAuth } from '../context/AuthContext';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024;

/**
 * Compress and downscale an uploaded image preview to max 1000px JPEG (0.8 quality).
 */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (e) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Failed to decode image data.'));
      img.onload = () => {
        const maxDim = 1000;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(e.target.result);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Manages ReportModal form state, image compression, validation, and API submission.
 */
export function useReportModal({
  isOpen,
  onClose,
  initialTripTitle = '',
  initialTripId = null,
  initialPlace = '',
  initialTargetType = 'place',
  initialTargetId = null,
  onReportSubmitted,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [relatedPlace, setRelatedPlace] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [availableTrips, setAvailableTrips] = useState([]);

  useEffect(() => {
    if (!isOpen) return;
    const all = tripsStorage.getAllTrips();
    setAvailableTrips(all);
    setTitle('');
    setCategory(REPORT_CATEGORIES[0]);
    setSelectedTripId(initialTripId || (all.length > 0 ? all[0].id : ''));
    setRelatedPlace(initialPlace || '');
    setDescription('');
    setAttachmentUrl('');
    setAttachmentFile(null);
    setAttachmentPreview(null);
    setErrors({});
    setIsProcessingImage(false);
    setIsSubmitting(false);
  }, [isOpen, initialTripId, initialPlace]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return setErrors((prev) => ({
        ...prev,
        attachment: 'Please select a valid image file (JPEG, PNG, WebP, or GIF).',
      }));
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return setErrors((prev) => ({
        ...prev,
        attachment: 'Selected file is too large (maximum 3MB). Please choose a smaller photo.',
      }));
    }

    setIsProcessingImage(true);
    setErrors((prev) => ({ ...prev, attachment: null, general: null }));
    try {
      const compressedDataUrl = await compressImage(file);
      setAttachmentPreview(compressedDataUrl);
      setAttachmentUrl('');
      setAttachmentFile(file);
    } catch {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Could not process the selected image. Please try another photo or enter an image URL.',
      }));
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveAttachment = () => {
    setAttachmentPreview(null);
    setAttachmentUrl('');
    setAttachmentFile(null);
    setErrors((prev) => ({ ...prev, attachment: null, general: null }));
  };

  const handleUrlChange = (url) => {
    setAttachmentUrl(url);
    setAttachmentFile(null);
    setAttachmentPreview(url || null);
    setErrors((prev) => ({ ...prev, attachment: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setErrors({ general: 'Please sign in before submitting a report.', requireLogin: true });
      return;
    }

    const newErrors = {};
    if (!title.trim() || title.trim().length < 4) newErrors.title = 'Title must be at least 4 characters long.';
    if (!description.trim() || description.trim().length < 15) {
      newErrors.description = 'Please provide a detailed description (at least 15 characters).';
    }
    if (Object.keys(newErrors).length > 0) return setErrors(newErrors);

    const matchedTrip = availableTrips.find((t) => t.id === selectedTripId);
    const relatedTripTitle = matchedTrip ? matchedTrip.title : initialTripTitle || 'General Experience';
    const placeName = relatedPlace.trim() || (matchedTrip ? matchedTrip.destination : 'Sinai & Western Desert');

    setIsSubmitting(true);
    setErrors({});
    try {
      const mappedCategory = reportService.categoryToApi(category);
      const reportDescription = formatReportDescription({ title, category, relatedTripTitle, description });

      let photo;
      if (attachmentFile) photo = await reportService.uploadPhoto(attachmentFile);
      else if (attachmentUrl.trim()) photo = { url: attachmentUrl.trim() };

      const isEntityReport = ['experience', 'memory', 'user'].includes(initialTargetType) && initialTargetId;
      const response = await reportService.create({
        targetType: isEntityReport ? initialTargetType : 'place',
        ...(isEntityReport ? { targetId: initialTargetId } : { place: { name: placeName } }),
        category: mappedCategory.category,
        reason: mappedCategory.reason,
        description: reportDescription,
        ...(photo && { photo }),
      });

      if (onReportSubmitted) {
        await onReportSubmitted({
          ...(response?.data?.report || response?.report || {}),
          title: title.trim(),
        });
      }
      setTitle('');
      setDescription('');
      setRelatedPlace('');
      setAttachmentUrl('');
      setAttachmentFile(null);
      setAttachmentPreview(null);
      setErrors({});
      onClose();
    } catch (error) {
      setErrors({ general: error.message || 'Could not submit your report. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    navigate, location,
    title, setTitle,
    category, setCategory,
    selectedTripId, setSelectedTripId,
    relatedPlace, setRelatedPlace,
    description, setDescription,
    attachmentUrl, attachmentPreview,
    isProcessingImage, isSubmitting,
    errors, setErrors, availableTrips,
    handleFileChange, handleRemoveAttachment, handleUrlChange, handleSubmit,
  };
}
