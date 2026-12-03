import { useEffect } from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import HeroSlideCard from './HeroSlideCard';
import { useAdminHeroEditor } from '../../../hooks/admin/useAdminHeroEditor';

const inputClass = 'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-nile-blue';

export default function SettingsHeroTab({ hero, onChange, saving, onUploadStateChange }) {
  const editor = useAdminHeroEditor({ hero, onChange });

  useEffect(() => {
    onUploadStateChange?.(Boolean(editor.uploadingSlideId));
    return () => onUploadStateChange?.(false);
  }, [editor.uploadingSlideId, onUploadStateChange]);

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-4 shadow-2xs sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">Homepage Hero Carousel</h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted">
            Manage the homepage images and the text shown over them. The current fade, automatic slide timing, arrows, and pagination animation stay active.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-[11px] font-semibold text-nile-blue">
          <Sparkles aria-hidden="true" className="size-3.5" />{editor.slides.length} / 10 slides
        </span>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Small eyebrow" value={hero?.eyebrow} onChange={(value) => editor.updateField('eyebrow', value)} placeholder="Authentic Egypt Travel Journal" />
        <TextField label="Main headline" value={hero?.headline} onChange={(value) => editor.updateField('headline', value)} placeholder="Don’t Just Visit Egypt." />
        <TextField label="Accent headline" value={hero?.accentHeadline} onChange={(value) => editor.updateField('accentHeadline', value)} placeholder="Live a Story." />
        <label className="space-y-1.5 text-xs font-semibold text-ink sm:col-span-2">
          Hero description
          <textarea value={hero?.description || ''} maxLength={500} rows={3} onChange={(event) => editor.updateField('description', event.target.value)} className={inputClass} placeholder="Describe the experience visitors will discover." />
        </label>
      </div>

      <div className="space-y-4 border-t border-line pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-ink">Hero images and captions</h3>
            <p className="mt-1 text-xs text-muted">Slide title and location appear in the small label over each image.</p>
          </div>
          <button
            type="button"
            onClick={editor.addSlide}
            disabled={saving || Boolean(editor.uploadingSlideId) || editor.slides.length >= 10}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-nile-blue px-3.5 text-xs font-semibold text-white transition hover:bg-nile-blue/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus aria-hidden="true" className="size-4" />Add slide
          </button>
        </div>

        {editor.error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {editor.error}
          </p>
        )}

        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          {editor.slides.map((slide, index) => (
            <HeroSlideCard
              key={slide.id}
              slide={slide}
              index={index}
              total={editor.slides.length}
              uploading={editor.uploadingSlideId === slide.id}
              disabled={saving || Boolean(editor.uploadingSlideId)}
              onUpdate={editor.updateSlide}
              onMove={editor.moveSlide}
              onRemove={editor.removeSlide}
              onUpload={editor.uploadSlideImage}
            />
          ))}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted">
        Upload JPEG, PNG, WebP, GIF, AVIF, HEIC, or HEIF images up to 25 MB. Removing or replacing a Cloudinary image takes effect after saving; images used by other parts of the site are retained.
      </p>
    </section>
  );
}

function TextField({ label, value, onChange, placeholder }) {
  return (
    <label className="space-y-1.5 text-xs font-semibold text-ink">
      {label}
      <input value={value || ''} maxLength={120} onChange={(event) => onChange(event.target.value)} className={inputClass} placeholder={placeholder} />
    </label>
  );
}
