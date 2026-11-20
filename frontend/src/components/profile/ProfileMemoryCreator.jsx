import React, { useState, useRef } from 'react';
import { X, Check, AlertCircle, Compass, UploadCloud, Star, RefreshCw, Sparkles } from 'lucide-react';
import { memoriesApi } from '../../services/api';

export default function ProfileMemoryCreator({
  showCreateMemory,
  setShowCreateMemory,
  rawExperiencesList = [],
  user = {},
  onMemoryCreated,
  createMemoryRef,
}) {
  const localRef = useRef(null);
  const containerRef = createMemoryRef || localRef;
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

  if (!showCreateMemory) return null;

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return setError('Please select a valid image (PNG, JPG, WebP).');
    }
    if (file.size > 8 * 1024 * 1024) {
      return setError('Image size must be less than 8MB.');
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !desc.trim()) {
      return setError('Please fill in title and reflections.');
    }

    const expId = experienceId || rawExperiencesList[0]?._id;
    if (!expId) {
      return setError('Please select an associated sanctuary.');
    }

    const finalImg = useUrlMode ? imageUrl.trim() : imagePreview;
    if (!imageFile && !finalImg) {
      return setError('Please provide a photograph or image link.');
    }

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
        payload = {
          title: title.trim(),
          description: desc.trim(),
          experience: expId,
          rating: Number(rating),
          images: [finalImg],
        };
      }

      const res = await memoriesApi.createMemory(payload);
      const memObj = res?.data?.memory || res?.data || res;

      const newMem = {
        id: memObj._id || Date.now().toString(),
        title: title.trim(),
        description: desc.trim(),
        location: rawExperiencesList.find((ex) => ex._id === expId)?.location || 'Egypt',
        date: 'Just now',
        platesCount: 1,
        likes: 0,
        author: { name: user.name || 'Explorer', avatar: user.image, badge: user.role },
        image: memObj.images?.[0] || finalImg,
      };

      if (onMemoryCreated) {
        onMemoryCreated(newMem);
      }

      setSuccess('Memory archived successfully into your living ledger!');
      setTitle('');
      setDesc('');
      setImageFile(null);
      setImagePreview(null);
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

  return (
    <div ref={containerRef} className="bg-white rounded-3xl p-6 sm:p-9 border-2 border-[#006375]/30 shadow-md relative overflow-hidden">
      <div className="flex items-start justify-between pb-4 border-b border-[#F3EDE2] mb-6">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-4 h-[1.5px] bg-[#936C17]" />
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#936C17] uppercase">
              VOYAGER CHRONICLES • CREATE MEMORY
            </span>
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1D1C15]">Share an Expedition Memory</h3>
          <p className="text-xs text-[#446271] mt-0.5">
            Record analog plates, unhurried reflections, and memories directly from your profile.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateMemory(false)}
          className="p-2 text-[#446271] hover:text-[#1D1C15] hover:bg-[#F3EDE2] rounded-full cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
            <Check size={18} className="text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
            <AlertCircle size={18} className="text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Associated Sanctuary / Experience <span className="text-red-500">*</span>
            </label>
            {rawExperiencesList.length === 0 ? (
              <div className="p-3 bg-[#F9F3E8] border border-[#E7E2D7] rounded-xl text-xs text-[#765400]">
                <span>No registered sanctuaries available yet.</span>
              </div>
            ) : (
              <div className="relative">
                <select
                  value={experienceId || rawExperiencesList[0]?._id || ''}
                  onChange={(e) => setExperienceId(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] font-medium appearance-none cursor-pointer"
                  required
                >
                  {rawExperiencesList.map((exp) => (
                    <option key={exp._id} value={exp._id}>
                      {exp.name} {exp.location ? `— ${exp.location}` : ''}
                    </option>
                  ))}
                </select>
                <Compass size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#765400]" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Memory Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Ras Abu Galum Twilight Embers"
              className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]"
              required
            />
          </div>
        </div>

        {/* Media Upload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Visual Plate / Photo <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setUseUrlMode(!useUrlMode)}
              className="text-[11px] font-semibold text-[#006375] hover:underline cursor-pointer"
            >
              {useUrlMode ? 'Switch to Device Upload' : 'Use Direct Image Link'}
            </button>
          </div>

          {!useUrlMode ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImageChange}
                className="hidden"
                id="inprofile-memory-image"
              />
              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#1D1C15] h-56 group">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-white text-[#1D1C15] text-xs font-semibold rounded-xl shadow-md hover:bg-[#F3EDE2] cursor-pointer"
                    >
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="p-2 bg-red-600 text-white rounded-xl shadow-md hover:bg-red-700 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="inprofile-memory-image"
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E7E2D7] hover:border-[#006375] bg-[#F9F3E8] rounded-2xl cursor-pointer text-center group"
                >
                  <div className="w-10 h-10 rounded-full bg-[#E7E2D7] group-hover:bg-[#ADECFF]/40 text-[#006375] flex items-center justify-center mb-2">
                    <UploadCloud size={20} />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1C15]">
                    Click to upload photo from your device
                  </span>
                  <span className="text-[11px] text-[#446271] mt-0.5">Supports JPG, PNG, or WebP up to 8MB</span>
                </label>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setImagePreview(e.target.value);
                }}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]"
              />
              {imageUrl && (
                <div className="h-40 rounded-xl overflow-hidden border border-[#E7E2D7]">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
            Expedition Chronicle & Reflections <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Three uninterrupted days without cellular waves..."
            className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed resize-y"
            required
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mr-2">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 text-[#936C17] hover:scale-110 transition-transform cursor-pointer"
              >
                <Star
                  size={20}
                  className={`${(hoverRating || rating) >= star ? 'fill-[#936C17] text-[#936C17]' : 'text-[#BEC8CC]'} transition-colors`}
                />
              </button>
            ))}
            <span className="text-xs font-semibold text-[#765400] ml-1">{rating} / 5</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreateMemory(false)}
              className="px-5 py-2.5 bg-[#F3EDE2] hover:bg-[#E7E2D7] text-[#1D1C15] text-xs font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Archiving...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Archive Memory</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
