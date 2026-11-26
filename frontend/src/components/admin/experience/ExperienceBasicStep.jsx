import { ImagePlus } from 'lucide-react';
import { EGYPT_GOVERNORATES, getGovernorate } from '../../../data/egyptLocations';

export const experienceInputClass =
  'h-11 w-full rounded-xl border border-line bg-cream px-3.5 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';

export function ExperienceField({ label, required, children }) {
  return (
    <label className="block text-sm font-bold text-ink dark:text-warm-cream">
      {label} {required && <span className="text-red-600">*</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

/**
 * Step 1 of the admin experience form: core details, moods, and cover photo.
 */
export default function ExperienceBasicStep({
  form,
  mode,
  initialData,
  categories,
  moods,
  optionsLoading,
  imageFile,
  preview,
  fileInput,
  onUpdate,
  onUpdateGovernorate,
  onUpdateCity,
  onSetImageUrl,
  onToggleMood,
  onChooseImage,
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <ExperienceField label="Experience name" required>
          <input
            data-autofocus
            required
            minLength={3}
            maxLength={100}
            value={form.name}
            onChange={onUpdate('name')}
            className={experienceInputClass}
            placeholder="e.g. Siwa Oasis Eco-Lodge & Springs"
          />
        </ExperienceField>

        <ExperienceField label="Governorate" required>
          <select required value={form.governorate} onChange={onUpdateGovernorate} className={experienceInputClass}>
            <option value="">Choose a governorate</option>
            {EGYPT_GOVERNORATES.map(({ name }) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </ExperienceField>

        <ExperienceField label="City / district (optional)">
          <select
            value={form.city}
            onChange={onUpdateCity}
            disabled={!form.governorate}
            className={`${experienceInputClass} disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <option value="">Governorate only</option>
            {form.city && !getGovernorate(form.governorate)?.cities.includes(form.city) && (
              <option value={form.city}>{form.city} (existing record)</option>
            )}
            {getGovernorate(form.governorate)?.cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </ExperienceField>

        <ExperienceField label="Price (EGP)" required>
          <input
            required
            min="0"
            type="number"
            value={form.price}
            onChange={onUpdate('price')}
            className={experienceInputClass}
            placeholder="0"
          />
        </ExperienceField>

        <ExperienceField label="Trip duration (days)" required>
          <input
            required
            min="1"
            step="1"
            type="number"
            value={form.durationDays}
            onChange={onUpdate('durationDays')}
            className={experienceInputClass}
            placeholder="e.g. 2"
          />
        </ExperienceField>

        <ExperienceField label="Category" required>
          <select required value={form.category} onChange={onUpdate('category')} className={experienceInputClass}>
            <option value="">Choose a category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </ExperienceField>

        <ExperienceField label="Image URL (optional when uploading)">
          <input
            type="url"
            value={imageFile ? '' : form.images?.[0] || ''}
            onChange={(e) => onSetImageUrl(e.target.value)}
            className={experienceInputClass}
            placeholder="https://…"
          />
        </ExperienceField>
      </div>

      {mode === 'edit' && !initialData.durationDays && initialData.durationUnit !== 'days' && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          This experience uses the previous hours-based duration. Enter its trip length in days to update it; the old value has not been converted automatically.
        </p>
      )}

      <ExperienceField label="Description" required>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={onUpdate('description')}
          className="w-full rounded-xl border border-line bg-cream p-3.5 text-sm text-body dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand"
          placeholder="Tell travelers what makes this voyage memorable and authentic…"
        />
      </ExperienceField>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink dark:text-warm-cream">
          Moods <span className="text-red-600">*</span>
        </legend>
        <p className="mb-3 text-xs text-muted">Choose one or more moods travelers can use to discover this experience.</p>
        <div className="flex flex-wrap gap-2">
          {moods.map((mood) => (
            <label
              key={mood}
              className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs transition ${
                form.moods.includes(mood)
                  ? 'border-nile-blue bg-nile-blue/10 text-nile-blue dark:text-white'
                  : 'border-line hover:bg-surface dark:border-white/10'
              }`}
            >
              <input type="checkbox" checked={form.moods.includes(mood)} onChange={() => onToggleMood(mood)} className="size-3.5 rounded text-nile-blue" />
              <span>{mood}</span>
            </label>
          ))}
        </div>
        {!optionsLoading && !moods.length && (
          <p className="mt-2 text-sm text-red-600">Mood options could not be loaded. Refresh the page.</p>
        )}
      </fieldset>

      <section className="space-y-2">
        <div>
          <p className="text-sm font-bold text-ink dark:text-warm-cream">
            Cover photo <span className="text-red-600">*</span>
          </p>
          <p className="mt-1 text-xs text-muted">A strong landscape image helps travelers recognize the experience.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {preview && <img src={preview} alt="Experience preview" className="h-28 w-full rounded-xl border border-line object-cover sm:w-44" />}
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onChooseImage} />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex min-h-24 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-surface p-4 text-xs font-semibold text-nile-blue transition hover:bg-accent-soft dark:border-white/20 dark:bg-nile-navy"
          >
            <ImagePlus className="size-5" />
            {imageFile ? `Selected: ${imageFile.name}` : 'Upload JPG, PNG, or WebP · max 5 MB'}
          </button>
        </div>
      </section>
    </div>
  );
}
