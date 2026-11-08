import React from 'react';
import { 
  X, Check, AlertCircle, Compass, UploadCloud, 
  Star, RefreshCw, Sparkles 
} from 'lucide-react';

const ProfileMemoryCreator = ({
  createMemoryRef,
  showCreateMemory,
  setShowCreateMemory,
  handleCreateMemorySubmit,
  createMemSuccess,
  createMemError,
  rawExperiencesList,
  memExperience,
  setMemExperience,
  memTitle,
  setMemTitle,
  useUrlMode,
  setUseUrlMode,
  memoryFileInputRef,
  handleMemoryImageChange,
  memImagePreview,
  setMemImageFile,
  setMemImagePreview,
  memImageUrl,
  setMemImageUrl,
  memDesc,
  setMemDesc,
  memRating,
  setMemRating,
  memHoverRating,
  setMemHoverRating,
  creatingMemory,
}) => {
  if (!showCreateMemory) return null;

  return (
    <div
      ref={createMemoryRef}
      className="bg-white rounded-3xl p-6 sm:p-9 border-2 border-[#006375]/30 shadow-md transition-all relative overflow-hidden"
    >
      <div className="flex items-start justify-between pb-4 border-b border-[#F3EDE2] mb-6">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-4 h-[1.5px] bg-[#936C17]"></span>
            <span className="text-[11px] font-bold tracking-[0.2em] text-[#936C17] uppercase">
              VOYAGER CHRONICLES • CREATE MEMORY
            </span>
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#1D1C15]">
            Share an Expedition Memory
          </h3>
          <p className="text-xs text-[#446271] mt-0.5">
            Record analog plates, unhurried reflections, and memories directly from your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateMemory(false)}
          className="p-2 text-[#446271] hover:text-[#1D1C15] hover:bg-[#F3EDE2] rounded-full transition-colors cursor-pointer"
          title="Close form"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleCreateMemorySubmit} className="space-y-6">
        {/* Feedback Alerts */}
        {createMemSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
            <Check size={18} className="text-emerald-600 shrink-0" />
            <span>{createMemSuccess}</span>
          </div>
        )}

        {createMemError && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
            <AlertCircle size={18} className="text-red-600 shrink-0" />
            <span>{createMemError}</span>
          </div>
        )}

        {/* Row 1: Experience & Title */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Associated Sanctuary / Experience <span className="text-red-500">*</span>
            </label>
            {rawExperiencesList.length === 0 ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                <span>No registered sanctuaries found in database. </span>
                <a href="/admin/experiences/new" className="font-bold underline text-[#006375]">Add one in Admin Portal</a>
              </div>
            ) : (
              <div className="relative">
                <select
                  value={memExperience}
                  onChange={(e) => setMemExperience(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] font-medium appearance-none cursor-pointer"
                  required
                >
                  {rawExperiencesList.map((exp) => (
                    <option key={exp._id} value={exp._id}>
                      {exp.name} {exp.location ? `— ${exp.location}` : ''}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#765400]">
                  <Compass size={16} />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Memory Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={memTitle}
              onChange={(e) => setMemTitle(e.target.value)}
              placeholder="e.g., Ras Abu Galum Twilight Embers"
              className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]"
              required
            />
          </div>
        </div>

        {/* Row 2: Visual Plate Photo Upload */}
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
                ref={memoryFileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleMemoryImageChange}
                className="hidden"
                id="inprofile-memory-image"
              />

              {memImagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#1D1C15] h-56 group">
                  <img
                    src={memImagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => memoryFileInputRef.current?.click()}
                      className="px-4 py-2 bg-white text-[#1D1C15] text-xs font-semibold rounded-xl shadow-md hover:bg-[#F3EDE2] cursor-pointer"
                    >
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMemImageFile(null);
                        setMemImagePreview(null);
                        if (memoryFileInputRef.current) memoryFileInputRef.current.value = '';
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
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E7E2D7] hover:border-[#006375] bg-[#F9F3E8] hover:bg-[#F3EDE2]/60 rounded-2xl cursor-pointer transition-all text-center group"
                >
                  <div className="w-10 h-10 rounded-full bg-[#E7E2D7] group-hover:bg-[#ADECFF]/40 text-[#006375] flex items-center justify-center mb-2 transition-colors">
                    <UploadCloud size={20} />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#1D1C15]">
                    Click to upload photo from your device
                  </span>
                  <span className="text-[11px] text-[#446271] mt-0.5">
                    Supports JPG, PNG, or WebP up to 8MB (Cloudinary storage)
                  </span>
                </label>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="url"
                value={memImageUrl}
                onChange={(e) => {
                  setMemImageUrl(e.target.value);
                  setMemImagePreview(e.target.value);
                }}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]"
              />
              {memImageUrl && (
                <div className="h-40 rounded-xl overflow-hidden border border-[#E7E2D7]">
                  <img src={memImageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Row 3: Chronicle Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
            Expedition Chronicle & Reflections <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={memDesc}
            onChange={(e) => setMemDesc(e.target.value)}
            placeholder="Three uninterrupted days without cellular waves. Cooking lentil stew on acacia logs under the constellation of Orion..."
            className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed resize-y"
            required
          />
        </div>

        {/* Row 4: Star Rating & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mr-2">
              Rating:
            </span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setMemRating(star)}
                onMouseEnter={() => setMemHoverRating(star)}
                onMouseLeave={() => setMemHoverRating(0)}
                className="p-1 text-[#936C17] hover:scale-110 transition-transform cursor-pointer"
              >
                <Star
                  size={20}
                  className={`${
                    (memHoverRating || memRating) >= star
                      ? 'fill-[#936C17] text-[#936C17]'
                      : 'text-[#BEC8CC]'
                  } transition-colors`}
                />
              </button>
            ))}
            <span className="text-xs font-semibold text-[#765400] ml-1">
              {memRating} / 5
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreateMemory(false)}
              className="px-5 py-2.5 bg-[#F3EDE2] hover:bg-[#E7E2D7] text-[#1D1C15] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creatingMemory}
              className="px-6 py-2.5 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              {creatingMemory ? (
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
};

export default ProfileMemoryCreator;

