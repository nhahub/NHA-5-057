import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Save, Plus, Trash2 } from 'lucide-react';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';

const emptyExperience = { name: '', description: '', location: '', price: '', duration: '', category: '', moods: [], images: [], places: [] };

export default function CreateExperience() {
  return <ExperienceForm mode="create" initialData={emptyExperience} />;
}

export function ExperienceForm({ mode = 'create', initialData = emptyExperience, experienceId }) {
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [form, setForm] = useState(() => ({
    ...emptyExperience,
    ...initialData,
    moods: initialData.moods || [],
    images: initialData.images || [],
    places: Array.isArray(initialData.places) ? initialData.places : [],
  }));
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const close = useCallback(() => navigate('/admin/experiences'), [navigate]);
  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: optionResponse, loading: optionsLoading, error: optionsError } = useAdminResource(requestOptions);
  const categories = optionResponse?.data?.categories || [];
  const moods = optionResponse?.data?.moods || [];
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggleMood = (mood) => setForm((current) => ({ ...current, moods: current.moods.includes(mood) ? current.moods.filter((item) => item !== mood) : [...current.moods, mood] }));

  const addPlace = () => {
    setForm((current) => ({
      ...current,
      places: [
        ...current.places,
        { name: '', photo: '', details: '', address: '', mapUrl: '' },
      ],
    }));
  };

  const updatePlace = (index, field, value) => {
    setForm((current) => {
      const updated = [...current.places];
      updated[index] = { ...updated[index], [field]: value };
      return { ...current, places: updated };
    });
  };

  const removePlace = (index) => {
    setForm((current) => ({
      ...current,
      places: current.places.filter((_, i) => i !== index),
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

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.moods.length) {
      setError('Choose at least one mood for this experience.');
      return;
    }
    if (!moods.length) {
      setError('Mood options are unavailable. Refresh the page and try again.');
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
      places: form.places
        .filter((p) => p && p.name && p.name.trim())
        .map((p) => ({
          name: p.name.trim(),
          photo: p.photo ? p.photo.trim() : '',
          details: p.details ? p.details.trim() : '',
          address: p.address ? p.address.trim() : '',
          mapUrl: p.mapUrl ? p.mapUrl.trim() : '',
        })),
    };
    if (!imageFile && (!payload.images?.length || !payload.images[0])) {
      setSaving(false);
      setError('Upload an image or provide an image URL.');
      return;
    }

    try {
      let body = payload;
      if (imageFile) {
        body = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== undefined && key !== 'images') body.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
        });
        body.append('images', imageFile);
      }
      if (mode === 'edit') await adminService.experiences.update(experienceId, body);
      else await adminService.experiences.create(body);
      navigate('/admin/experiences', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'The experience could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const preview = imageFile ? '' : form.images?.[0];

  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="CATALOG / EXPERIENCES" title={mode === 'edit' ? 'Edit experience' : 'Create an experience'} description="Changes are saved to the ECHO database." action={<AdminButton onClick={close}>Back to experiences</AdminButton>} />
    {optionsLoading && <AdminLoading label="Loading experience options…" />}
    {optionsError && <AdminError message={optionsError} />}
    {error && <AdminError message={error} />}
    <AdminModal ariaLabel={mode === 'edit' ? 'Edit experience' : 'Create experience'} onClose={close}>
      <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white p-5 shadow-xl md:p-8 dark:bg-[#0f3a48]">
        <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold tracking-[0.05em] text-gold-ink">CATALOG / {mode === 'edit' ? 'EDIT' : 'NEW EXPERIENCE'}</p><h2 className="mt-1 text-xl font-bold text-ink dark:text-warm-cream">{mode === 'edit' ? 'Experience details' : 'New experience details'}</h2></div><AdminButton onClick={close}>Close</AdminButton></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Experience name"><input data-autofocus required minLength={3} maxLength={100} value={form.name} onChange={update('name')} className={inputClass} /></Field>
          <Field label="Location"><input required value={form.location} onChange={update('location')} className={inputClass} /></Field>
          <Field label="Price (EGP)"><input required min="0" type="number" value={form.price} onChange={update('price')} className={inputClass} /></Field>
          <Field label="Duration (hours)"><input required min="1" type="number" value={form.duration} onChange={update('duration')} className={inputClass} /></Field>
          <Field label="Category"><select required value={form.category} onChange={update('category')} className={inputClass}><option value="">Choose a category</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></Field>
          <Field label="Image URL (optional when uploading)"><input type="url" value={imageFile ? '' : (form.images?.[0] || '')} onChange={(event) => { setImageFile(null); setForm((current) => ({ ...current, images: event.target.value ? [event.target.value] : [] })); }} className={inputClass} placeholder="https://…" /></Field>
        </div>
        <Field label="Description"><textarea required value={form.description} onChange={update('description')} className="min-h-28 w-full rounded-xl border border-line bg-cream p-3.5 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand" /></Field>
        <fieldset><legend className="mb-2 text-sm font-bold">Moods <span className="text-red-600">*</span></legend><div className="flex flex-wrap gap-2">{moods.map((mood) => <label key={mood} className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs dark:border-white/10"><input type="checkbox" checked={form.moods.includes(mood)} onChange={() => toggleMood(mood)} />{mood}</label>)}</div>{!optionsLoading && !moods.length && <p className="mt-2 text-sm text-red-600">Mood options could not be loaded. Refresh the page.</p>}</fieldset>

        {/* Places Section */}
        <fieldset className="space-y-4 rounded-2xl border border-line p-4 dark:border-white/10 dark:bg-nile-navy/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <legend className="text-sm font-bold text-ink dark:text-warm-cream">
                Included Places & Venues (What's Included)
              </legend>
              <p className="text-xs text-body/70 dark:text-papyrus-sand/70">
                Add restaurants, cafes, historic venues, or heritage stops included in this experience.
              </p>
            </div>
            <button
              type="button"
              onClick={addPlace}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gold-ink/10 dark:border-white/10 dark:bg-nile-navy dark:text-warm-cream"
            >
              <Plus className="size-3.5" /> Add Place
            </button>
          </div>

          {form.places.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line/80 p-4 text-center text-xs italic text-body/60 dark:border-white/10 dark:text-papyrus-sand/60">
              No places added yet. Click &quot;Add Place&quot; to include restaurants or venues.
            </div>
          ) : (
            <div className="space-y-4">
              {form.places.map((place, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-line bg-surface/60 p-4 space-y-3 dark:border-white/10 dark:bg-nile-navy/80"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gold-ink uppercase tracking-wider">
                      Place #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePlace(index)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" /> Remove
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-ink dark:text-warm-cream">
                        Place / Restaurant Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Naguib Mahfouz Cafe"
                        value={place.name || ''}
                        onChange={(e) => updatePlace(index, 'name', e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-ink dark:text-warm-cream">
                        Photo URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={place.photo || ''}
                        onChange={(e) => updatePlace(index, 'photo', e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-ink dark:text-warm-cream">
                        Address / Area
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Khan el-Khalili, Islamic Cairo"
                        value={place.address || ''}
                        onChange={(e) => updatePlace(index, 'address', e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-ink dark:text-warm-cream">
                        Google Maps Link (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://maps.google.com/?q=... (or auto-generated)"
                        value={place.mapUrl || ''}
                        onChange={(e) => updatePlace(index, 'mapUrl', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1 text-ink dark:text-warm-cream">
                      Details / Highlights
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Authentic oriental dinner with heritage music and traditional recipes."
                      value={place.details || ''}
                      onChange={(e) => updatePlace(index, 'details', e.target.value)}
                      className="w-full rounded-xl border border-line bg-cream p-3 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand"
                    />
                  </div>

                  {place.photo && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] text-body/60 dark:text-papyrus-sand/60">Photo preview:</span>
                      <img
                        src={place.photo}
                        alt="Preview"
                        className="h-10 w-16 object-cover rounded-md border border-line"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </fieldset>

        <section className="space-y-2"><p className="text-sm font-bold">Experience image</p><div className="flex flex-col gap-3 sm:flex-row sm:items-center">{preview && <img src={preview} alt="Experience preview" className="h-24 w-32 rounded-xl object-cover" />}<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={chooseImage} /><button type="button" onClick={() => fileInput.current?.click()} className="flex min-h-20 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface p-4 text-xs font-semibold text-nile-blue dark:border-white/20 dark:bg-nile-navy"><ImagePlus className="size-5" />{imageFile ? `Selected: ${imageFile.name}` : 'Upload JPG, PNG, or WebP · max 5 MB'}</button></div></section>
        <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4 dark:border-white/10"><AdminButton onClick={close}>Cancel</AdminButton><AdminButton type="submit" variant="primary" disabled={saving || optionsLoading}><Save className="size-4" />{saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create experience'}</AdminButton></div>
      </form>
    </AdminModal>
  </main>;
}

const inputClass = 'h-12 w-full rounded-xl border border-line bg-cream px-4 text-base text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';
function Field({ label, children }) { return <label className="block text-sm font-bold text-ink dark:text-warm-cream">{label}<div className="mt-2">{children}</div></label>; }
