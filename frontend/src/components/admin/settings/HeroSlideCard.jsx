import { useRef } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';

const fieldClass = 'min-w-0 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-xs text-ink outline-none focus:border-nile-blue';

export default function HeroSlideCard({
  slide,
  index,
  total,
  uploading,
  disabled,
  onUpdate,
  onMove,
  onRemove,
  onUpload,
}) {
  const fileInputRef = useRef(null);

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="relative aspect-video bg-surface">
        {slide.image ? (
          <img src={slide.image} alt={slide.alt || ''} className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted">
            <ImagePlus aria-hidden="true" className="size-8" />
            <span className="text-xs">Choose an image for this slide</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white">
          Slide {index + 1}
        </span>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-3 text-xs font-semibold text-ink transition hover:bg-surface disabled:cursor-wait disabled:opacity-60"
          >
            {uploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <ImagePlus aria-hidden="true" className="size-4 text-nile-blue" />}
            {uploading ? 'Uploading image…' : slide.image ? 'Replace image' : 'Upload image'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,.avif,.heic,.heif"
            className="sr-only"
            aria-label={`Upload image for hero slide ${index + 1}`}
            onChange={(event) => {
              onUpload(slide.id, event.target.files?.[0]);
              event.target.value = '';
            }}
          />

          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onMove(slide.id, -1)} disabled={disabled || index === 0} aria-label={`Move slide ${index + 1} up`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink disabled:opacity-40">
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
            <button type="button" onClick={() => onMove(slide.id, 1)} disabled={disabled || index === total - 1} aria-label={`Move slide ${index + 1} down`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink disabled:opacity-40">
              <ArrowDown aria-hidden="true" className="size-4" />
            </button>
            <button type="button" onClick={() => onRemove(slide.id)} disabled={disabled || total <= 1} aria-label={`Remove slide ${index + 1}`} title={total <= 1 ? 'Keep at least one hero slide' : 'Remove slide'} className="grid size-9 place-items-center rounded-lg text-danger hover:bg-danger-bg disabled:opacity-40">
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Slide title
          <input value={slide.title || ''} maxLength={120} onChange={(event) => onUpdate(slide.id, { title: event.target.value })} className={fieldClass} placeholder="Nile Felucca at Sunset" />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Location
          <input value={slide.location || ''} maxLength={120} onChange={(event) => onUpdate(slide.id, { location: event.target.value })} className={fieldClass} placeholder="Aswan & Nile Valley" />
        </label>

        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          Image description (alt text)
          <input value={slide.alt || ''} maxLength={240} onChange={(event) => onUpdate(slide.id, { alt: event.target.value })} className={fieldClass} placeholder="Describe the scene for screen readers" />
        </label>
      </div>
    </article>
  );
}
