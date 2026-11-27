import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useMaintenance } from '../maintenance/maintenanceContext';

/**
 * Manages EditProfile data loading, avatar upload/removal, and profile submission.
 */
export function useEditProfile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const coverFileInputRef = useRef(null);
  const { updateUser, refreshUser } = useAuth();
  const { platformSettings } = useMaintenance();
  const defaultCoverImage = platformSettings?.profileCover?.image || '/hero-nile.jpg';

  const [form, setForm] = useState({ name: '', email: '', location: '', bio: '' });
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [coverImagePreview, setCoverImagePreview] = useState('');
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [coverImageRemoved, setCoverImageRemoved] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!coverImagePreview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(coverImagePreview);
  }, [coverImagePreview]);

  useEffect(() => {
    let active = true;
    authApi
      .getMe()
      .then((res) => {
        const u = res?.data?.user;
        if (u && active) {
          setForm({ name: u.name || '', email: u.email || '', location: u.location || '', bio: u.bio || '' });
          setImagePreview(u.image || null);
          setCoverImagePreview(u.coverImage || '');
        }
      })
      .catch(() => {
        const local = localStorage.getItem('user');
        if (local && active) {
          const u = JSON.parse(local);
          setForm({ name: u.name || '', email: u.email || '', location: u.location || '', bio: u.bio || '' });
          setImagePreview(u.image || null);
          setCoverImagePreview(u.coverImage || '');
        }
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setErrorMsg('Please choose a valid image file (PNG, JPG, WebP).');
    if (file.size > 8 * 1024 * 1024) return setErrorMsg('Image size must be less than 8MB.');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageRemoved(false);
    setErrorMsg('');
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageRemoved(true);
  };

  const handleCoverImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = new Set([
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'image/avif', 'image/heic', 'image/heif',
    ]);
    const mimeType = file.type.toLowerCase();
    const extensionCanIdentifyImage =
      (!mimeType || mimeType === 'application/octet-stream') && /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name);
    if (!allowedTypes.has(mimeType) && !extensionCanIdentifyImage) {
      setErrorMsg('Please choose a JPEG, PNG, WebP, GIF, AVIF, HEIC, or HEIF image.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setErrorMsg('Cover image size must be 25 MB or smaller.');
      return;
    }
    setCoverImageFile(file);
    setCoverImagePreview(URL.createObjectURL(file));
    setCoverImageRemoved(false);
    setErrorMsg('');
  };

  const handleUseDefaultCover = () => {
    setCoverImageFile(null);
    setCoverImagePreview('');
    setCoverImageRemoved(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!form.name.trim() || form.name.trim().length < 2) {
      return setErrorMsg('Name must be at least 2 characters long.');
    }

    try {
      setSaving(true);
      let updatedUser = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const imgRes = await userApi.updateProfileImage(formData);
        updatedUser = imgRes?.data?.user;
      } else if (imageRemoved) {
        const removeRes = await userApi.updateProfileImage({ removeImage: true, image: null });
        updatedUser = removeRes?.data?.user;
      }

      if (coverImageFile) {
        const coverFormData = new FormData();
        coverFormData.append('image', coverImageFile);
        const coverRes = await userApi.updateProfileCover(coverFormData);
        updatedUser = coverRes?.data?.user || updatedUser;
      } else if (coverImageRemoved) {
        const coverRes = await userApi.updateProfileCover({ removeCover: true });
        updatedUser = coverRes?.data?.user || updatedUser;
      }

      const profRes = await userApi.updateProfile({
        name: form.name.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
      });
      updatedUser = profRes?.data?.user || updatedUser;

      if (updatedUser) {
        updateUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        await refreshUser();
      }
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => navigate('/profile'), 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile. Please verify your connection.');
    } finally {
      setSaving(false);
    }
  };

  return {
    fileInputRef,
    coverFileInputRef,
    form, setForm,
    imagePreview, setImagePreview,
    coverImagePreview,
    coverImageFile,
    coverImageRemoved,
    defaultCoverImage,
    fetching, saving, successMsg, errorMsg,
    handleImageChange, handleRemoveImage,
    handleCoverImageChange, handleUseDefaultCover, handleSubmit,
  };
}
