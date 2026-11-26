import { useRef, useState } from 'react';
import {
  MAX_SERVICES_PER_STOP,
  MAX_STOP_IMAGES,
  createEmptyService,
} from '../../components/admin/experience/experienceFormUtils';
import { uploadApi } from '../../services/api';

/**
 * Manages state and mutations for a single itinerary stop (fields, location, gallery, services).
 */
export function useStopEditor({ stop, onChange, experienceGovernorate = '', experienceCity = '', disabled = false }) {
  const [isExpanded, setIsExpanded] = useState(stop.isExpanded ?? false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [manualUrlInput, setManualUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef(null);

  const services = Array.isArray(stop.services) ? stop.services : [];
  const images = Array.isArray(stop.images) ? stop.images : [];
  const hasCoords = Boolean(
    stop.coordinates && typeof stop.coordinates.lat === 'number' && typeof stop.coordinates.lng === 'number'
  );
  const selectedGovernorate = stop.governorate || experienceGovernorate;
  const selectedCity = stop.governorate ? stop.city || '' : stop.city ?? experienceCity;

  const handleField = (field, value) => {
    if (disabled) return;
    onChange({ ...stop, [field]: value });
  };

  const handleCoordsChange = (coords) => {
    if (disabled) return;
    onChange({
      ...stop,
      coordinates: coords,
      mapUrl: '',
      governorate: stop.governorate || experienceGovernorate,
      city: stop.governorate ? stop.city || '' : stop.city ?? experienceCity,
    });
  };

  const handleGovernorateChange = (event) => {
    if (disabled) return;
    onChange({ ...stop, governorate: event.target.value, city: '', coordinates: null, mapUrl: '' });
  };

  const handleCityChange = (event) => {
    if (disabled) return;
    onChange({ ...stop, governorate: selectedGovernorate, city: event.target.value, coordinates: null, mapUrl: '' });
  };

  const handleUploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size cannot exceed 5 MB.');
      return;
    }
    if (images.length >= MAX_STOP_IMAGES) {
      setUploadError(`Maximum ${MAX_STOP_IMAGES} images allowed per stop.`);
      return;
    }

    setUploadingImage(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', 'echo-egypt/experiences');
      const response = await uploadApi.uploadSingle(formData);
      const url = response.data?.url || response.data?.secureUrl;
      const publicId = response.data?.publicId || response.data?.public_id;
      if (url) handleField('images', [...images, { url, caption: '', publicId }]);
    } catch (err) {
      setUploadError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = manualUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setUploadError('Please provide a valid HTTP or HTTPS image URL.');
      return;
    }
    if (images.length >= MAX_STOP_IMAGES) {
      setUploadError(`Maximum ${MAX_STOP_IMAGES} images allowed per stop.`);
      return;
    }
    setUploadError('');
    handleField('images', [...images, { url: trimmed, caption: '' }]);
    setManualUrlInput('');
    setShowUrlInput(false);
  };

  const handleUpdateImageCaption = (imgIndex, caption) => {
    if (disabled) return;
    const newImages = [...images];
    newImages[imgIndex] = { ...newImages[imgIndex], caption };
    handleField('images', newImages);
  };

  const handleRemoveImage = (imgIndex) => {
    if (disabled) return;
    handleField('images', images.filter((_, i) => i !== imgIndex));
  };

  const handleAddService = () => {
    if (disabled || services.length >= MAX_SERVICES_PER_STOP) return;
    handleField('services', [...services, createEmptyService(services.length)]);
  };

  const handleUpdateService = (srvIndex, updatedSrv) => {
    if (disabled) return;
    const newServices = [...services];
    newServices[srvIndex] = updatedSrv;
    handleField('services', newServices);
  };

  const handleToggleServiceActive = (srvIndex) => {
    if (disabled) return;
    const srv = services[srvIndex];
    const newServices = [...services];
    newServices[srvIndex] = { ...srv, isActive: srv.isActive === false };
    handleField('services', newServices);
  };

  const handleMoveService = (srvIndex, direction) => {
    if (disabled) return;
    const targetIndex = srvIndex + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    const newServices = [...services];
    const [moved] = newServices.splice(srvIndex, 1);
    newServices.splice(targetIndex, 0, moved);
    newServices.forEach((s, idx) => { s.order = idx; });
    handleField('services', newServices);
  };

  return {
    isExpanded, setIsExpanded, mapModalOpen, setMapModalOpen,
    uploadingImage, uploadError, manualUrlInput, setManualUrlInput,
    showUrlInput, setShowUrlInput, fileInputRef,
    services, images, hasCoords, selectedGovernorate, selectedCity,
    handleField, handleCoordsChange, handleGovernorateChange, handleCityChange,
    handleUploadImage, handleAddImageUrl, handleUpdateImageCaption, handleRemoveImage,
    handleAddService, handleUpdateService, handleToggleServiceActive, handleMoveService,
  };
}
