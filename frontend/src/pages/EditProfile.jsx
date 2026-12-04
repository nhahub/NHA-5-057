import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  Mail,
  MapPin,
  RefreshCw,
  Save,
  Sparkles,
  UploadCloud,
  User,
  X,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useEditProfile } from '../hooks/useEditProfile';

// Voyager profile editor page for updating the cover, portrait, location, and bio.
export default function EditProfile() {
  const p = useEditProfile();

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link to="/profile" className="inline-flex items-center gap-2 text-xs font-semibold text-[#006375] hover:text-[#004f5e] mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Profile</span>
        </Link>

        <div className="mb-8">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase block mb-1">
            VOYAGER DOSSIER • PROFILE MANAGEMENT
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Edit Voyager Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#3E484C] mt-1">
            Update your public traveler persona, portrait, and bio across the ECHO Egypt network.
          </p>
        </div>

        {p.fetching ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE8DA]">
            <RefreshCw size={24} className="animate-spin text-[#006375] mx-auto mb-3" />
            <p className="text-xs text-[#3E484C]">Loading profile details...</p>
          </div>
        ) : (
          <form onSubmit={p.handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-8">
            {p.successMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
                <Check size={18} className="text-emerald-600 shrink-0" /><span>{p.successMsg}</span>
              </div>
            )}
            {p.errorMsg && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
                <AlertCircle size={18} className="text-red-600 shrink-0" /><span>{p.errorMsg}</span>
              </div>
            )}

            <div className="pb-6 border-b border-[#F3EDE2]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mb-3">Profile Cover</label>
              <div className="space-y-4">
                <div className="relative aspect-[3/1] min-h-36 overflow-hidden rounded-2xl border border-[#E7E2D7] bg-gradient-to-br from-[#FFF9EE] via-[#FAF0DA] to-[#F2E2BE]">
                  <img
                    src={p.coverImagePreview || p.defaultCoverImage}
                    alt="Profile cover preview"
                    className={
                      !p.coverImagePreview && p.defaultCoverImage === '/echo-logo.svg'
                        ? 'w-full h-full object-contain p-6'
                        : 'w-full h-full object-cover'
                    }
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {p.coverImagePreview ? 'Your personal cover' : 'Default profile cover'}
                  </span>
                </div>
                <input
                  ref={p.coverFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
                  onChange={(event) => {
                    p.handleCoverImageChange(event);
                    event.target.value = '';
                  }}
                  className="hidden"
                  aria-label="Choose a profile cover image"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => p.coverFileInputRef.current?.click()}
                    disabled={p.saving}
                    className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    <UploadCloud size={15} />
                    <span>{p.coverImagePreview ? 'Change Cover' : 'Upload Personal Cover'}</span>
                  </button>
                  {p.coverImagePreview && (
                    <button
                      type="button"
                      onClick={p.handleUseDefaultCover}
                      disabled={p.saving}
                      className="px-3.5 py-2 bg-[#F3EDE2] hover:bg-white text-[#3E484C] text-xs font-medium rounded-xl border border-[#E7E2D7] transition-all inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <X size={14} /><span>Use Default Cover</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[#8A857C]">
                  JPG, PNG, WebP, GIF, AVIF, HEIC, or HEIF up to 25MB. Leave the default cover in place to use the one chosen by ECHO.
                </p>
              </div>
            </div>

            <div className="pb-6 border-b border-[#F3EDE2]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15] mb-3">Voyager Portrait</label>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-2 border-[#E7E2D7] bg-[#F9F3E8] shrink-0 shadow-xs flex items-center justify-center text-4xl font-serif text-[#006375]">
                  {p.imagePreview ? (
                    <img src={p.imagePreview} alt="Portrait" referrerPolicy="no-referrer" onError={() => p.setImagePreview(null)} className="w-full h-full object-cover" />
                  ) : (
                    <span>{p.form.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                  <button type="button" onClick={() => p.fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer">
                    <Camera size={22} /><span className="text-[10px] font-medium">Change</span>
                  </button>
                </div>

                <div className="space-y-3 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <input ref={p.fileInputRef} type="file" accept="image/*" onChange={p.handleImageChange} className="hidden" />
                    <button type="button" onClick={() => p.fileInputRef.current?.click()} className="px-4 py-2 bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer">
                      <UploadCloud size={15} /><span>Upload New Picture</span>
                    </button>
                    {p.imagePreview && (
                      <button type="button" onClick={p.handleRemoveImage} className="px-3.5 py-2 bg-[#F3EDE2] hover:bg-red-50 hover:text-red-600 text-[#3E484C] text-xs font-medium rounded-xl border border-[#E7E2D7] transition-all inline-flex items-center gap-1.5 cursor-pointer">
                        <X size={14} /><span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8A857C]">PNG, JPG, or WebP up to 8MB.</p>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <User size={14} className="text-[#006375]" /><span>Full Name</span><span className="text-red-500">*</span>
                </label>
                <input type="text" required value={p.form.name} onChange={(e) => p.setForm({ ...p.form, name: e.target.value })} placeholder="e.g. Hassan Al-Khatib" className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Mail size={14} className="text-[#765400]" /><span>Email Address</span></span>
                  <span className="text-[10px] text-[#8A857C]">Account Identifier (Read-only)</span>
                </label>
                <input type="email" disabled value={p.form.email} className="w-full px-4 py-3 bg-[#F3EDE2]/60 rounded-xl border border-[#EFE8DA] text-sm text-[#5E6B6E] cursor-not-allowed" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#006375]" /><span>Primary Location</span>
                </label>
                <input type="text" value={p.form.location} onChange={(e) => p.setForm({ ...p.form, location: e.target.value })} placeholder="e.g. Dahab & Alexandria, Egypt" className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-[#765400]" /><span>Traveler Bio & Manifesto</span></span>
                  <span className="text-[10px] text-[#8A857C]">{p.form.bio.length}/350 chars</span>
                </label>
                <textarea rows={4} maxLength={350} value={p.form.bio} onChange={(e) => p.setForm({ ...p.form, bio: e.target.value })} placeholder="Share a short chronicle about your journey, photography, or slow travel philosophy..." className="w-full px-4 py-3 bg-[#F9F3E8] rounded-xl border border-[#EFE8DA] text-sm text-[#1D1C15] focus:border-[#006375] focus:bg-white focus:outline-none transition-all leading-relaxed resize-none" />
              </div>
            </div>

            <div className="pt-6 border-t border-[#F3EDE2] flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link to="/profile" className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#E7E2D7] text-[#3E484C] hover:bg-[#F3EDE2] text-xs font-semibold transition-all text-center">Cancel</Link>
              <button type="submit" disabled={p.saving} className="w-full sm:w-auto px-8 py-3 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer">
                {p.saving ? <><RefreshCw size={15} className="animate-spin" /><span>Saving...</span></> : <><Save size={15} /><span>Save Changes</span></>}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
