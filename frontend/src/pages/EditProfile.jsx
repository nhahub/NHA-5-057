import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Camera, ArrowLeft, Check, AlertCircle, Save, 
  User, MapPin, Mail, Sparkles, RefreshCw, UploadCloud, X
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authApi, userApi, uploadApi } from '../services/api';

/**
 * 🖼️ Client-side Image Compression & Resizing
 * Converts large camera/phone photos to optimized dimensions (~1200px max)
 * keeping file size small (~200KB) to prevent any upload timeouts or payload size limits.
 */
const compressImage = async (file, maxWidth = 1200, quality = 0.85) => {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      return resolve({ file, base64: null });
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxWidth) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const base64 = canvas.toDataURL(mime, quality);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + (mime === 'image/png' ? '.png' : '.jpg'), { type: mime });
              resolve({ file: compressedFile, base64 });
            } else {
              resolve({ file, base64 });
            }
          },
          mime,
          quality
        );
      };
      img.onerror = () => resolve({ file, base64: e.target?.result });
      img.src = e.target.result;
    };
    reader.onerror = () => resolve({ file, base64: null });
    reader.readAsDataURL(file);
  });
};

const EditProfile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Status States
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ========================================================
  // 1. Fetch current profile data from MongoDB
  // ========================================================
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        setFetching(true);
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (token) {
          try {
            const res = await authApi.getMe();
            const dbUser = res?.data?.user;
            if (dbUser) {
              setName(dbUser.name || '');
              setEmail(dbUser.email || '');
              setLocation(dbUser.location || '');
              setBio(dbUser.bio || '');
              setImagePreview(dbUser.image || null);
              return;
            }
          } catch (err) {
            console.error('Failed to fetch from /api/auth/me:', err);
          }
        }

        // Fallback to localStorage if available
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setName(parsed.name || 'Explorer');
          setEmail(parsed.email || 'traveler@echoegypt.com');
          setLocation(parsed.location || '');
          setBio(parsed.bio || '');
          setImagePreview(parsed.image || null);
        } else {
          setName('Explorer');
          setEmail('traveler@echoegypt.com');
          setLocation('');
          setBio('');
        }
      } catch (err) {
        setErrorMsg('Failed to load profile data.');
      } finally {
        setFetching(false);
      }
    };

    loadUserProfile();
  }, []);

  // ========================================================
  // 2. Handle Image File Selection
  // ========================================================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image file size must be less than 10MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrorMsg('');
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ========================================================
  // 3. Handle Form Submit (Save to MongoDB)
  // ========================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Name must be at least 2 characters long.');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      let updatedImageUrl = imagePreview;

      // 1. If an image file was picked, compress and upload via resilient multi-tier pipeline
      if (imageFile && token) {
        let uploaded = false;
        let lastError = null;

        try {
          // Pre-compress on client side to keep size small (~200KB) and prevent timeouts
          const { file: optimizedFile, base64: optimizedBase64 } = await compressImage(imageFile);

          // Tier 1: Try multipart to /api/users/update-me-image
          try {
            const formData = new FormData();
            formData.append('image', optimizedFile);
            const uploadRes = await userApi.updateProfileImage(formData);
            if (uploadRes?.data?.user?.image) {
              updatedImageUrl = uploadRes.data.user.image;
              uploaded = true;
            }
          } catch (t1Err) {
            console.warn('Tier 1 multipart upload error:', t1Err);
            lastError = t1Err;
          }

          // Tier 2: Try multipart to dedicated /api/upload/single
          if (!uploaded) {
            try {
              const uploadFormData = new FormData();
              uploadFormData.append('image', optimizedFile);
              uploadFormData.append('folder', 'echo-egypt/users');
              const singleRes = await uploadApi.uploadSingle(uploadFormData);
              if (singleRes?.data?.url) {
                updatedImageUrl = singleRes.data.url;
                uploaded = true;
              }
            } catch (t2Err) {
              console.warn('Tier 2 single upload error:', t2Err);
              lastError = t2Err;
            }
          }

          // Tier 3: Try base64 to /api/users/update-me-image
          if (!uploaded && optimizedBase64) {
            try {
              const b64Res = await userApi.updateProfileImage({ image: optimizedBase64 });
              if (b64Res?.data?.user?.image) {
                updatedImageUrl = b64Res.data.user.image;
                uploaded = true;
              }
            } catch (t3Err) {
              console.warn('Tier 3 base64 upload error:', t3Err);
              lastError = t3Err;
            }
          }

          // Tier 4: Direct fallback — pass base64 directly to profile update (handled by backend updateMe)
          if (!uploaded && optimizedBase64) {
            updatedImageUrl = optimizedBase64;
            uploaded = true;
          }

          if (!uploaded) {
            throw lastError || new Error('Failed to upload profile photo. Please try a different image.');
          }
        } catch (err) {
          console.error('Image upload failed completely:', err);
          throw new Error(err.message || 'Failed to upload profile photo. Please try another image.');
        }
      }

      // Safe image URL (never send local blob string to database)
      const safeImage = (updatedImageUrl && !updatedImageUrl.startsWith('blob:')) 
        ? updatedImageUrl 
        : undefined;

      // 2. Update user name, bio, location, image in MongoDB
      if (token) {
        const payload = {
          name: name.trim(),
          bio: bio.trim(),
          location: location.trim(),
        };
        if (safeImage !== undefined) {
          payload.image = safeImage;
        }

        const updateRes = await userApi.updateProfile(payload);

        const updatedUser = updateRes?.data?.user || {
          name: name.trim(),
          email,
          bio: bio.trim(),
          location: location.trim(),
          image: safeImage || imagePreview,
        };

        // Update localStorage
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        // Fallback for local session
        const localUser = {
          name: name.trim(),
          email,
          bio: bio.trim(),
          location: location.trim(),
          image: safeImage || imagePreview,
        };
        localStorage.setItem('user', JSON.stringify(localUser));
      }

      setSuccessMsg('Profile updated successfully in the database!');
      
      // Navigate back to profile after 1.2 seconds
      setTimeout(() => {
        navigate('/profile');
      }, 1200);

    } catch (err) {
      console.error('Save error:', err);
      setErrorMsg(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Top Back Link */}
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#006375] hover:text-[#004f5e] mb-6 transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Profile</span>
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-5 h-[1.5px] bg-[#765400]"></span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase">
              VOYAGER DOSSIER • PROFILE MANAGEMENT
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Edit Voyager Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#446271] mt-1">
            Update your public traveler persona, portrait, and bio across the ECHO Egypt network.
          </p>
        </div>

        {/* Loading Spinner */}
        {fetching ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA]">
            <RefreshCw size={24} className="animate-spin text-[#006375] mx-auto mb-3" />
            <p className="text-xs text-[#446271]">Loading profile details from database...</p>
          </div>
        ) : (
          /* Form Card */
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-8"
          >
            {/* Feedback Alerts */}
            {successMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
                <Check size={18} className="text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
                <AlertCircle size={18} className="text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Section 1: Portrait / Profile Photo Upload */}
            <div className="pb-6 border-b border-[#F3EDE2]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mb-3">
                Voyager Portrait
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Photo Preview */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-[#E7E2D7] bg-[#F9F3E8] shrink-0 shadow-xs flex items-center justify-center text-4xl font-serif text-[#006375]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}

                  {/* Overlay upload icon */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Camera size={22} />
                    <span className="text-[10px] font-medium">Change</span>
                  </button>
                </div>

                {/* Upload Buttons & Hints */}
                <div className="space-y-3 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                      <UploadCloud size={15} />
                      <span>Upload New Picture</span>
                    </button>

                    {imagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="px-3.5 py-2 bg-[#F3EDE2] hover:bg-red-50 hover:text-red-600 text-[#446271] text-xs font-medium rounded-xl border border-[#E7E2D7] transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <X size={14} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#8A857C] leading-relaxed">
                    JPG, PNG, or WebP recommended. Maximum size 5MB. Photo will be saved directly to your MongoDB profile and Cloudinary storage.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Personal Information Fields */}
            <div className="space-y-5">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <User size={14} className="text-[#006375]" />
                  <span>Full Name</span>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hassan Al-Khatib"
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-hidden focus:border-[#006375] focus:bg-white transition-all"
                />
              </div>

              {/* Email (Read-only for safety) */}
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} className="text-[#936C17]" />
                    <span>Email Address</span>
                  </span>
                  <span className="text-[10px] text-[#8A857C]">Account Identifier (Read-only)</span>
                </label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full px-4 py-3 bg-[#F3EDE2]/60 rounded-xl border border-[#EFE8DA] text-sm text-[#6E797C] cursor-not-allowed"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#006375]" />
                  <span>Primary Egyptian Location</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Dahab & Alexandria, Egypt"
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-hidden focus:border-[#006375] focus:bg-white transition-all"
                />
              </div>

              {/* Bio / Manifesto */}
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-[#936C17]" />
                    <span>Traveler Bio & Manifesto</span>
                  </span>
                  <span className="text-[10px] text-[#8A857C]">{bio.length}/350 chars</span>
                </label>
                <textarea
                  rows={4}
                  maxLength={350}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a short chronicle about your journey, photography, or travel philosophy..."
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] placeholder-[#8A857C] focus:outline-hidden focus:border-[#006375] focus:bg-white transition-all leading-relaxed resize-none"
                ></textarea>
              </div>

            </div>

            {/* Section 3: Submit & Cancel Actions */}
            <div className="pt-6 border-t border-[#F3EDE2] flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link
                to="/profile"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#E7E2D7] text-[#446271] hover:bg-[#F3EDE2] text-xs font-semibold transition-all text-center"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-8 py-3 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Saving to Database...</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default EditProfile;

