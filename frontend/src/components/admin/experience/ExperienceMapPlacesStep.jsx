import { MapPin, Plus, Trash2 } from 'lucide-react';
import { AdminButton } from '../AdminModal';
import AdminMapPicker from '../AdminMapPicker';
import { ExperienceField, experienceInputClass } from './ExperienceBasicStep';

/**
 * Step 2 of the admin experience form: map label, coordinates, and included venues.
 */
export default function ExperienceMapPlacesStep({
  form,
  mapLabelFallback,
  saving,
  onMapLabelChange,
  onCoordinatesChange,
  onMapUrlChange,
  onAddPlace,
  onUpdatePlace,
  onRemovePlace,
}) {
  return (
    <section className="space-y-6" aria-label="Map and included places">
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
          onChange={onMapLabelChange}
          placeholder="e.g. Siwa Oasis"
          className={experienceInputClass}
        />
        <p className="text-xs text-muted">
          Displayed on Egypt&rsquo;s interactive discovery map. When left empty, it uses the selected city or governorate:{' '}
          <span className="font-bold text-nile-blue">&ldquo;{mapLabelFallback}&rdquo;</span>.
        </p>
      </div>

      <section className="rounded-2xl border border-line bg-surface/50 p-4 dark:bg-black/10 dark:border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-nile-blue" />
          <h3 className="text-sm font-bold text-ink dark:text-warm-cream">
            Main Experience Topography Coordinates
          </h3>
        </div>
        <AdminMapPicker
          value={form.coordinates}
          onChange={onCoordinatesChange}
          label="Experience map coordinates"
          governorate={form.governorate}
          city={form.city}
          height="h-64"
        />
        <ExperienceField label="Google Maps link (optional)">
          <input
            type="url"
            value={form.mapUrl}
            onChange={onMapUrlChange}
            placeholder="https://maps.google.com/..."
            className={experienceInputClass}
          />
        </ExperienceField>
      </section>

      <fieldset className="space-y-4 rounded-2xl border border-line p-4 dark:border-white/10 dark:bg-nile-navy/40">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <legend className="text-sm font-bold text-ink dark:text-warm-cream">Included Places &amp; Venues</legend>
            <p className="text-xs text-body/70 dark:text-papyrus-sand/70">
              Add restaurants, cafes, or heritage venues shown on the experience page.
            </p>
          </div>
          <AdminButton type="button" onClick={onAddPlace} disabled={saving}>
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
                  <button
                    type="button"
                    onClick={() => onRemovePlace(index)}
                    disabled={saving}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ExperienceField label="Place or restaurant name" required>
                    <input required maxLength={120} value={place.name || ''} onChange={(e) => onUpdatePlace(index, 'name', e.target.value)} className={experienceInputClass} />
                  </ExperienceField>
                  <ExperienceField label="Photo URL">
                    <input type="url" value={place.photo || ''} onChange={(e) => onUpdatePlace(index, 'photo', e.target.value)} className={experienceInputClass} placeholder="https://..." />
                  </ExperienceField>
                  <ExperienceField label="Address or area">
                    <input maxLength={300} value={place.address || ''} onChange={(e) => onUpdatePlace(index, 'address', e.target.value)} className={experienceInputClass} />
                  </ExperienceField>
                  <ExperienceField label="Google Maps link (optional)">
                    <input type="url" value={place.mapUrl || ''} onChange={(e) => onUpdatePlace(index, 'mapUrl', e.target.value)} className={experienceInputClass} placeholder="https://maps.google.com/..." />
                  </ExperienceField>
                </div>
                <ExperienceField label="Details">
                  <textarea
                    maxLength={2000}
                    rows={3}
                    value={place.details || ''}
                    onChange={(e) => onUpdatePlace(index, 'details', e.target.value)}
                    className="w-full rounded-xl border border-line bg-cream p-3 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand"
                  />
                </ExperienceField>
                {place.photo && (
                  <img
                    src={place.photo}
                    alt={`${place.name || 'Place'} preview`}
                    className="h-20 w-32 rounded-lg border border-line object-cover"
                    onError={(e) => { e.currentTarget.hidden = true; }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </fieldset>
    </section>
  );
}
