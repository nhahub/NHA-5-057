import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';
import { cleanStopsForPayload, isWithinEgypt, validateExperienceStops } from '../../components/admin/experience/experienceFormUtils';
import { formatLocation, getGovernorate, inferCity, inferGovernorate } from '../../data/egyptLocations';

export const EMPTY_EXPERIENCE = {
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

export const EXPERIENCE_FORM_STEPS = [
  { title: 'Basic details', description: 'Name, category, price, and cover photo' },
  { title: 'Map & places', description: 'Optional coordinates and included venues' },
  { title: 'Route & services', description: 'Optional itinerary stops and upgrades' },
];

/**
 * Manages admin experience create/edit form state, validation, dirty tracking, and submission.
 */
export function useExperienceForm({ mode = 'create', initialData = EMPTY_EXPERIENCE, experienceId }) {
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [form, setForm] = useState(() => ({
    ...EMPTY_EXPERIENCE,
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

  const [dirty, setDirty] = useState({ base: false, mapLabel: false, coordinates: false, mapUrl: false, stops: false, places: false });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [staleConflict, setStaleConflict] = useState(false);
  const [saving, setSaving] = useState(false);

  const isDirty = Object.values(dirty).some(Boolean) || Boolean(imageFile);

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
    if (isDirty && !window.confirm('You have unsaved changes. Are you sure you want to exit?')) return;
    navigate('/admin/experiences');
  }, [navigate, isDirty]);

  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: optionResponse, loading: optionsLoading, error: optionsError } = useAdminResource(requestOptions);
  const categories = optionResponse?.data?.categories || [];
  const moods = optionResponse?.data?.moods || [];

  const update = (field) => (event) => {
    setDirty((d) => ({ ...d, base: true }));
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const resetStopsIfFollowing = (stops, prevGov, prevCity) =>
    stops.map((stop) => {
      const follows = !stop.governorate || (stop.governorate === prevGov && (!stop.city || stop.city === prevCity));
      return follows ? { ...stop, governorate: '', city: '', coordinates: null, mapUrl: '' } : stop;
    });

  const updateGovernorate = (event) => {
    const prevGov = form.governorate;
    const prevCity = form.city;
    const governorate = event.target.value;
    const stopsAffected = form.stops.some(
      (s) => (!s.governorate || (s.governorate === prevGov && (!s.city || s.city === prevCity))) && (s.governorate || s.city || s.coordinates)
    );
    setDirty((d) => ({ ...d, base: true, coordinates: true, mapUrl: true, stops: d.stops || stopsAffected }));
    setForm((c) => ({ ...c, governorate, city: '', coordinates: null, mapUrl: '', stops: resetStopsIfFollowing(c.stops, prevGov, prevCity) }));
  };

  const updateCity = (event) => {
    const prevCity = form.city;
    const city = event.target.value;
    const stopsAffected = form.stops.some(
      (s) => (!s.governorate || (s.governorate === form.governorate && (!s.city || s.city === prevCity))) && (s.governorate || s.city || s.coordinates)
    );
    setDirty((d) => ({ ...d, base: true, coordinates: true, mapUrl: true, stops: d.stops || stopsAffected }));
    setForm((c) => ({ ...c, city, coordinates: null, mapUrl: '', stops: resetStopsIfFollowing(c.stops, c.governorate, prevCity) }));
  };

  const handleMapLabelChange = (e) => { setDirty((d) => ({ ...d, mapLabel: true })); setForm((c) => ({ ...c, mapLabel: e.target.value })); };
  const handleCoordinatesChange = (coords) => { setDirty((d) => ({ ...d, coordinates: true, mapUrl: true })); setForm((c) => ({ ...c, coordinates: coords, mapUrl: '' })); };
  const handleMapUrlChange = (e) => { setDirty((d) => ({ ...d, mapUrl: true })); setForm((c) => ({ ...c, mapUrl: e.target.value })); };
  const handleStopsChange = (stops) => { setDirty((d) => ({ ...d, stops: true })); setForm((c) => ({ ...c, stops })); };
  const addPlace = () => { setDirty((d) => ({ ...d, places: true })); setForm((c) => ({ ...c, places: [...c.places, { name: '', photo: '', details: '', address: '', mapUrl: '' }] })); };
  const updatePlace = (index, field, value) => { setDirty((d) => ({ ...d, places: true })); setForm((c) => ({ ...c, places: c.places.map((p, i) => (i === index ? { ...p, [field]: value } : p)) })); };
  const removePlace = (index) => { setDirty((d) => ({ ...d, places: true })); setForm((c) => ({ ...c, places: c.places.filter((_, i) => i !== index) })); };

  const toggleMood = (mood) => {
    setDirty((d) => ({ ...d, base: true }));
    setForm((c) => ({ ...c, moods: c.moods.includes(mood) ? c.moods.filter((m) => m !== mood) : [...c.moods, mood] }));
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

  const setImageUrl = (url) => {
    setDirty((d) => ({ ...d, base: true }));
    setImageFile(null);
    setForm((c) => ({ ...c, images: url ? [url] : [] }));
  };

  const mapLabelFallback = useMemo(() => form.city || form.governorate || '—', [form.city, form.governorate]);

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
    setActiveStep((step) => Math.min(step + 1, EXPERIENCE_FORM_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setValidationErrors([]);
    setStaleConflict(false);

    const clientErrors = validateBasics();
    if (!moods.length) clientErrors.push('Mood options are unavailable. Refresh the page and try again.');

    let governorateGeometry;
    if (form.coordinates || form.stops.some((stop) => stop.coordinates)) {
      governorateGeometry = await import('../../data/egyptGovernorateGeometry');
    }

    if (form.coordinates) {
      if (!isWithinEgypt(form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push('Experience coordinates fall outside Egypt bounds [22.0°-31.7° N, 24.7°-36.9° E].');
      } else if (form.city && getGovernorate(form.governorate)?.cities.includes(form.city) && !governorateGeometry.isPointInLocality(form.governorate, form.city, form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push(`Experience coordinates must be inside ${form.city}.`);
      } else if (form.governorate && !governorateGeometry.isPointInGovernorate(form.governorate, form.coordinates.lat, form.coordinates.lng)) {
        clientErrors.push(`Experience coordinates must be inside ${form.governorate}.`);
      }
    }

    if (dirty.stops || form.stops?.length > 0) {
      const stopsValidation = validateExperienceStops(form.stops);
      if (!stopsValidation.isValid) clientErrors.push(...stopsValidation.errors);
      form.stops.forEach((stop, index) => {
        if (!stop.coordinates) return;
        const stopGov = stop.governorate || form.governorate;
        const stopCity = stop.governorate ? (stop.city || '') : form.city;
        if (!stopGov) clientErrors.push(`Stop #${index + 1}: Choose a governorate before setting coordinates.`);
        else if (stopCity && getGovernorate(stopGov)?.cities.includes(stopCity) && !governorateGeometry.isPointInLocality(stopGov, stopCity, stop.coordinates.lat, stop.coordinates.lng)) {
          clientErrors.push(`Stop #${index + 1}: Coordinates must be inside ${stopCity}.`);
        } else if ((!stopCity || !getGovernorate(stopGov)?.cities.includes(stopCity)) && !governorateGeometry.isPointInGovernorate(stopGov, stop.coordinates.lat, stop.coordinates.lng)) {
          clientErrors.push(`Stop #${index + 1}: Coordinates must be inside ${stopGov}.`);
        }
      });
    }

    if (form.places.some((place) => !place?.name?.trim())) {
      clientErrors.push('Add a name to each included place or remove the empty place.');
    }

    if (clientErrors.length > 0) {
      setValidationErrors(clientErrors);
      setError('Please resolve the highlighted validation errors before saving.');
      setActiveStep(clientErrors.some((m) => m.toLowerCase().includes('stop')) ? 2 : clientErrors.some((m) => m.toLowerCase().includes('place')) ? 1 : 0);
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(), description: form.description.trim(), location: formatLocation(form.city, form.governorate),
      price: Number(form.price), duration: Number(form.durationDays), durationDays: Number(form.durationDays), durationUnit: 'days',
      governorate: form.governorate, city: form.city, category: form.category, moods: form.moods, images: imageFile ? undefined : form.images,
    };

    if (dirty.mapLabel || (mode === 'create' && form.mapLabel.trim())) payload.mapLabel = form.mapLabel.trim();
    if (dirty.coordinates || (mode === 'create' && form.coordinates)) payload.coordinates = form.coordinates ? { lat: Number(form.coordinates.lat), lng: Number(form.coordinates.lng) } : null;
    if (dirty.mapUrl || (mode === 'create' && form.mapUrl.trim())) payload.mapUrl = form.mapUrl.trim();
    if (dirty.stops || (mode === 'create' && form.stops?.length > 0)) payload.stops = cleanStopsForPayload(form.stops);
    if (dirty.places || mode === 'create') {
      payload.places = form.places.filter((p) => p?.name?.trim()).map((p) => ({
        name: p.name.trim(), photo: p.photo?.trim() || '', details: p.details?.trim() || '', address: p.address?.trim() || '', mapUrl: p.mapUrl?.trim() || '',
      }));
    }
    if (mode === 'edit' && initialData.updatedAt) payload.expectedUpdatedAt = initialData.updatedAt;

    try {
      let body = payload;
      if (imageFile) {
        body = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== undefined && k !== 'images') body.append(k, typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));
        });
        body.append('images', imageFile);
      }
      if (mode === 'edit') await adminService.experiences.update(experienceId, body);
      else await adminService.experiences.create(body);

      setDirty({ base: false, mapLabel: false, coordinates: false, mapUrl: false, stops: false, places: false });
      navigate('/admin/experiences', { replace: true });
    } catch (reqError) {
      const msg = reqError.message || 'The experience could not be saved.';
      if (msg.includes('modified by another user') || reqError.code === 'STALE_EXPERIENCE' || reqError.response?.status === 409) {
        setStaleConflict(true);
        setError('This record was modified by another user or session while you were editing.');
      } else {
        setError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  return {
    form, fileInput, imageFile, preview: imageFile ? '' : form.images?.[0],
    error, setError, validationErrors, setValidationErrors, activeStep, setActiveStep,
    staleConflict, saving, isDirty, optionsLoading, optionsError, categories, moods, mapLabelFallback,
    close, update, updateGovernorate, updateCity, handleMapLabelChange, handleCoordinatesChange,
    handleMapUrlChange, handleStopsChange, addPlace, updatePlace, removePlace, toggleMood,
    chooseImage, setImageUrl, continueStep, submit,
  };
}
