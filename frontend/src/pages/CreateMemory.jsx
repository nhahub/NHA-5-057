import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Check, AlertCircle, Sparkles, 
  UploadCloud, Star, X, RefreshCw, Compass
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { experiencesApi, memoriesApi } from '../services/api';
import { sanitizeUrl, sanitizeRating, safeText } from '../utils/security';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB

const CreateMemory = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);

  // Image Upload States
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [useUrlMode, setUseUrlMode] = useState(false);

  // Experiences List from MongoDB
  const [experiences, setExperiences] = useState([]);
  const [loadingExperiences, setLoadingExperiences] = useState(true);

  // Feedback & Loading States
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // ========================================================
  // 1. Fetch real active experiences from MongoDB
  // ========================================================
  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        setLoadingExperiences(true);
        const res = await experiencesApi.getExperiences({ limit: 50 });
        const exps = res?.data?.experiences || [];
        setExperiences(exps);
        if (exps.length > 0) {
          setSelectedExperience(exps[0]._id);
        }
      } catch (err) {
        console.error('Failed to load experiences:', err);
        setExperiences([]);
        setSelectedExperience('');
      } finally {
        setLoadingExperiences(false);
      }
    };

    fetchExperiences();
  }, []);

  // ========================================================
  // 1.5 Cleanup temporary object URLs to prevent memory leaks
  // ========================================================
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // ========================================================
  // 2. Handle Image File Selection (with strict type, extension, and size checks)
  // ========================================================
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size === 0) {
      setErrorMessage('The selected file is empty. Please choose a valid photograph.');
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setErrorMessage('Please select a valid image format (JPEG, PNG, or WebP).');
      return;
    }

    const extension = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setErrorMessage('Image file must have a .jpg, .jpeg, .png, or .webp extension.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage('Image file size must be less than 8MB.');
      return;
    }

    // Revoke previous blob URL to avoid memory leakage
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrlInput('');
    setErrorMessage('');
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    setImageUrlInput('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // ========================================================
  // 3. Handle Memory Submission to Backend MongoDB (Defensive)
  // ========================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage('');
    setSuccessMessage('');

    const cleanTitle = safeText(title);
    const cleanDesc = safeText(description);

    // Defensive Validations
    if (!cleanTitle) {
      setErrorMessage('Please enter a descriptive title for this memory.');
      return;
    }

    if (cleanTitle.length > 150) {
      setErrorMessage('Memory title cannot exceed 150 characters.');
      return;
    }

    if (!cleanDesc || cleanDesc.length < 10) {
      setErrorMessage('Please write at least 10 characters describing your experience.');
      return;
    }

    if (cleanDesc.length > 5000) {
      setErrorMessage('Expedition chronicle cannot exceed 5000 characters.');
      return;
    }

    if (!selectedExperience) {
      setErrorMessage('Please select an associated sanctuary or experience.');
      return;
    }

    let finalImageUrl;
    if (useUrlMode) {
      const sanitized = sanitizeUrl(imageUrlInput.trim(), '');
      if (!sanitized || (!sanitized.startsWith('http://') && !sanitized.startsWith('https://'))) {
        setErrorMessage('Please provide a valid secure image URL starting with http:// or https://');
        return;
      }
      finalImageUrl = sanitized;
    } else {
      finalImageUrl = imagePreview || '';
    }

    if (!imageFile && !finalImageUrl) {
      setErrorMessage('Please upload a visual plate (photo) or provide a secure image link.');
      return;
    }

    const safeRatingVal = sanitizeRating(rating, 5);

    try {
      setSubmitting(true);

      let response;
      if (imageFile) {
        // Multipart/form-data upload
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('title', cleanTitle);
        formData.append('description', cleanDesc);
        formData.append('experience', selectedExperience);
        formData.append('rating', safeRatingVal);

        response = await memoriesApi.createMemory(formData);
      } else {
        // JSON payload with sanitized image URL
        const payload = {
          title: cleanTitle,
          description: cleanDesc,
          experience: selectedExperience,
          images: [finalImageUrl],
          rating: safeRatingVal,
        };

        response = await memoriesApi.createMemory(payload);
      }

      setSuccessMessage('Memory archived successfully into Egypt\'s Living Chronicles!');
      
      const createdId = response?.data?.memory?._id || response?.memory?._id || response?._id;
      // Redirect after a brief moment
      setTimeout(() => {
        if (createdId) {
          navigate(`/memories/${createdId}`);
        } else {
          navigate('/memories');
        }
      }, 1200);

    } catch (err) {
      console.error('Failed to create memory:', err);
      setErrorMessage(err.message || 'Failed to archive memory. Please verify your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] flex flex-col justify-between font-sans selection:bg-[#006375] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[840px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Top Back Link */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            to="/memories"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006375] hover:text-[#004f5e] transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Memories</span>
          </Link>
          <span className="text-gray-300">•</span>
          <Link
            to="/profile"
            className="text-xs font-medium text-[#446271] hover:text-[#006375] transition-colors"
          >
            My Profile
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="w-5 h-[1.5px] bg-[#765400]"></span>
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

        {/* Form Container */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-10 border border-[#EFE8DA] shadow-xs space-y-7"
        >
          {/* Feedback Messages */}
          {successMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
              <Check size={18} className="text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm font-medium">
              <AlertCircle size={18} className="text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Field 1: Linked Experience Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Associated Experience / Sanctuary <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-[#446271]">
              Select the registered sanctuary or cultural residency where this memory took place.
            </p>

            {loadingExperiences ? (
              <div className="p-3 bg-[#F9F3E8] text-[#006375] rounded-xl text-xs flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin" />
                <span>Loading experiences...</span>
              </div>
            ) : experiences.length === 0 ? (
              <div className="p-4 bg-[#F9F3E8] border border-[#E7E2D7] rounded-xl text-xs text-[#765400]">
                <p className="font-medium">No registered sanctuaries available yet. Please check back soon.</p>
              </div>
            ) : (
              <div className="relative">
                <select
                  value={selectedExperience}
                  onChange={(e) => setSelectedExperience(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] font-medium transition-all appearance-none cursor-pointer"
                  required
                >
                  {experiences.map((exp) => (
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

          {/* Field 2: Memory Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Memory Title / Chronicle Label <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              maxLength={150}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Ras Abu Galum Twilight Embers or Old Ramleh Tramway at Blue Hour"
              className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] transition-all"
              required
            />
          </div>

          {/* Field 3: Visual Plates (Image Upload & Preview) */}
          <div className="space-y-3 pb-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
                Visual Plate / Photographic Record <span className="text-red-500">*</span>
              </label>

              {/* Toggle upload mode */}
              <button
                type="button"
                onClick={() => setUseUrlMode(!useUrlMode)}
                className="text-[11px] font-semibold text-[#006375] hover:underline cursor-pointer"
              >
                {useUrlMode ? 'Switch to File Upload' : 'Use Direct Image Link'}
              </button>
            </div>

            {/* Mode 1: File Upload */}
            {!useUrlMode ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                  id="memory-image-upload"
                />

                {imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden border border-[#E7E2D7] bg-[#1D1C15] max-h-80 group">
                    <img
                      src={imagePreview}
                      alt="Plate Preview"
                      className="w-full h-72 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-white text-[#1D1C15] text-xs font-semibold rounded-xl shadow-md hover:bg-[#F3EDE2] transition-colors cursor-pointer"
                      >
                        Change Photo
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="p-2 bg-red-600 text-white rounded-xl shadow-md hover:bg-red-700 transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="memory-image-upload"
                    className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#E7E2D7] hover:border-[#006375] bg-[#F9F3E8] hover:bg-[#F3EDE2]/60 rounded-2xl cursor-pointer transition-all text-center group"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#E7E2D7] group-hover:bg-[#ADECFF]/40 text-[#006375] flex items-center justify-center mb-3 transition-colors">
                      <UploadCloud size={22} />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-[#1D1C15]">
                      Click to upload a photograph from your device
                    </span>
                    <span className="text-[11px] text-[#446271] mt-1">
                      Supports JPG, PNG, or WebP up to 8MB (Cloudinary archival storage)
                    </span>
                  </label>
                )}
              </div>
            ) : (
              /* Mode 2: Direct Image URL */
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    maxLength={2000}
                    onChange={(e) => {
                      setImageUrlInput(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15]"
                  />
                </div>
                {imageUrlInput && (
                  <div className="relative rounded-xl overflow-hidden border border-[#E7E2D7] h-48 bg-[#1D1C15]">
                    <img
                      src={imageUrlInput}
                      alt="URL Preview"
                      className="w-full h-full object-cover"
                      onError={() => setErrorMessage('Image URL could not be loaded. Please verify the link.')}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Field 4: Description / Chronicle */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Expedition Chronicle & Reflections <span className="text-red-500">*</span>
            </label>
            <p className="text-[11px] text-[#446271]">
              Capture the sensory texture: sounds, desert wind, local hospitality, and unhurried thoughts.
            </p>
            <textarea
              rows={4}
              value={description}
              maxLength={5000}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Three uninterrupted days without cellular waves. Cooking lentil stew on acacia logs under the constellation of Orion while the Gulf of Aqaba laps the reef edge..."
              className="w-full px-4 py-3 bg-[#F9F3E8] border border-[#E7E2D7] focus:border-[#006375] focus:bg-white focus:outline-none rounded-xl text-xs sm:text-sm text-[#1D1C15] leading-relaxed transition-all resize-y"
              required
            />
          </div>

          {/* Field 5: Sanctuary Impression Rating */}
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1D1C15]">
              Voyager Rating & Alignment
            </label>
            <div className="flex items-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-[#936C17] hover:scale-110 transition-transform cursor-pointer"
                  title={`${star} Star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    size={24}
                    className={`${
                      (hoverRating || rating) >= star
                        ? 'fill-[#936C17] text-[#936C17]'
                        : 'text-[#BEC8CC]'
                    } transition-colors`}
                  />
                </button>
              ))}
              <span className="text-xs font-semibold text-[#765400] ml-2">
                {rating} / 5 Stars
              </span>
            </div>
          </div>

          {/* Submit & Cancel Actions */}
          <div className="pt-6 border-t border-[#F3EDE2] flex flex-col sm:flex-row items-center justify-end gap-3">
            <Link
              to="/memories"
              className="w-full sm:w-auto px-6 py-3 bg-[#F3EDE2] hover:bg-[#E7E2D7] text-[#1D1C15] text-xs sm:text-sm font-semibold rounded-xl text-center transition-colors"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3 bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Archiving to Living Ledger...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Archive Memory</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default CreateMemory;
