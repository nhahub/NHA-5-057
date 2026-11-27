import { useRef, useState } from 'react';
import {
  MAX_OPTIONS_PER_SERVICE,
  createEmptyOption,
} from '../../components/admin/experience/experienceFormUtils';
import { uploadApi } from '../../services/api';

/**
 * Manages state, options, and image upload for a single stop service.
 */
export function useServiceEditor({ service, onChange, disabled = false }) {
  const [isExpanded, setIsExpanded] = useState(service.isExpanded ?? false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const options = Array.isArray(service.options) ? service.options : [];
  const activeOptions = options.filter((o) => o && o.isActive !== false);
  const hasOptions = activeOptions.length > 0;

  const handleField = (field, value) => {
    if (disabled) return;
    if (field === 'price' && Number(value) > 0) {
      onChange({ ...service, price: value, isIncluded: false });
      return;
    }
    if (field === 'isIncluded' && value) {
      onChange({ ...service, isIncluded: true, price: 0 });
      return;
    }
    onChange({ ...service, [field]: value });
  };

  const handleAddOption = () => {
    if (disabled || options.length >= MAX_OPTIONS_PER_SERVICE) return;
    onChange({ ...service, options: [...options, createEmptyOption(options.length === 0)] });
  };

  const handleUpdateOption = (optIndex, updatedOpt) => {
    if (disabled) return;
    const newOptions = [...options];
    newOptions[optIndex] = updatedOpt;
    onChange({ ...service, options: newOptions });
  };

  const handleToggleOptionActive = (optIndex) => {
    if (disabled) return;
    const opt = options[optIndex];
    const newOptions = [...options];
    newOptions[optIndex] = { ...opt, isActive: opt.isActive === false };
    onChange({ ...service, options: newOptions });
  };

  const handleSetDefaultOption = (optIndex) => {
    if (disabled) return;
    onChange({
      ...service,
      options: options.map((opt, i) => ({ ...opt, isDefault: i === optIndex })),
    });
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

    setUploadingImage(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', 'echo-egypt/experiences');
      const response = await uploadApi.uploadSingle(formData);
      const url = response.data?.url || response.data?.secureUrl;
      const publicId = response.data?.publicId || response.data?.public_id;
      if (url) handleField('image', { url, publicId });
    } catch (err) {
      setUploadError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = () => handleField('image', null);

  return {
    isExpanded,
    setIsExpanded,
    uploadingImage,
    uploadError,
    fileInputRef,
    options,
    hasOptions,
    handleField,
    handleAddOption,
    handleUpdateOption,
    handleToggleOptionActive,
    handleSetDefaultOption,
    handleUploadImage,
    handleRemoveImage,
  };
}
