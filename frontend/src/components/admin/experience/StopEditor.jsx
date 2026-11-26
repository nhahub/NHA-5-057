import { useState, useRef } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Trash2,
  RotateCcw,
  Plus,
  MapPin,
  LoaderCircle,
  Upload,
  Link as LinkIcon,
  X,
} from 'lucide-react';
import ServiceEditor from './ServiceEditor';
import AdminModal, { AdminButton } from '../AdminModal';
import AdminMapPicker from '../AdminMapPicker';
import {
  MAX_STOP_IMAGES,
  MAX_SERVICES_PER_STOP,
  createEmptyService,
} from './experienceFormUtils';
import { EGYPT_GOVERNORATES, getGovernorate } from '../../../data/egyptLocations';
import { uploadApi } from '../../../services/api';

export default function StopEditor({
  stop,
  index,
  totalStops,
  onChange,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  experienceGovernorate = '',
  experienceCity = '',
  disabled = false,
}) {
  const [isExpanded, setIsExpanded] = useState(stop.isExpanded ?? false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [manualUrlInput, setManualUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef(null);

  const isHidden = stop.isActive === false;
  const services = Array.isArray(stop.services) ? stop.services : [];
  const images = Array.isArray(stop.images) ? stop.images : [];
  const hasCoords = Boolean(
    stop.coordinates &&
      typeof stop.coordinates.lat === 'number' &&
      typeof stop.coordinates.lng === 'number'
  );
  const selectedGovernorate = stop.governorate || experienceGovernorate;
  const selectedCity = stop.governorate
    ? (stop.city || '')
    : (stop.city ?? experienceCity);

  const handleField = (field, value) => {
    if (disabled) return;
    onChange({
      ...stop,
      [field]: value,
    });
  };

  // Coordinates management
  const handleCoordsChange = (coords) => {
    if (disabled) return;
    onChange({
      ...stop,
      coordinates: coords,
      mapUrl: '',
      governorate: stop.governorate || experienceGovernorate,
      city: stop.governorate ? (stop.city || '') : (stop.city ?? experienceCity),
    });
  };

  const handleGovernorateChange = (event) => {
    if (disabled) return;
    onChange({ ...stop, governorate: event.target.value, city: '', coordinates: null, mapUrl: '' });
  };

  const handleCityChange = (event) => {
    if (disabled) return;
    onChange({ ...stop, governorate: selectedGovernorate, city: event.target.value, coordinates: null, mapUrl: '' });
  };

  // Image upload
  const handleUploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size cannot exceed 5 MB.');
      return;
    }
    if (images.length >= MAX_STOP_IMAGES) {
      setUploadError(`Maximum ${MAX_STOP_IMAGES} images allowed per stop.`);
      return;
    }

    setUploadingImage(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', 'echo-egypt/experiences');
      const response = await uploadApi.uploadSingle(formData);
      const url = response.data?.url || response.data?.secureUrl;
      const publicId = response.data?.publicId || response.data?.public_id;

      if (url) {
        handleField('images', [...images, { url, caption: '', publicId }]);
      }
    } catch (err) {
      setUploadError(err.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = manualUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setUploadError('Please provide a valid HTTP or HTTPS image URL.');
      return;
    }
    if (images.length >= MAX_STOP_IMAGES) {
      setUploadError(`Maximum ${MAX_STOP_IMAGES} images allowed per stop.`);
      return;
    }

    setUploadError('');
    handleField('images', [...images, { url: trimmed, caption: '' }]);
    setManualUrlInput('');
    setShowUrlInput(false);
  };

  const handleUpdateImageCaption = (imgIndex, caption) => {
    if (disabled) return;
    const newImages = [...images];
    newImages[imgIndex] = { ...newImages[imgIndex], caption };
    handleField('images', newImages);
  };

  const handleRemoveImage = (imgIndex) => {
    if (disabled) return;
    const newImages = images.filter((_, i) => i !== imgIndex);
    handleField('images', newImages);
  };

  // Services management
  const handleAddService = () => {
    if (disabled || services.length >= MAX_SERVICES_PER_STOP) return;
    const newServices = [...services, createEmptyService(services.length)];
    handleField('services', newServices);
  };

  const handleUpdateService = (srvIndex, updatedSrv) => {
    if (disabled) return;
    const newServices = [...services];
    newServices[srvIndex] = updatedSrv;
    handleField('services', newServices);
  };

  const handleToggleServiceActive = (srvIndex) => {
    if (disabled) return;
    const srv = services[srvIndex];
    const newServices = [...services];
    newServices[srvIndex] = {
      ...srv,
      isActive: srv.isActive === false ? true : false,
    };
    handleField('services', newServices);
  };

  const handleMoveService = (srvIndex, direction) => {
    if (disabled) return;
    const targetIndex = srvIndex + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    const newServices = [...services];
    const [moved] = newServices.splice(srvIndex, 1);
    newServices.splice(targetIndex, 0, moved);
    // update order properties
    newServices.forEach((s, idx) => {
      s.order = idx;
    });
    handleField('services', newServices);
  };

  return (
    <div
      className={`rounded-3xl border transition-all ${
        isHidden
          ? 'bg-zinc-50 border-zinc-200 opacity-70 dark:bg-black/20 dark:border-white/10'
          : 'bg-white border-line shadow-sm dark:bg-[#0f3a48] dark:border-white/10'
      }`}
    >
      {/* Stop Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-line dark:border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-xl hover:bg-surface text-ink dark:text-warm-cream cursor-pointer"
            aria-label={isExpanded ? 'Collapse stop' : 'Expand stop'}
            aria-expanded={isExpanded}
          >
            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
          <span className="font-bold text-xs uppercase tracking-wider text-gold-ink dark:text-egyptian-gold">
            Stop #{index + 1}
          </span>
          <h3 className="font-bold text-base text-ink truncate dark:text-warm-cream">
            {stop.name || 'Untitled stop'}
          </h3>

          {hasCoords ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
              <MapPin className="size-3" />
              Pinned
            </span>
          ) : (
            <span className="rounded-full bg-zinc-100 text-muted px-2 py-0.5 text-[10px] font-medium border border-line">
              No coordinates
            </span>
          )}

          <span className="rounded-full bg-surface text-muted px-2 py-0.5 text-[10px] font-semibold border border-line">
            {services.length} {services.length === 1 ? 'service' : 'services'}
          </span>

          {isHidden && (
            <span className="rounded-full bg-zinc-200 text-zinc-700 px-2.5 py-0.5 text-[10px] font-bold">
              Hidden / Inactive
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled || index === 0}
            onClick={onMoveUp}
            title="Move stop earlier in itinerary"
            className="p-1.5 rounded-xl border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10"
          >
            <ArrowUp className="size-4" />
          </button>
          <button
            type="button"
            disabled={disabled || index === totalStops - 1}
            onClick={onMoveDown}
            title="Move stop later in itinerary"
            className="p-1.5 rounded-xl border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10"
          >
            <ArrowDown className="size-4" />
          </button>

          {isHidden ? (
            <button
              type="button"
              disabled={disabled}
              onClick={onToggleActive}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" />
              Restore stop
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={onToggleActive}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted hover:text-danger hover:border-danger-bg cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10"
            >
              <Trash2 className="size-3.5" />
              Hide stop
            </button>
          )}
        </div>
      </div>

      {/* Stop Card Body */}
      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-5 text-xs">
          {/* Main Stop Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-ink dark:text-warm-cream">
                Stop Name <span className="text-red-500">*</span>
                <input
                  type="text"
                  required
                  disabled={disabled}
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. Karnak Temple Sacred Lake"
                  value={stop.name || ''}
                  onChange={(e) => handleField('name', e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-cream px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="font-bold text-ink dark:text-warm-cream">Short Name / Badge</label>
                <span className="text-[10px] text-muted">{(stop.shortName || '').length}/25</span>
              </div>
              <input
                type="text"
                disabled={disabled}
                maxLength={25}
                placeholder="e.g. Karnak Lake"
                value={stop.shortName || ''}
                onChange={(e) => handleField('shortName', e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-line bg-cream px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
              />
            </div>
          </div>

          <label className="block font-bold text-ink dark:text-warm-cream">
            Stop Description
            <textarea
              rows={3}
              disabled={disabled}
              maxLength={2000}
              placeholder="Describe what visitors experience here, historical background, sights, and atmosphere…"
              value={stop.description || ''}
              onChange={(e) => handleField('description', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-cream p-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
            />
          </label>

          {/* Location & Custom Requests Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col justify-between p-3.5 rounded-2xl border border-line bg-surface dark:bg-black/20 dark:border-white/10">
              <div>
                <span className="font-bold text-ink dark:text-warm-cream block">Stop Location on Map</span>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="text-[11px] font-semibold text-muted">
                    Governorate
                    <select
                      disabled={disabled}
                      value={selectedGovernorate}
                      onChange={handleGovernorateChange}
                      className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
                    >
                      <option value="">Choose governorate</option>
                      {EGYPT_GOVERNORATES.map(({ name }) => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </label>
                  <label className="text-[11px] font-semibold text-muted">
                    City / district (optional)
                    <select
                      disabled={disabled || !selectedGovernorate}
                      value={selectedCity}
                      onChange={handleCityChange}
                      className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body disabled:opacity-50 dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
                    >
                      <option value="">Any location in governorate</option>
                      {selectedCity && !getGovernorate(selectedGovernorate)?.cities.includes(selectedCity) && (
                        <option value={selectedCity}>{selectedCity} (existing record; governorate boundary)</option>
                      )}
                      {getGovernorate(selectedGovernorate)?.cities.map((locality) => (
                        <option key={locality} value={locality}>{locality}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  {hasCoords
                    ? `Pinned at: ${stop.coordinates.lat.toFixed(4)}, ${stop.coordinates.lng.toFixed(4)}`
                    : selectedCity
                      ? `The map will only accept a point inside ${selectedCity}.`
                      : selectedGovernorate
                        ? `The map will only accept a point inside ${selectedGovernorate}.`
                        : 'Choose a governorate to limit the map to this stop’s area.'}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <AdminButton
                  variant={hasCoords ? 'secondary' : 'primary'}
                  disabled={disabled}
                  onClick={() => setMapModalOpen(true)}
                  className="h-8 text-xs"
                >
                  <MapPin className="size-3.5" />
                  {hasCoords ? 'Adjust coordinates' : 'Pick coordinates on map'}
                </AdminButton>
                {hasCoords && !disabled && (
                  <button
                    type="button"
                    onClick={() => handleCoordsChange(null)}
                    className="text-[11px] text-danger hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <label className="mt-3 block text-[11px] font-semibold text-muted">
                Google Maps link (optional)
                <input
                  type="url"
                  value={stop.mapUrl || ''}
                  onChange={(event) => handleField('mapUrl', event.target.value)}
                  placeholder="https://maps.google.com/..."
                  disabled={disabled}
                  className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body disabled:opacity-50 dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
                />
              </label>
            </div>

            <div className="flex flex-col justify-between p-3.5 rounded-2xl border border-line bg-surface dark:bg-black/20 dark:border-white/10">
              <div>
                <span className="font-bold text-ink dark:text-warm-cream block">Traveler Customization</span>
                <p className="mt-1 text-[11px] text-muted">
                  Allow travelers to request bespoke additions or custom requirements for this stop.
                </p>
              </div>
              <label className="mt-3 flex items-center gap-2 cursor-pointer font-semibold text-ink dark:text-warm-cream">
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={stop.allowCustomRequest !== false}
                  onChange={(e) => handleField('allowCustomRequest', e.target.checked)}
                  className="size-4 rounded text-nile-blue"
                />
                <span>Enable custom requests for this stop</span>
              </label>
            </div>
          </div>

          {/* Stop Images Section */}
          <div className="space-y-3 pt-2 border-t border-line/60 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-sm text-ink dark:text-warm-cream">Stop Gallery Photos</span>
                <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted border border-line">
                  {images.length} / {MAX_STOP_IMAGES}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={disabled || uploadingImage || images.length >= MAX_STOP_IMAGES}
                  onChange={handleUploadImage}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={disabled || uploadingImage || images.length >= MAX_STOP_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-line bg-white hover:bg-surface text-ink text-xs font-semibold cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10 dark:text-warm-cream"
                >
                  {uploadingImage ? (
                    <>
                      <LoaderCircle className="size-3.5 animate-spin" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <Upload className="size-3.5" />
                      Upload photo
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={disabled || images.length >= MAX_STOP_IMAGES}
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-line bg-white hover:bg-surface text-muted text-xs cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10"
                >
                  <LinkIcon className="size-3.5" />
                  Add via URL
                </button>
              </div>
            </div>

            {uploadError && <p className="text-[11px] text-danger font-medium">{uploadError}</p>}

            {showUrlInput && (
              <div className="flex items-center gap-2 p-2 rounded-xl bg-surface border border-line">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/…"
                  value={manualUrlInput}
                  onChange={(e) => setManualUrlInput(e.target.value)}
                  className="h-8 flex-1 rounded-lg border border-line bg-white px-2.5 text-xs text-body"
                />
                <AdminButton variant="primary" onClick={handleAddImageUrl} className="h-8 text-xs">
                  Add image
                </AdminButton>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(false)}
                  className="p-1 text-muted hover:text-ink cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}

            {images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {images.map((img, imgIdx) => (
                  <div
                    key={img.url || imgIdx}
                    className="p-2.5 rounded-xl border border-line bg-surface/50 dark:bg-black/20 space-y-2"
                  >
                    <div className="relative h-28 w-full rounded-lg overflow-hidden bg-black/5">
                      <img
                        src={img.url}
                        alt={img.caption || `Stop image #${imgIdx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleRemoveImage(imgIdx)}
                        title="Delete image"
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-danger text-white shadow-xs hover:bg-red-700 cursor-pointer"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={200}
                      disabled={disabled}
                      placeholder="Caption (max 200 chars)"
                      value={img.caption || ''}
                      onChange={(e) => handleUpdateImageCaption(imgIdx, e.target.value)}
                      className="h-7 w-full rounded-lg border border-line bg-white px-2 text-[11px] text-body dark:border-white/10 dark:bg-black/40 dark:text-warm-cream"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stop Services Section */}
          <div className="space-y-3 pt-3 border-t border-line/60 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-sm text-ink dark:text-warm-cream">
                  Services, Inclusions & Extras
                </span>
                <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted border border-line">
                  {services.length} / {MAX_SERVICES_PER_STOP}
                </span>
              </div>
              <button
                type="button"
                disabled={disabled || services.length >= MAX_SERVICES_PER_STOP}
                onClick={handleAddService}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-nile-blue bg-nile-blue hover:bg-sidebar-active text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="size-3.5" />
                Add service
              </button>
            </div>

            {services.length === 0 ? (
              <p className="text-xs text-muted italic p-3 rounded-xl border border-dashed border-line bg-surface/40 text-center">
                No services defined for this stop yet. Click &ldquo;Add service&rdquo; to configure guides, transfers, tastings or equipment.
              </p>
            ) : (
              <div className="space-y-3">
                {services.map((srv, srvIdx) => (
                  <ServiceEditor
                    key={srv.clientId || srv._id || `srv-${srvIdx}`}
                    service={srv}
                    index={srvIdx}
                    totalServices={services.length}
                    onChange={(updated) => handleUpdateService(srvIdx, updated)}
                    onToggleActive={() => handleToggleServiceActive(srvIdx)}
                    onMoveUp={() => handleMoveService(srvIdx, -1)}
                    onMoveDown={() => handleMoveService(srvIdx, 1)}
                    disabled={disabled}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Map Picker Modal for Stop Coordinates */}
      {mapModalOpen && (
        <AdminModal
          ariaLabel={`Pick coordinates for ${stop.name || 'Stop'}`}
          onClose={() => setMapModalOpen(false)}
        >
          <div className="space-y-4 rounded-3xl bg-white p-5 shadow-xl md:p-6 dark:bg-[#0f3a48]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">
                  Itinerary Coordinates
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink dark:text-warm-cream">
                  {stop.name ? `Location for "${stop.name}"` : 'Select stop location on map'}
                </h3>
              </div>
              <AdminButton onClick={() => setMapModalOpen(false)}>Close</AdminButton>
            </div>

            <AdminMapPicker
              value={stop.coordinates}
              onChange={handleCoordsChange}
              label="Stop pin location"
              governorate={selectedGovernorate}
              city={selectedCity}
              height="h-80"
            />

            <div className="flex justify-end pt-2 border-t border-line dark:border-white/10">
              <AdminButton variant="primary" onClick={() => setMapModalOpen(false)}>
                Confirm location
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
