import { MapPin } from 'lucide-react';
import AdminMapPicker from '../AdminMapPicker';
import { ExperienceField, experienceInputClass } from './ExperienceBasicStep';

// Optional map label, coordinates, and external map link for an experience.
export default function ExperienceMapStep({
  form,
  mapLabelFallback,
  onMapLabelChange,
  onCoordinatesChange,
  onMapUrlChange,
}) {
  return (
    <section className="space-y-6" aria-label="Map details">
      <div className="space-y-2 rounded-2xl border border-line bg-surface/50 p-4 dark:border-white/10 dark:bg-black/10">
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

      <section className="space-y-3 rounded-2xl border border-line bg-surface/50 p-4 dark:border-white/10 dark:bg-black/10">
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
    </section>
  );
}
