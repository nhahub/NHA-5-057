import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Compass,
  RefreshCw,
  Sparkles,
  Star,
  UploadCloud,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCreateMemory } from '../hooks/useCreateMemory';

/**
 * Page for creating and archiving a traveler memory linked to an experience or trip.
 */
export default function CreateMemory() {
  const m = useCreateMemory();

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[840px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link to="/profile" className="inline-flex items-center gap-2 text-xs font-semibold text-[#006375] hover:text-[#004f5e] mb-6 transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Profile</span>
        </Link>

        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-5 h-[1.5px] bg-[#765400]" />
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#765400] uppercase">
              VOYAGER CHRONICLES • LIVING ARCHIVES
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight">
            Share a Sacred Memory
          </h1>
          <p className="text-xs sm:text-sm text-[#446271] mt-1.5 max-w-xl leading-relaxed">
            Record personal impressions, analog photographs, and acoustic notes from your Egyptian expedition into the collective cultural ledger.
          </p>
        </div>

        {m.linkedTrip && (
          <div className="mb-6 rounded-2xl border border-[#CEE7EB] bg-[#EAF5F6] p-4 text-sm text-[#174B56]">
            This memory will be linked to <strong>{m.linkedTrip.title}</strong> and the selected experience in that trip.
          </div>
        )}

        <form onSubmit={m.handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-7">
          {m.successMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
              <Check size={18} className="text-emerald-600 shrink-0" />
              <span>{m.successMessage}</span>
            </div>
          )}

          {m.errorMessage && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
              <AlertCircle size={18} className="text-red-600 shrink-0" />
              <span>{m.errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Associated Experience / Sanctuary <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-[#446271]">
              Select the registered sanctuary or cultural residency where this memory took place.
            </p>
            {m.loadingExperiences ? (
              <div className="p-3 bg-[#F9F3E8] text-[#006375] rounded-xl text-xs flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin" /><span>Loading experiences...</span>
              </div>
            ) : m.experiences.length === 0 ? (
              <div className="p-4 bg-[#F9F3E8] border border-[#E7E2D7] rounded-xl text-xs text-[#765400]">
                <p className="font-medium">No registered sanctuaries available yet. Please check back soon.</p>
              </div>
            ) : (
              <div className="relative">
                <select value={m.selectedExperience} onChange={(e) => m.setSelectedExperience(e.target.value)} className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] font-medium transition-all appearance-none cursor-pointer" required>
                  {m.experiences.map((exp) => (
                    <option key={exp._id} value={exp._id}>{exp.name} {exp.location ? `— ${exp.location}` : ''}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#765400]"><Compass size={16} /></div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Memory Title / Chronicle Label <span className="text-red-500">*</span>
            </label>
            <input type="text" value={m.title} onChange={(e) => m.setTitle(e.target.value)} placeholder="e.g., Ras Abu Galum Twilight Embers or Old Ramleh Tramway at Blue Hour" className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] transition-all" required />
          </div>

          <div className="space-y-3 pb-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
                Visual Plate / Photographic Record <span className="text-red-500">*</span>
              </label>
              <button type="button" onClick={() => m.setUseUrlMode(!m.useUrlMode)} className="text-[11px] font-semibold text-[#006375] hover:underline cursor-pointer">
                {m.useUrlMode ? 'Switch to File Upload' : 'Use Direct Image Link'}
              </button>
            </div>

            {!m.useUrlMode ? (
              <div>
                <input ref={m.fileInputRef} type="file" accept="image/png, image/jpeg, image/webp" onChange={m.handleFileChange} className="hidden" id="memory-image-upload" />
                {m.imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#1D1C15] max-h-80 group">
                    <img src={m.imagePreview} alt="Plate Preview" className="w-full h-72 object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button type="button" onClick={() => m.fileInputRef.current?.click()} className="px-4 py-2 bg-white text-[#1D1C15] text-xs font-semibold rounded-xl shadow-md hover:bg-[#F3EDE2] transition-colors cursor-pointer">Change Photo</button>
                      <button type="button" onClick={m.handleRemoveImage} className="p-2 bg-red-600 text-white rounded-xl shadow-md hover:bg-red-700 transition-colors cursor-pointer" title="Remove photo"><X size={16} /></button>
                    </div>
                  </div>
                ) : (
                  <label htmlFor="memory-image-upload" className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#E7E2D7] hover:border-[#006375] bg-[#F9F3E8] hover:bg-[#F3EDE2]/60 rounded-2xl cursor-pointer transition-all text-center group">
                    <div className="w-12 h-12 rounded-full bg-[#E7E2D7] group-hover:bg-[#ADECFF]/40 text-[#006375] flex items-center justify-center mb-3 transition-colors"><UploadCloud size={22} /></div>
                    <span className="text-xs sm:text-sm font-semibold text-[#1D1C15]">Click to upload a photograph from your device</span>
                    <span className="text-[11px] text-[#446271] mt-1">Supports JPG, PNG, or WebP up to 8MB (Cloudinary archival storage)</span>
                  </label>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <input type="url" value={m.imageUrlInput} onChange={(e) => m.handleUrlInputChange(e.target.value)} placeholder="https://images.unsplash.com/photo-..." className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]" />
                {m.imageUrlInput && (
                  <div className="relative rounded-xl overflow-hidden border border-[#E7E2D7] h-48 bg-[#1D1C15]">
                    <img src={m.imageUrlInput} alt="URL Preview" className="w-full h-full object-cover" onError={() => m.setErrorMessage('Image URL could not be loaded. Please verify the link.')} />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Expedition Chronicle & Reflections <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-[#446271]">Capture the sensory texture: sounds, desert wind, local hospitality, and unhurried thoughts.</p>
            <textarea rows={4} value={m.description} onChange={(e) => m.setDescription(e.target.value)} placeholder="Three uninterrupted days without cellular waves..." className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed transition-all resize-y" required />
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">Voyager Rating & Alignment</label>
            <div className="flex items-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => m.setRating(star)} onMouseEnter={() => m.setHoverRating(star)} onMouseLeave={() => m.setHoverRating(0)} className="p-1 text-[#936C17] hover:scale-110 transition-transform cursor-pointer" title={`${star} Star${star > 1 ? 's' : ''}`}>
                  <Star size={24} className={`${(m.hoverRating || m.rating) >= star ? 'fill-[#936C17] text-[#936C17]' : 'text-[#BEC8CC]'} transition-colors`} />
                </button>
              ))}
              <span className="text-xs font-semibold text-[#765400] ml-2">{m.rating} / 5 Stars</span>
            </div>
          </div>

          <div className="pt-6 border-t border-[#F3EDE2] flex flex-col sm:flex-row items-center justify-end gap-3">
            <Link to="/profile" className="w-full sm:w-auto px-6 py-3 bg-[#F3EDE2] hover:bg-[#E7E2D7] text-[#1D1C15] text-xs sm:text-sm font-semibold rounded-xl text-center transition-colors">Cancel</Link>
            <button type="submit" disabled={m.submitting} className="w-full sm:w-auto px-7 py-3 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer">
              {m.submitting ? <><RefreshCw size={16} className="animate-spin" /><span>Archiving to Living Ledger...</span></> : <><Sparkles size={16} /><span>Archive Memory</span></>}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
