import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Camera, ArrowLeft, Check, AlertCircle, Save, User, MapPin, Mail, Sparkles, RefreshCw, UploadCloud, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EditProfile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { updateUser, refreshUser } = useAuth();

  // Form & Image states
  const [form, setForm] = useState({ name: '', email: '', location: '', bio: '' });
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);

  // Status feedback states
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 🔄 Fetch current profile on mount
  useEffect(() => {
    let active = true;
    authApi.getMe()
      .then((res) => {
        const u = res?.data?.user;
        if (u && active) {
          setForm({ name: u.name || '', email: u.email || '', location: u.location || '', bio: u.bio || '' });
          setImagePreview(u.image || null);
        }
      })
      .catch(() => {
        const local = localStorage.getItem('user');
        if (local && active) {
          const u = JSON.parse(local);
          setForm({ name: u.name || '', email: u.email || '', location: u.location || '', bio: u.bio || '' });
          setImagePreview(u.image || null);
        }
      })
      .finally(() => { if (active) setFetching(false); });

    return () => { active = false; };
  }, []);

  // Handle image file selection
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

  // Submit profile updates to MongoDB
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

      // 1. Upload portrait if new file selected
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const imgRes = await userApi.updateProfileImage(formData);
        updatedUser = imgRes?.data?.user;
      } else if (imageRemoved) {
        const removeRes = await userApi.updateProfileImage({ removeImage: true, image: null });
        updatedUser = removeRes?.data?.user;
      }

      // 2. Update bio, name, location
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

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Top Back Navigation */}
        <Link to="/profile" className="inline-flex items-center gap-2 text-xs font-semibold text-[#006375] hover:text-[#004f5e] mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Profile</span>
        </Link>

        {/* Header */}
        <div className="mb-8">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase block mb-1">
            VOYAGER DOSSIER • PROFILE MANAGEMENT
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Edit Voyager Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#446271] mt-1">
            Update your public traveler persona, portrait, and bio across the ECHO Egypt network.
          </p>
        </div>

        {fetching ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA]">
            <RefreshCw size={24} className="animate-spin text-[#006375] mx-auto mb-3" />
            <p className="text-xs text-[#446271]">Loading profile details...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-8">
            {/* Alerts */}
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

            {/* 1. Portrait Upload */}
            <div className="pb-6 border-b border-[#F3EDE2]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mb-3">
                Voyager Portrait
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-[#E7E2D7] bg-[#F9F3E8] shrink-0 shadow-xs flex items-center justify-center text-4xl font-serif text-[#006375]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Portrait"
                      referrerPolicy="no-referrer"
                      onError={() => setImagePreview(null)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{form.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Camera size={22} />
                    <span className="text-[10px] font-medium">Change</span>
                  </button>
                </div>

                <div className="space-y-3 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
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
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                          setImageRemoved(true);
                        }}
                        className="px-3.5 py-2 bg-[#F3EDE2] hover:bg-red-50 hover:text-red-600 text-[#446271] text-xs font-medium rounded-xl border border-[#E7E2D7] transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <X size={14} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8A857C]">PNG, JPG, or WebP up to 8MB.</p>
                </div>
              </div>
            </div>

            {/* 2. Form Fields */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <User size={14} className="text-[#006375]" />
                  <span>Full Name</span>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Hassan Al-Khatib"
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Mail size={14} className="text-[#936C17]" /><span>Email Address</span></span>
                  <span className="text-[10px] text-[#8A857C]">Account Identifier (Read-only)</span>
                </label>
                <input type="email" disabled value={form.email} className="w-full px-4 py-3 bg-[#F3EDE2]/60 rounded-xl border border-[#EFE8DA] text-sm text-[#6E797C] cursor-not-allowed" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#006375]" />
                  <span>Primary Location</span>
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Dahab & Alexandria, Egypt"
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-[#936C17]" /><span>Traveler Bio & Manifesto</span></span>
                  <span className="text-[10px] text-[#8A857C]">{form.bio.length}/350 chars</span>
                </label>
                <textarea
                  rows={4}
                  maxLength={350}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Share a short chronicle about your journey, photography, or slow travel philosophy..."
                  className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all leading-relaxed resize-none"
                />
              </div>
            </div>

            {/* 3. Actions */}
            <div className="pt-6 border-t border-[#F3EDE2] flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link to="/profile" className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#E7E2D7] text-[#446271] hover:bg-[#F3EDE2] text-xs font-semibold transition-all text-center">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-8 py-3 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? <><RefreshCw size={15} className="animate-spin" /><span>Saving...</span></> : <><Save size={15} /><span>Save Changes</span></>}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
