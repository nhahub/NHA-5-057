import { Link as LinkIcon, LoaderCircle, Trash2, Upload, X } from 'lucide-react';
import { AdminButton } from '../AdminModal';
import { MAX_STOP_IMAGES } from './experienceFormUtils';

/**
 * Stop gallery upload, URL entry, and caption editor.
 */
export default function StopGallerySection({
  images,
  disabled,
  uploadingImage,
  uploadError,
  showUrlInput,
  setShowUrlInput,
  manualUrlInput,
  setManualUrlInput,
  fileInputRef,
  onUploadImage,
  onAddImageUrl,
  onUpdateImageCaption,
  onRemoveImage,
}) {
  return (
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
            onChange={onUploadImage}
            className="hidden"
          />
          <button
            type="button"
            disabled={disabled || uploadingImage || images.length >= MAX_STOP_IMAGES}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-line bg-white hover:bg-surface text-ink text-xs font-semibold cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10 dark:text-warm-cream"
          >
            {uploadingImage ? (
              <><LoaderCircle className="size-3.5 animate-spin" />Uploading…</>
            ) : (
              <><Upload className="size-3.5" />Upload photo</>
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
          <AdminButton variant="primary" onClick={onAddImageUrl} className="h-8 text-xs">
            Add image
          </AdminButton>
          <button type="button" onClick={() => setShowUrlInput(false)} className="p-1 text-muted hover:text-ink cursor-pointer">
            <X className="size-4" />
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {images.map((img, imgIdx) => (
            <div key={img.url || imgIdx} className="p-2.5 rounded-xl border border-line bg-surface/50 dark:bg-black/20 space-y-2">
              <div className="relative h-28 w-full rounded-lg overflow-hidden bg-black/5">
                <img src={img.url} alt={img.caption || `Stop image #${imgIdx + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemoveImage(imgIdx)}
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
                onChange={(e) => onUpdateImageCaption(imgIdx, e.target.value)}
                className="h-7 w-full rounded-lg border border-line bg-white px-2 text-[11px] text-body dark:border-white/10 dark:bg-black/40 dark:text-warm-cream"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
