import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  X, 
  Flag, 
  Upload, 
  Check, 
  AlertCircle, 
  Info,
} from 'lucide-react';
import { REPORT_CATEGORIES } from '../services/reportsStorage';
import { tripsStorage } from '../services/tripsStorage';
import { formatReportDescription, reportService } from '../services/report.service';
import { useAuth } from '../context/AuthContext';

// Supported image MIME types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

/**
 * Compress and downscale the attachment preview for a lighter, faster upload.
 * Resizes to a maximum dimension of 1000px and outputs JPEG at 0.8 quality.
 */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (e) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Failed to decode image data.'));
      img.onload = () => {
        const maxDim = 1000;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target.result); // fallback to raw base64 if canvas context unavailable
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        resolve(compressedBase64);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ReportModal({ 
  isOpen, 
  onClose, 
  initialTripTitle = '', 
  initialTripId = null,
  initialPlace = '',
  initialTargetType = 'place',
  initialTargetId = null,
  onReportSubmitted,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [relatedPlace, setRelatedPlace] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [availableTrips, setAvailableTrips] = useState([]);

  // Load trips and initialize form state
  useEffect(() => {
    if (isOpen) {
      const all = tripsStorage.getAllTrips();
      // Reset the form when this dialog opens with its current place/trip context.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAvailableTrips(all);

      setTitle('');
      setCategory(REPORT_CATEGORIES[0]);
      if (initialTripId) {
        setSelectedTripId(initialTripId);
      } else if (all.length > 0) {
        setSelectedTripId(all[0].id);
      } else {
        setSelectedTripId('');
      }
      setRelatedPlace(initialPlace || '');
      setDescription('');
      setAttachmentUrl('');
      setAttachmentFile(null);
      setAttachmentPreview(null);
      setErrors({});
      setIsProcessingImage(false);
      setIsSubmitting(false);
    }
  }, [isOpen, initialTripId, initialPlace]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle image file upload with type validation and compression
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. File type validation
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ 
        ...prev, 
        attachment: 'Please select a valid image file (JPEG, PNG, WebP, or GIF).' 
      }));
      return;
    }

    // 2. File size validation
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({ 
        ...prev, 
        attachment: 'Selected file is too large (maximum 3MB). Please choose a smaller photo.' 
      }));
      return;
    }

    setIsProcessingImage(true);
    setErrors((prev) => ({ ...prev, attachment: null, general: null }));

    try {
      // Compress and resize the preview before upload.
      const compressedDataUrl = await compressImage(file);
      setAttachmentPreview(compressedDataUrl);
      setAttachmentUrl('');
      setAttachmentFile(file);
    } catch (err) {
      console.error('[ReportModal] Image compression error:', err);
      setErrors((prev) => ({ 
        ...prev, 
        attachment: 'Could not process the selected image. Please try another photo or enter an image URL.' 
      }));
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveAttachment = () => {
    setAttachmentPreview(null);
    setAttachmentUrl('');
    setAttachmentFile(null);
    setErrors((prev) => ({ ...prev, attachment: null, general: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setErrors({ general: 'Please sign in before submitting a report.', requireLogin: true });
      return;
    }

    // Validation
    const newErrors = {};
    if (!title.trim() || title.trim().length < 4) {
      newErrors.title = 'Title must be at least 4 characters long.';
    }
    if (!description.trim() || description.trim().length < 15) {
      newErrors.description = 'Please provide a detailed description (at least 15 characters).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const matchedTrip = availableTrips.find((t) => t.id === selectedTripId);
    const relatedTripTitle = matchedTrip ? matchedTrip.title : (initialTripTitle || 'General Experience');
    const placeName = relatedPlace.trim() || (matchedTrip ? matchedTrip.destination : 'Sinai & Western Desert');

    setIsSubmitting(true);
    setErrors({});
    try {
      const mappedCategory = reportService.categoryToApi(category);
      const reportDescription = formatReportDescription({ title, category, relatedTripTitle, description });

      let photo;
      if (attachmentFile) {
        photo = await reportService.uploadPhoto(attachmentFile);
      } else if (attachmentUrl.trim()) {
        photo = { url: attachmentUrl.trim() };
      }

      const isEntityReport = ['experience', 'memory', 'user'].includes(initialTargetType) && initialTargetId;
      const response = await reportService.create({
        targetType: isEntityReport ? initialTargetType : 'place',
        ...(isEntityReport ? { targetId: initialTargetId } : { place: { name: placeName } }),
        category: mappedCategory.category,
        reason: mappedCategory.reason,
        description: reportDescription,
        ...(photo && { photo }),
      });

      if (onReportSubmitted) {
        await onReportSubmitted({
          ...(response?.data?.report || response?.report || {}),
          title: title.trim(),
        });
      }
      setTitle('');
      setDescription('');
      setRelatedPlace('');
      setAttachmentUrl('');
      setAttachmentFile(null);
      setAttachmentPreview(null);
      setErrors({});
      onClose();
    } catch (error) {
      setErrors({ general: error.message || 'Could not submit your report. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed backdrop */}
      <div 
        className="fixed inset-0 bg-[#1D1C15]/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div 
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] shadow-2xl p-6 sm:p-8 z-10 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D7] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#936C17] mb-1">
              <Flag size={14} className="text-[#936C17]" />
              <span>Traveler Field Report & Feedback</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">
              Submit a Report
            </h2>
            <p className="text-xs text-[#626053] mt-1">
              Share inaccuracies, route conditions, pricing discrepancies, safety observations, or recommendations.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-full bg-[#F5EFE6] text-[#006375] hover:bg-[#E7E2D7] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Local storage / Simulation notice */}
        <div className="bg-[#E6F3F5] border border-[#CEE7EB] p-3.5 rounded-xl text-xs text-[#006375] flex items-start gap-2.5">
          <Info size={16} className="shrink-0 mt-0.5 text-[#006375]" />
          <p className="text-[11px] leading-relaxed">
            <strong className="font-bold">Private report tracking:</strong> Reports are sent securely to ECHO and are visible to you and the authorized report team.
          </p>
        </div>

        {/* Global Error Banner (e.g. Quota Exceeded) */}
        {errors.general && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 text-rose-600 mt-0.5" />
            <div className="leading-relaxed">
              <span>{errors.general}</span>
              {errors.requireLogin && (
                <button
                  type="button"
                  onClick={() => navigate('/login', { state: { from: location } })}
                  className="ml-2 font-bold underline"
                >
                  Sign in
                </button>
              )}
            </div>
          </div>
        )}

        {/* Submission / Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Report Title */}
          <div>
            <label htmlFor="report-title" className="font-bold text-[#1D1C15] block mb-1">
              Report Title <span className="text-rose-600">*</span>
            </label>
            <input 
              id="report-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: null }));
              }}
              placeholder="e.g., Trail marker weathered near Blue Hole Km 4"
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl outline-hidden text-[#1D1C15] transition-all ${
                errors.title ? 'border-rose-500 focus:border-rose-600' : 'border-[#E7E2D7] focus:border-[#006375]'
              }`}
            />
            {errors.title && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1">
                <AlertCircle size={12} /> {errors.title}
              </span>
            )}
          </div>

          {/* Category Dropdown */}
          <div>
            <label htmlFor="report-category" className="font-bold text-[#1D1C15] block mb-1">
              Report Category <span className="text-rose-600">*</span>
            </label>
            <select
              id="report-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15] font-medium"
            >
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Related Trip & Destination Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="related-trip" className="font-bold text-[#1D1C15] block mb-1">
                Related Trip / Itinerary (Optional)
              </label>
              <select
                id="related-trip"
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
              >
                <option value="">General (Not specific to a trip)</option>
                {availableTrips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.duration || 'Custom'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="related-place" className="font-bold text-[#1D1C15] block mb-1">
                Specific Location / Place (Optional)
              </label>
              <input 
                id="related-place"
                type="text"
                value={relatedPlace}
                onChange={(e) => setRelatedPlace(e.target.value)}
                placeholder="e.g., Ras Abu Galum Outer Coral Spit"
                className="w-full px-3.5 py-2.5 bg-white border border-[#E7E2D7] focus:border-[#006375] rounded-xl outline-hidden text-[#1D1C15]"
              />
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label htmlFor="report-desc" className="font-bold text-[#1D1C15] block mb-1">
              Detailed Description <span className="text-rose-600">*</span>
            </label>
            <textarea 
              id="report-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: null }));
              }}
              placeholder="Describe what occurred, any specific coordinates or landmarks, safety notes, or suggestions for fellow slow-travelers..."
              className={`w-full px-3.5 py-2.5 bg-white border rounded-xl outline-hidden text-[#1D1C15] resize-none transition-all ${
                errors.description ? 'border-rose-500 focus:border-rose-600' : 'border-[#E7E2D7] focus:border-[#006375]'
              }`}
            />
            {errors.description && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1">
                <AlertCircle size={12} /> {errors.description}
              </span>
            )}
          </div>

          {/* Optional Image Attachment */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-[#1D1C15] block">
                Optional Image Attachment (Photo evidence / map snapshot)
              </span>
              <span className="text-[10px] text-[#888577]">Max 3MB · JPEG, PNG, WebP</span>
            </div>

            {attachmentPreview ? (
              <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#E7E2D7]">
                <img 
                  src={attachmentPreview} 
                  alt="Attachment preview" 
                  className="w-full h-full object-cover" 
                />
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer transition-colors"
                  title="Remove image"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <label className="w-full sm:w-auto px-4 py-2.5 border border-dashed border-[#006375] bg-[#F5EFE6]/60 hover:bg-[#F5EFE6] rounded-xl text-xs font-semibold text-[#006375] cursor-pointer flex items-center justify-center gap-2 transition-colors">
                  <Upload size={14} />
                  <span>{isProcessingImage ? 'Optimizing Photo...' : 'Upload Photo'}</span>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png,image/webp,image/gif" 
                    disabled={isProcessingImage}
                    onChange={handleFileChange} 
                    className="hidden" 
                  />
                </label>

                <div className="flex-1 w-full flex items-center gap-1.5">
                  <span className="text-[11px] text-[#888577]">or URL:</span>
                  <input
                    type="url"
                    value={attachmentUrl.startsWith('data:') ? '' : attachmentUrl}
                    onChange={(e) => {
                      setAttachmentUrl(e.target.value);
                      setAttachmentFile(null);
                      setAttachmentPreview(e.target.value || null);
                      setErrors((prev) => ({ ...prev, attachment: null }));
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3 py-2 bg-white border border-[#E7E2D7] rounded-xl text-xs text-[#1D1C15] outline-none"
                  />
                </div>
              </div>
            )}
            {errors.attachment && (
              <span className="text-[11px] text-rose-600 mt-1 block flex items-center gap-1">
                <AlertCircle size={12} /> {errors.attachment}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E7E2D7]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#E7E2D7] hover:bg-[#F5EFE6] text-[#626053] font-semibold rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessingImage || isSubmitting}
              className="px-6 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check size={15} />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Report'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
