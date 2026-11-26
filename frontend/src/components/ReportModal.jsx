import { AlertCircle, Check, Flag, Info, Upload, X } from 'lucide-react';
import { REPORT_CATEGORIES } from '../services/reportsStorage';
import { useReportModal } from '../hooks/useReportModal';

/**
 * Modal dialog for submitting a traveler field report or flagging content.
 */
export default function ReportModal(props) {
  const { isOpen, onClose } = props;
  const r = useReportModal(props);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity" onClick={onClose} aria-hidden="true" />

      <div role="dialog" aria-modal="true" className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D7] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#936C17] mb-1">
              <Flag size={14} className="text-[#936C17]" /><span>Traveler Field Report & Feedback</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">Submit a Report</h2>
            <p className="text-xs text-[#626053] mt-1">
              Share inaccuracies, route conditions, pricing discrepancies, safety observations, or recommendations.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="bg-[#E6F3F5] border border-[#CEE7EB] p-3.5 rounded-xl text-xs text-[#006375] flex items-start gap-2.5">
          <Info size={16} className="shrink-0 mt-0.5 text-[#006375]" />
          <p className="text-[11px] leading-relaxed">
            <strong className="font-bold">Private report tracking:</strong> Reports are sent securely to ECHO and are visible to you and the authorized report team.
          </p>
        </div>

        {r.errors.general && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 text-rose-600 mt-0.5" />
            <div className="leading-relaxed">
              <span>{r.errors.general}</span>
              {r.errors.requireLogin && (
                <button type="button" onClick={() => r.navigate('/login', { state: { from: r.location } })} className="ml-2 font-bold underline">
                  Sign in
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={r.handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="report-title" className="font-bold text-[#1D1C15] block mb-1">
              Report Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="report-title" type="text" required value={r.title}
              onChange={(e) => { r.setTitle(e.target.value); if (r.errors.title) r.setErrors((p) => ({ ...p, title: null })); }}
              placeholder="e.g., Trail marker weathered near Blue Hole Km 4"
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl outline-hidden text-[#1D1C15] transition-all ${r.errors.title ? 'border-rose-500 focus:border-rose-600' : 'border-[#E7E2D7] focus:border-[#006375]'}`}
            />
            {r.errors.title && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1"><AlertCircle size={12} /> {r.errors.title}</span>
            )}
          </div>

          <div>
            <label htmlFor="report-category" className="font-bold text-[#1D1C15] block mb-1">
              Report Category <span className="text-rose-600">*</span>
            </label>
            <select id="report-category" value={r.category} onChange={(e) => r.setCategory(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15] font-medium">
              {REPORT_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="related-trip" className="font-bold text-[#1D1C15] block mb-1">Related Trip / Itinerary (Optional)</label>
              <select id="related-trip" value={r.selectedTripId} onChange={(e) => r.setSelectedTripId(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]">
                <option value="">General (Not specific to a trip)</option>
                {r.availableTrips.map((t) => <option key={t.id} value={t.id}>{t.title} ({t.duration || 'Custom'})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="related-place" className="font-bold text-[#1D1C15] block mb-1">Specific Location / Place (Optional)</label>
              <input id="related-place" type="text" value={r.relatedPlace} onChange={(e) => r.setRelatedPlace(e.target.value)} placeholder="e.g., Ras Abu Galum Outer Coral Spit" className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]" />
            </div>
          </div>

          <div>
            <label htmlFor="report-desc" className="font-bold text-[#1D1C15] block mb-1">
              Detailed Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="report-desc" rows={4} required value={r.description}
              onChange={(e) => { r.setDescription(e.target.value); if (r.errors.description) r.setErrors((p) => ({ ...p, description: null })); }}
              placeholder="Describe what occurred, any specific coordinates or landmarks, safety notes, or suggestions for fellow slow-travelers..."
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl outline-hidden text-[#1D1C15] resize-none transition-all ${r.errors.description ? 'border-rose-500 focus:border-rose-600' : 'border-[#E7E2D7] focus:border-[#006375]'}`}
            />
            {r.errors.description && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1"><AlertCircle size={12} /> {r.errors.description}</span>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#1D1C15] block">Optional Image Attachment (Photo evidence / map snapshot)</span>
              <span className="text-[10px] text-[#888577]">Max 3MB · JPEG, PNG, WebP</span>
            </div>

            {r.attachmentPreview ? (
              <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#E7E2D7]">
                <img src={r.attachmentPreview} alt="Attachment preview" className="w-full h-full object-cover" />
                <button type="button" onClick={r.handleRemoveAttachment} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer transition-colors" title="Remove image">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <label className="w-full sm:w-auto px-4 py-2.5 border border-dashed border-[#006375] bg-[#F5EFE6]/60 hover:bg-[#F5EFE6] rounded-xl text-xs font-semibold text-[#006375] cursor-pointer flex items-center justify-center gap-2 transition-colors">
                  <Upload size={14} />
                  <span>{r.isProcessingImage ? 'Optimizing Photo...' : 'Upload Photo'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={r.isProcessingImage} onChange={r.handleFileChange} className="hidden" />
                </label>
                <div className="flex-1 w-full flex items-center gap-1.5">
                  <span className="text-[11px] text-[#888577]">or URL:</span>
                  <input type="url" value={r.attachmentUrl.startsWith('data:') ? '' : r.attachmentUrl} onChange={(e) => r.handleUrlChange(e.target.value)} placeholder="https://images.unsplash.com/..." className="flex-1 px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] outline-none" />
                </div>
              </div>
            )}
            {r.errors.attachment && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1"><AlertCircle size={12} /> {r.errors.attachment}</span>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E7E2D7]">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-[#E7E2D7] hover:bg-[#F5EFE6] text-[#626053] font-semibold rounded-xl cursor-pointer transition-colors">Cancel</button>
            <button type="submit" disabled={r.isProcessingImage || r.isSubmitting} className="px-6 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
              <Check size={15} /><span>{r.isSubmitting ? 'Submitting...' : 'Submit Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
