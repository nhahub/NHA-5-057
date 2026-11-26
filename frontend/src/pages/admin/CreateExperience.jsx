import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Save, AlertTriangle, RefreshCw, AlertCircle, MapPin, Plus, Trash2 } from 'lucide-react';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminMapPicker from '../../components/admin/AdminMapPicker';
import StopsManager from '../../components/admin/experience/StopsManager';
import { cleanStopsForPayload, validateExperienceStops, isWithinEgypt } from '../../components/admin/experience/experienceFormUtils';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';

const emptyExperience = {
  name: '',
  description: '',
  location: '',
  price: '',
  duration: '',
  category: '',
  moods: [],
  images: [],
  places: [],
  mapLabel: '',
  coordinates: null,
  stops: [],
};

export default function CreateExperience() {
  return <ExperienceForm mode="create" initialData={emptyExperience} />;
}

export function ExperienceForm({
  mode = 'create',
  initialData = emptyExperience,
  experienceId,
  onReload,
}) {
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [form, setForm] = useState(() => ({
    ...emptyExperience,
    ...initialData,
    moods: initialData.moods || [],
    images: initialData.images || [],
    places: Array.isArray(initialData.places) ? initialData.places : [],
    mapLabel: initialData.mapLabel || '',
    coordinates: initialData.coordinates || null,
    stops: Array.isArray(initialData.stops) ? initialData.stops : [],
  }));

  // Dirty trackers for optional Phase A1/A2 extensions
  const [mapLabelDirty, setMapLabelDirty] = useState(false);
  const [coordinatesDirty, setCoordinatesDirty] = useState(false);
  const [stopsDirty, setStopsDirty] = useState(false);
  const [placesDirty, setPlacesDirty] = useState(false);
  const [baseFormDirty, setBaseFormDirty] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [staleConflict, setStaleConflict] = useState(false);
  const [saving, setSaving] = useState(false);

  const isDirty = baseFormDirty || mapLabelDirty || coordinatesDirty || stopsDirty || placesDirty || Boolean(imageFile);

  // Unsaved changes browser warning
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const close = useCallback(() => {
    if (isDirty && !window.confirm('You have unsaved changes. Are you sure you want to exit?')) {
      return;
    }
    navigate('/admin/experiences');
  }, [navigate, isDirty]);

  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: optionResponse, loading: optionsLoading, error: optionsError } = useAdminResource(requestOptions);
  const categories = optionResponse?.data?.categories || [];
  const moods = optionResponse?.data?.moods || [];

  const update = (field) => (event) => {
    setBaseFormDirty(true);
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleMapLabelChange = (event) => {
    setMapLabelDirty(true);
    setForm((current) => ({ ...current, mapLabel: event.target.value }));
  };

  const handleCoordinatesChange = (coords) => {
    setCoordinatesDirty(true);
    setForm((current) => ({ ...current, coordinates: coords }));
  };

  const handleStopsChange = (newStops) => {
    setStopsDirty(true);
    setForm((current) => ({ ...current, stops: newStops }));
  };

  const addPlace = () => {
    setPlacesDirty(true);
    setForm((current) => ({
      ...current,
      places: [...current.places, { name: '', photo: '', details: '', address: '', mapUrl: '' }],
    }));
  };

  const updatePlace = (index, field, value) => {
    setPlacesDirty(true);
    setForm((current) => ({
      ...current,
      places: current.places.map((place, placeIndex) =>
        placeIndex === index ? { ...place, [field]: value } : place
      ),
    }));
  };

  const removePlace = (index) => {
    setPlacesDirty(true);
    setForm((current) => ({
      ...current,
      places: current.places.filter((_, placeIndex) => placeIndex !== index),
    }));
  };

  const toggleMood = (mood) => {
    setBaseFormDirty(true);
    setForm((current) => ({
      ...current,
      moods: current.moods.includes(mood)
        ? current.moods.filter((item) => item !== mood)
        : [...current.moods, mood],
    }));
  };

  const chooseImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a JPG, PNG, or WebP image up to 5 MB.');
      event.target.value = '';
      return;
    }
    setImageFile(file);
    setError('');
  };

  // Compute live fallback for map label (first 2 words of name)
  const mapLabelFallback = useMemo(() => {
    if (typeof form.name === 'string' && form.name.trim().length > 0) {
      return form.name.trim().split(/\s+/).slice(0, 2).join(' ');
    }
    return '—';
  }, [form.name]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setValidationErrors([]);
    setStaleConflict(false);

    const clientErrors = [];

    if (!form.name.trim()) clientErrors.push('Experience name is required.');
    if (!form.location.trim()) clientErrors.push('Location is required.');
    if (!form.category) clientErrors.push('Category is required.');
    if (!form.moods.length) clientErrors.push('Choose at least one mood for this experience.');
    if (!moods.length) clientErrors.push('Mood options are unavailable. Refresh the page and try again.');

    if (form.coordinates) {
      if (!isWithinEgypt(form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push('Experience coordinates fall outside Egypt bounds [22.0°-31.7° N, 24.7°-36.9° E].');
      }
    }

    // Validate stops if touched or existing
    if (stopsDirty || (form.stops && form.stops.length > 0)) {
      const stopsValidation = validateExperienceStops(form.stops);
      if (!stopsValidation.isValid) {
        clientErrors.push(...stopsValidation.errors);
      }
    }

    if (!imageFile && (!form.images?.length || !form.images[0])) {
      clientErrors.push('Upload an image or provide an image URL.');
    }

    if (clientErrors.length > 0) {
      setValidationErrors(clientErrors);
      setError('Please resolve the highlighted validation errors before saving.');
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      category: form.category,
      moods: form.moods,
      images: imageFile ? undefined : form.images,
    };

    // Phase A1/A2 extensions: only include in payload if dirty or in create mode with non-empty values
    if (mapLabelDirty) {
      payload.mapLabel = form.mapLabel.trim();
    } else if (mode === 'create' && form.mapLabel.trim()) {
      payload.mapLabel = form.mapLabel.trim();
    }

    if (coordinatesDirty) {
      payload.coordinates = form.coordinates
        ? {
            lat: Number(form.coordinates.lat),
            lng: Number(form.coordinates.lng),
          }
        : null;
    } else if (mode === 'create' && form.coordinates) {
      payload.coordinates = {
        lat: Number(form.coordinates.lat),
        lng: Number(form.coordinates.lng),
      };
    }

    if (stopsDirty) {
      payload.stops = cleanStopsForPayload(form.stops);
    } else if (mode === 'create' && form.stops && form.stops.length > 0) {
      payload.stops = cleanStopsForPayload(form.stops);
    }

    if (placesDirty || mode === 'create') {
      payload.places = form.places
        .filter((place) => place && typeof place.name === 'string' && place.name.trim())
        .map((place) => ({
          name: place.name.trim(),
          photo: typeof place.photo === 'string' ? place.photo.trim() : '',
          details: typeof place.details === 'string' ? place.details.trim() : '',
          address: typeof place.address === 'string' ? place.address.trim() : '',
          mapUrl: typeof place.mapUrl === 'string' ? place.mapUrl.trim() : '',
        }));
    }

    if (mode === 'edit' && initialData.updatedAt) {
      payload.expectedUpdatedAt = initialData.updatedAt;
    }

    try {
      let body;
      if (imageFile) {
        body = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== undefined && key !== 'images') {
            if (typeof value === 'object' && value !== null) {
              body.append(key, JSON.stringify(value));
            } else {
              body.append(key, String(value));
            }
          }
        });
        body.append('images', imageFile);
      } else {
        body = payload;
      }

      if (mode === 'edit') {
        await adminService.experiences.update(experienceId, body);
      } else {
        await adminService.experiences.create(body);
      }

      setBaseFormDirty(false);
      setMapLabelDirty(false);
      setCoordinatesDirty(false);
      setStopsDirty(false);
      setPlacesDirty(false);

      navigate('/admin/experiences', { replace: true });
    } catch (requestError) {
      const msg = requestError.message || 'The experience could not be saved.';
      if (
        msg.includes('modified by another user') ||
        requestError.code === 'STALE_EXPERIENCE' ||
        requestError.response?.status === 409
      ) {
        setStaleConflict(true);
        setError('This record was modified by another user or session while you were editing.');
      } else {
        setError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const preview = imageFile ? '' : form.images?.[0];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="CATALOG / EXPERIENCES"
        title={mode === 'edit' ? 'Edit experience' : 'Create an experience'}
        description="Changes are saved to the ECHO database."
        action={<AdminButton onClick={close}>Back to experiences</AdminButton>}
      />

      {optionsLoading && <AdminLoading label="Loading experience options…" />}
      {optionsError && <AdminError message={optionsError} />}

      {staleConflict && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Concurrent Edit Detected (409 Conflict)</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Another administrator modified this experience since you opened it. To protect data integrity, your changes were not applied.
              </p>
            </div>
          </div>
          {onReload && (
            <AdminButton variant="primary" onClick={onReload} className="h-9 text-xs">
              <RefreshCw className="size-3.5" />
              Reload latest experience
            </AdminButton>
          )}
        </div>
      )}

      {error && !staleConflict && <AdminError message={error} />}

      <AdminModal
        ariaLabel={mode === 'edit' ? 'Edit experience' : 'Create experience'}
        onClose={close}
      >
        <form onSubmit={submit} className="space-y-6 rounded-3xl bg-white p-5 shadow-xl md:p-8 dark:bg-[#0f3a48]">
          <div className="flex items-center justify-between gap-4 border-b border-line pb-4 dark:border-white/10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">
                CATALOG / {mode === 'edit' ? 'EDIT' : 'NEW EXPERIENCE'}
              </p>
              <h2 className="mt-1 text-xl font-bold text-ink dark:text-warm-cream">
                {mode === 'edit' ? 'Experience details & itinerary' : 'New experience details'}
              </h2>
            </div>
            <AdminButton onClick={close}>Close</AdminButton>
          </div>

          {/* Core Basic Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Experience name" required>
              <input
                data-autofocus
                required
                minLength={3}
                maxLength={100}
                value={form.name}
                onChange={update('name')}
                className={inputClass}
                placeholder="e.g. Siwa Oasis Eco-Lodge & Springs"
              />
            </Field>

            <Field label="Location (City/Region)" required>
              <input
                required
                value={form.location}
                onChange={update('location')}
                className={inputClass}
                placeholder="e.g. Siwa, Marsa Matrouh"
              />
            </Field>

            <Field label="Price (EGP)" required>
              <input
                required
                min="0"
                type="number"
                value={form.price}
                onChange={update('price')}
                className={inputClass}
                placeholder="0"
              />
            </Field>

            <Field label="Duration (hours)" required>
              <input
                required
                min="1"
                type="number"
                value={form.duration}
                onChange={update('duration')}
                className={inputClass}
                placeholder="e.g. 8"
              />
            </Field>

            <Field label="Category" required>
              <select
                required
                value={form.category}
                onChange={update('category')}
                className={inputClass}
              >
                <option value="">Choose a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Image URL (optional when uploading)">
              <input
                type="url"
                value={imageFile ? '' : form.images?.[0] || ''}
                onChange={(event) => {
                  setBaseFormDirty(true);
                  setImageFile(null);
                  setForm((current) => ({
                    ...current,
                    images: event.target.value ? [event.target.value] : [],
                  }));
                }}
                className={inputClass}
                placeholder="https://…"
              />
            </Field>
          </div>

          <Field label="Description" required>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={update('description')}
              className="w-full rounded-xl border border-line bg-cream p-3.5 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand"
              placeholder="Tell travelers what makes this voyage memorable and authentic…"
            />
          </Field>

          {/* Map Label Extension */}
          <div className="rounded-2xl border border-line bg-surface/50 p-4 dark:bg-black/10 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="exp-mapLabel" className="text-sm font-bold text-ink dark:text-warm-cream">
                Map Label (Topography Pin)
              </label>
              <span className="text-xs text-muted">{(form.mapLabel || '').length} / 25 characters</span>
            </div>
            <input
              id="exp-mapLabel"
              type="text"
              maxLength={25}
              value={form.mapLabel}
              onChange={handleMapLabelChange}
              placeholder="e.g. Siwa Oasis"
              className={inputClass}
            />
            <p className="text-xs text-muted">
              Displayed on Egypt&rsquo;s interactive discovery map. When left empty, falls back to the first two words of the name:{' '}
              <span className="font-bold text-nile-blue">&ldquo;{mapLabelFallback}&rdquo;</span>.
            </p>
          </div>

          {/* Coordinates Section */}
          <section className="rounded-2xl border border-line bg-surface/50 p-4 dark:bg-black/10 dark:border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-nile-blue" />
              <h3 className="text-sm font-bold text-ink dark:text-warm-cream">
                Main Experience Topography Coordinates
              </h3>
            </div>
            <AdminMapPicker
              value={form.coordinates}
              onChange={handleCoordinatesChange}
              label="Experience map coordinates"
              height="h-64"
            />
          </section>

          {/* Moods Selector */}
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-ink dark:text-warm-cream">
              Moods <span className="text-red-600">*</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <label
                  key={mood}
                  className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs dark:border-white/10 cursor-pointer hover:bg-surface"
                >
                  <input
                    type="checkbox"
                    checked={form.moods.includes(mood)}
                    onChange={() => toggleMood(mood)}
                    className="size-3.5 rounded text-nile-blue"
                  />
                  <span>{mood}</span>
                </label>
              ))}
            </div>
            {!optionsLoading && !moods.length && (
              <p className="mt-2 text-sm text-red-600">Mood options could not be loaded. Refresh the page.</p>
            )}
          </fieldset>

          {/* Included places and venues */}
          <fieldset className="space-y-4 rounded-2xl border border-line p-4 dark:border-white/10 dark:bg-nile-navy/40">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <legend className="text-sm font-bold text-ink dark:text-warm-cream">Included Places &amp; Venues</legend>
                <p className="text-xs text-body/70 dark:text-papyrus-sand/70">Add restaurants, cafes, or heritage venues shown on the experience page.</p>
              </div>
              <AdminButton type="button" onClick={addPlace} disabled={saving}>
                <Plus className="size-4" /> Add place
              </AdminButton>
            </div>

            {form.places.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-muted dark:border-white/10">
                No places added. The public page will show an empty state until venues are added.
              </p>
            ) : (
              <div className="space-y-4">
                {form.places.map((place, index) => (
                  <div key={place._id || index} className="space-y-3 rounded-xl border border-line bg-surface/60 p-4 dark:border-white/10 dark:bg-nile-navy/80">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-gold-ink">Place #{index + 1}</span>
                      <button type="button" onClick={() => removePlace(index)} disabled={saving} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                        <Trash2 className="size-3.5" /> Remove
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Place or restaurant name" required>
                        <input required maxLength={120} value={place.name || ''} onChange={(event) => updatePlace(index, 'name', event.target.value)} className={inputClass} />
                      </Field>
                      <Field label="Photo URL">
                        <input type="url" value={place.photo || ''} onChange={(event) => updatePlace(index, 'photo', event.target.value)} className={inputClass} placeholder="https://..." />
                      </Field>
                      <Field label="Address or area">
                        <input maxLength={300} value={place.address || ''} onChange={(event) => updatePlace(index, 'address', event.target.value)} className={inputClass} />
                      </Field>
                      <Field label="Google Maps link (optional)">
                        <input type="url" value={place.mapUrl || ''} onChange={(event) => updatePlace(index, 'mapUrl', event.target.value)} className={inputClass} placeholder="https://maps.google.com/..." />
                      </Field>
                    </div>
                    <Field label="Details">
                      <textarea maxLength={2000} rows={3} value={place.details || ''} onChange={(event) => updatePlace(index, 'details', event.target.value)} className="w-full rounded-xl border border-line bg-cream p-3 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand" />
                    </Field>
                    {place.photo && <img src={place.photo} alt={`${place.name || 'Place'} preview`} className="h-20 w-32 rounded-lg border border-line object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />}
                  </div>
                ))}
              </div>
            )}
          </fieldset>

          {/* Main Experience Hero Photo */}
          <section className="space-y-2">
            <p className="text-sm font-bold text-ink dark:text-warm-cream">Cover Photo</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {preview && (
                <img
                  src={preview}
                  alt="Experience preview"
                  className="h-24 w-32 rounded-xl object-cover border border-line"
                />
              )}
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={chooseImage}
              />
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex min-h-20 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface p-4 text-xs font-semibold text-nile-blue cursor-pointer hover:bg-accent-soft dark:border-white/20 dark:bg-nile-navy"
              >
                <ImagePlus className="size-5" />
                {imageFile ? `Selected: ${imageFile.name}` : 'Upload JPG, PNG, or WebP · max 5 MB'}
              </button>
            </div>
          </section>

          {/* Phase A2 Stops & Services Section */}
          <StopsManager
            stops={form.stops}
            onChange={handleStopsChange}
            disabled={saving}
          />

          {/* Validation Summary */}
          {validationErrors.length > 0 && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-danger space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <AlertCircle className="size-4 shrink-0" />
                <span>Please fix the following before saving:</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 dark:border-white/10">
            <span className="text-xs text-muted">
              {isDirty ? 'Unsaved changes' : 'All changes saved'}
            </span>
            <div className="flex items-center gap-2">
              <AdminButton onClick={close} disabled={saving}>
                Cancel
              </AdminButton>
              <AdminButton
                type="submit"
                variant="primary"
                disabled={saving || optionsLoading}
              >
                <Save className="size-4" />
                {saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create experience'}
              </AdminButton>
            </div>
          </div>
        </form>
      </AdminModal>
    </main>
  );
}

const inputClass =
  'h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';

function Field({ label, required, children }) {
  return (
    <label className="block text-sm font-bold text-ink dark:text-warm-cream">
      {label} {required && <span className="text-red-600">*</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
