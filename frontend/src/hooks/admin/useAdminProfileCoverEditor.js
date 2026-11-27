import { useState } from 'react';
import adminService from '../../services/admin.service';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
]);
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i;

export function useAdminProfileCoverEditor({ cover, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const uploadCover = async (file) => {
    if (!file) return;
    const mimeType = file.type.toLowerCase();
    const extensionCanIdentifyImage =
      (!mimeType || mimeType === 'application/octet-stream') && ALLOWED_IMAGE_EXTENSIONS.test(file.name);
    if (!ALLOWED_IMAGE_TYPES.has(mimeType) && !extensionCanIdentifyImage) {
      setError('Choose a JPEG, PNG, WebP, GIF, AVIF, HEIC, or HEIF image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Profile cover images must be 25 MB or smaller.');
      return;
    }

    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', 'echo-egypt/profile-covers');
      const response = await adminService.uploads.single(formData);
      const image = response?.data;
      if (!image?.url || !image?.publicId) {
        throw new Error('The profile cover upload did not return a usable image.');
      }
      onChange('profileCover', { image: image.url, publicId: image.publicId });
    } catch (uploadError) {
      setError(uploadError.message || 'The default profile cover could not be uploaded.');
    } finally {
      setUploading(false);
    }
  };

  const clearCover = () => {
    onChange('profileCover', { image: '', publicId: '' });
    setError('');
  };

  return { cover, uploading, error, uploadCover, clearCover };
}
