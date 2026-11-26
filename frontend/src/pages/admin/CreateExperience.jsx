import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Save, AlertTriangle, RefreshCw, AlertCircle, MapPin, Plus, Trash2 } from 'lucide-react';
import { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminMapPicker from '../../components/admin/AdminMapPicker';
import StopsManager from '../../components/admin/experience/StopsManager';
import { cleanStopsForPayload, validateExperienceStops, isWithinEgypt } from '../../components/admin/experience/experienceFormUtils';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';
import { EGYPT_GOVERNORATES, formatLocation, getGovernorate, inferCity, inferGovernorate } from '../../data/egyptLocations';

const emptyExperience = {
  name: '',
  description: '',
  location: '',
  price: '',
  durationDays: '',
  category: '',
  governorate: '',
  city: '',
  moods: [],
  images: [],
  places: [],
  mapLabel: '',
  coordinates: null,
  mapUrl: '',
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
    durationDays: initialData.durationDays ?? (initialData.durationUnit === 'days' ? initialData.duration : ''),
    governorate: initialData.governorate || inferGovernorate(initialData.location),
    city: initialData.city || inferCity(initialData.location, initialData.governorate || inferGovernorate(initialData.location)),
    moods: initialData.moods || [],
    images: initialData.images || [],
    places: Array.isArray(initialData.places) ? initialData.places : [],
    mapLabel: initialData.mapLabel || '',
    coordinates: initialData.coordinates || null,
    mapUrl: initialData.mapUrl || '',
    stops: Array.isArray(initialData.stops) ? initialData.stops : [],
  }));

  // Dirty trackers for optional Phase A1/A2 extensions
  const [mapLabelDirty, setMapLabelDirty] = useState(false);
  const [coordinatesDirty, setCoordinatesDirty] = useState(false);
  const [mapUrlDirty, setMapUrlDirty] = useState(false);
  const [stopsDirty, setStopsDirty] = useState(false);
  const [placesDirty, setPlacesDirty] = useState(false);
  const [baseFormDirty, setBaseFormDirty] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [staleConflict, setStaleConflict] = useState(false);
  const [saving, setSaving] = useState(false);

  const isDirty = baseFormDirty || mapLabelDirty || coordinatesDirty || mapUrlDirty || stopsDirty || placesDirty || Boolean(imageFile);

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

  const updateGovernorate = (event) => {
    const previousGovernorate = form.governorate;
    const previousCity = form.city;
    const governorate = event.target.value;
    const stopsFollowingLocation = form.stops.some((stop) =>
      (!stop.governorate || (stop.governorate === previousGovernorate && (!stop.city || stop.city === previousCity))) &&
      (stop.governorate || stop.city || stop.coordinates)
    );
    setBaseFormDirty(true);
    setCoordinatesDirty(true);
    setMapUrlDirty(true);
    setForm((current) => ({
      ...current,
      governorate,
      city: '',
      coordinates: null,
      mapUrl: '',
      // Route stops following the experience location lose pins tied to the old area.
      stops: current.stops.map((stop) => {
        const followsLocation = !stop.governorate || (stop.governorate === previousGovernorate && (!stop.city || stop.city === previousCity));
        return followsLocation ? { ...stop, governorate: '', city: '', coordinates: null, mapUrl: '' } : stop;
      }),
    }));
    if (stopsFollowingLocation) setStopsDirty(true);
    if (previousGovernorate !== governorate) setCoordinatesDirty(true);
  };

  const updateCity = (event) => {
    const previousCity = form.city;
    const city = event.target.value;
    const stopsFollowingLocation = form.stops.some((stop) =>
      (!stop.governorate || (stop.governorate === form.governorate && (!stop.city || stop.city === previousCity))) &&
      (stop.governorate || stop.city || stop.coordinates)
    );
    setBaseFormDirty(true);
    setCoordinatesDirty(true);
    setMapUrlDirty(true);
    setForm((current) => ({
      ...current,
      city,
      coordinates: null,
      mapUrl: '',
      stops: current.stops.map((stop) => {
        const followsLocation = !stop.governorate || (stop.governorate === form.governorate && (!stop.city || stop.city === previousCity));
        return followsLocation ? { ...stop, governorate: '', city: '', coordinates: null, mapUrl: '' } : stop;
      }),
    }));
    if (stopsFollowingLocation) setStopsDirty(true);
  };

  const handleMapLabelChange = (event) => {
    setMapLabelDirty(true);
    setForm((current) => ({ ...current, mapLabel: event.target.value }));
  };

  const handleCoordinatesChange = (coords) => {
    setCoordinatesDirty(true);
    setMapUrlDirty(true);
    setForm((current) => ({ ...current, coordinates: coords, mapUrl: '' }));
  };

  const handleMapUrlChange = (event) => {
    setMapUrlDirty(true);
    setForm((current) => ({ ...current, mapUrl: event.target.value }));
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

  // Use the selected location as the map-label fallback.
  const mapLabelFallback = useMemo(() => {
    return form.city || form.governorate || '—';
  }, [form.city, form.governorate]);

  const steps = [
    { title: 'Basic details', description: 'Name, category, price, and cover photo' },
    { title: 'Map & places', description: 'Optional coordinates and included venues' },
    { title: 'Route & services', description: 'Optional itinerary stops and upgrades' },
  ];

  const validateBasics = () => {
    const errors = [];
    if (form.name.trim().length < 3) errors.push('Experience name must contain at least 3 characters.');
    if (!form.governorate) errors.push('Choose a governorate.');
    if (!form.category) errors.push('Category is required.');
    if (!form.description.trim()) errors.push('Description is required.');
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) errors.push('Enter a valid price of 0 EGP or more.');
    if (form.durationDays === '' || !Number.isInteger(Number(form.durationDays)) || Number(form.durationDays) < 1) errors.push('Enter a whole number of trip days (at least 1).');
    if (!form.moods.length) errors.push('Choose at least one mood for this experience.');
    if (!imageFile && (!form.images?.length || !form.images[0])) errors.push('Upload a cover photo or provide an image URL.');
    return errors;
  };

  const continueStep = () => {
    if (activeStep === 0) {
      const errors = validateBasics();
      setValidationErrors(errors);
      if (errors.length) return;
    }
    setError('');
    setValidationErrors([]);
    setActiveStep((step) => Math.min(step + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setValidationErrors([]);
    setStaleConflict(false);

    const clientErrors = [];
    let governorateGeometry;
    if (form.coordinates || form.stops.some((stop) => stop.coordinates)) {
      governorateGeometry = await import('../../data/egyptGovernorateGeometry');
    }

    if (form.name.trim().length < 3) clientErrors.push('Experience name must contain at least 3 characters.');
    if (!form.governorate) clientErrors.push('Choose a governorate.');
    if (!form.category) clientErrors.push('Category is required.');
    if (!form.description.trim()) clientErrors.push('Description is required.');
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) clientErrors.push('Enter a valid price of 0 EGP or more.');
    if (form.durationDays === '' || !Number.isInteger(Number(form.durationDays)) || Number(form.durationDays) < 1) clientErrors.push('Enter a whole number of trip days (at least 1).');
    if (!form.moods.length) clientErrors.push('Choose at least one mood for this experience.');
    if (!moods.length) clientErrors.push('Mood options are unavailable. Refresh the page and try again.');

    if (form.coordinates) {
      if (!isWithinEgypt(form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push('Experience coordinates fall outside Egypt bounds [22.0°-31.7° N, 24.7°-36.9° E].');
      } else if (form.city && getGovernorate(form.governorate)?.cities.includes(form.city) && !governorateGeometry.isPointInLocality(form.governorate, form.city, form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push(`Experience coordinates must be inside ${form.city}.`);
      } else if (form.governorate && !governorateGeometry.isPointInGovernorate(form.governorate, form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push(`Experience coordinates must be inside ${form.governorate}.`);
      }
    }

    // Validate stops if touched or existing
    if (stopsDirty || (form.stops && form.stops.length > 0)) {
      const stopsValidation = validateExperienceStops(form.stops);
      if (!stopsValidation.isValid) {
        clientErrors.push(...stopsValidation.errors);
      }
      form.stops.forEach((stop, index) => {
        if (!stop.coordinates) return;
        const stopGovernorate = stop.governorate || form.governorate;
        const stopCity = stop.governorate ? (stop.city || '') : form.city;
        if (!stopGovernorate) {
          clientErrors.push(`Stop #${index + 1}: Choose a governorate before setting coordinates.`);
        } else if (stopCity && getGovernorate(stopGovernorate)?.cities.includes(stopCity) && !governorateGeometry.isPointInLocality(stopGovernorate, stopCity, stop.coordinates.lat, stop.coordinates.lng)) {
          clientErrors.push(`Stop #${index + 1}: Coordinates must be inside ${stopCity}.`);
        } else if ((!stopCity || !getGovernorate(stopGovernorate)?.cities.includes(stopCity)) && !governorateGeometry.isPointInGovernorate(stopGovernorate, stop.coordinates.lat, stop.coordinates.lng)) {
          clientErrors.push(`Stop #${index + 1}: Coordinates must be inside ${stopGovernorate}.`);
        }
      });
    }

    if (!imageFile && (!form.images?.length || !form.images[0])) {
      clientErrors.push('Upload an image or provide an image URL.');
    }

    if (form.places.some((place) => !place?.name?.trim())) {
      clientErrors.push('Add a name to each included place or remove the empty place.');
    }

    if (clientErrors.length > 0) {
      setValidationErrors(clientErrors);
      setError('Please resolve the highlighted validation errors before saving.');
      setActiveStep(clientErrors.some((message) => message.toLowerCase().includes('stop')) ? 2 : clientErrors.some((message) => message.toLowerCase().includes('place')) ? 1 : 0);
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      location: formatLocation(form.city, form.governorate),
      price: Number(form.price),
      duration: Number(form.durationDays),
      durationDays: Number(form.durationDays),
      durationUnit: 'days',
      governorate: form.governorate,
      city: form.city,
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

    if (mapUrlDirty || (mode === 'create' && form.mapUrl.trim())) {
      payload.mapUrl = form.mapUrl.trim();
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

      <form onSubmit={submit} noValidate className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-line bg-white shadow-sm dark:border-white/10 dark:bg-[#0f3a48]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-8 dark:border-white/10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">
                CATALOG / {mode === 'edit' ? 'EDIT' : 'NEW EXPERIENCE'}
              </p>
              <h2 className="mt-1 text-xl font-bold text-ink dark:text-warm-cream sm:text-2xl">
                {mode === 'edit' ? 'Edit experience' : 'Create a new experience'}
              </h2>
              <p className="mt-1 text-sm text-muted">Work through the essentials first. Map details and itinerary are optional.</p>
            </div>
            <AdminButton type="button" onClick={close}>Close</AdminButton>
          </div>

          <nav aria-label="Experience form steps" className="grid gap-2 border-b border-line bg-surface/50 p-4 sm:grid-cols-3 sm:px-8 dark:border-white/10 dark:bg-black/10">
            {steps.map((step, index) => (
              <button key={step.title} type="button" onClick={() => { setActiveStep(index); setValidationErrors([]); setError(''); }} className={`flex min-h-16 items-start gap-3 rounded-2xl border p-3 text-left transition ${activeStep === index ? 'border-nile-blue bg-white shadow-sm dark:bg-[#124452]' : 'border-transparent hover:border-line hover:bg-white/70 dark:hover:bg-white/5'}`} aria-current={activeStep === index ? 'step' : undefined}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${activeStep === index ? 'bg-nile-blue text-white' : index < activeStep ? 'bg-emerald-100 text-emerald-800' : 'bg-cream text-muted dark:bg-white/10'}`}>{index + 1}</span>
                <span className="min-w-0"><span className="block text-sm font-bold text-ink dark:text-warm-cream">{step.title}</span><span className="mt-0.5 block text-xs text-muted">{step.description}</span></span>
              </button>
            ))}
          </nav>

          <div className="space-y-6 p-5 sm:p-8">
          <section className={activeStep === 0 ? 'space-y-6' : 'hidden'} aria-label="Basic experience details">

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

            <Field label="Governorate" required>
              <select required value={form.governorate} onChange={updateGovernorate} className={inputClass}>
                <option value="">Choose a governorate</option>
                {EGYPT_GOVERNORATES.map(({ name }) => <option key={name} value={name}>{name}</option>)}
              </select>
            </Field>

            <Field label="City / district (optional)">
              <select value={form.city} onChange={updateCity} disabled={!form.governorate} className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}>
                <option value="">Governorate only</option>
                {form.city && !getGovernorate(form.governorate)?.cities.includes(form.city) && <option value={form.city}>{form.city} (existing record)</option>}
                {getGovernorate(form.governorate)?.cities.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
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

            <Field label="Trip duration (days)" required>
              <input
                required
                min="1"
                step="1"
                type="number"
                value={form.durationDays}
                onChange={update('durationDays')}
                className={inputClass}
                placeholder="e.g. 2"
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

          {mode === 'edit' && !initialData.durationDays && initialData.durationUnit !== 'days' && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              This experience uses the previous hours-based duration. Enter its trip length in days to update it; the old value has not been converted automatically.
            </p>
          )}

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

          <fieldset>
            <legend className="mb-2 text-sm font-bold text-ink dark:text-warm-cream">Moods <span className="text-red-600">*</span></legend>
            <p className="mb-3 text-xs text-muted">Choose one or more moods travelers can use to discover this experience.</p>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <label key={mood} className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs transition ${form.moods.includes(mood) ? 'border-nile-blue bg-nile-blue/10 text-nile-blue dark:text-white' : 'border-line hover:bg-surface dark:border-white/10'}`}>
                  <input type="checkbox" checked={form.moods.includes(mood)} onChange={() => toggleMood(mood)} className="size-3.5 rounded text-nile-blue" />
                  <span>{mood}</span>
                </label>
              ))}
            </div>
            {!optionsLoading && !moods.length && <p className="mt-2 text-sm text-red-600">Mood options could not be loaded. Refresh the page.</p>}
          </fieldset>

          {/* Main Experience Hero Photo */}
          <section className="space-y-2">
            <div><p className="text-sm font-bold text-ink dark:text-warm-cream">Cover photo <span className="text-red-600">*</span></p><p className="mt-1 text-xs text-muted">A strong landscape image helps travelers recognize the experience.</p></div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {preview && <img src={preview} alt="Experience preview" className="h-28 w-full rounded-xl border border-line object-cover sm:w-44" />}
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={chooseImage} />
              <button type="button" onClick={() => fileInput.current?.click()} className="flex min-h-24 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface p-4 text-xs font-semibold text-nile-blue transition hover:bg-accent-soft dark:border-white/20 dark:bg-nile-navy">
                <ImagePlus className="size-5" />{imageFile ? `Selected: ${imageFile.name}` : 'Upload JPG, PNG, or WebP · max 5 MB'}
              </button>
            </div>
          </section>
          </section>

          {activeStep === 1 && <section className="space-y-6" aria-label="Map and included places">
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
              Displayed on Egypt&rsquo;s interactive discovery map. When left empty, it uses the selected city or governorate:{' '}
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
              governorate={form.governorate}
              city={form.city}
              height="h-64"
            />
            <Field label="Google Maps link (optional)">
              <input
                type="url"
                value={form.mapUrl}
                onChange={handleMapUrlChange}
                placeholder="https://maps.google.com/..."
                className={inputClass}
              />
            </Field>
          </section>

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

          </section>}

          {/* Phase A2 Stops & Services Section */}
          <section className={activeStep === 2 ? 'space-y-6' : 'hidden'} aria-label="Route and services">
          <StopsManager
            stops={form.stops}
            onChange={handleStopsChange}
            governorate={form.governorate}
            city={form.city}
            disabled={saving}
          />
          </section>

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

          </div>
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:px-8 dark:border-white/10 dark:bg-[#0f3a48]/95">
            <span className="text-xs text-muted">{isDirty ? 'Unsaved changes' : 'No changes yet'} <span className="hidden sm:inline">· Step {activeStep + 1} of {steps.length}</span></span>
            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              {activeStep > 0 && <AdminButton type="button" onClick={() => { setActiveStep((step) => step - 1); setValidationErrors([]); setError(''); }} disabled={saving}>Back</AdminButton>}
              {activeStep < steps.length - 1 ? <AdminButton type="button" variant="primary" onClick={continueStep} disabled={saving || optionsLoading}>Continue</AdminButton> : <AdminButton type="submit" variant="primary" disabled={saving || optionsLoading}><Save className="size-4" />{saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create experience'}</AdminButton>}
            </div>
          </div>
      </form>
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
