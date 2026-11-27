import { useEffect, useRef } from 'react';
import { Image, ImagePlus, LoaderCircle, RotateCcw } from 'lucide-react';
import { useAdminProfileCoverEditor } from '../../../hooks/admin/useAdminProfileCoverEditor';

export default function SettingsProfileCoverTab({ cover, onChange, saving, onUploadStateChange }) {
  const fileInputRef = useRef(null);
  const editor = useAdminProfileCoverEditor({ cover, onChange });

  useEffect(() => {
    onUploadStateChange?.(editor.uploading);
    return () => onUploadStateChange?.(false);
  }, [editor.uploading, onUploadStateChange]);

  return (
    <section className="space-y-5 rounded-2xl border border-line bg-white p-4 shadow-2xs sm:p-6">
      <header className="border-b border-line pb-4">
        <h2 className="text-base font-bold text-ink">Default Public Profile Cover</h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted">
          This cover appears on profiles where the member has not uploaded a personal cover. A member’s own cover always takes priority.
        </p>
      </header>

      <div className="space-y-4">
        <div className="relative aspect-[3/1] min-h-36 overflow-hidden rounded-2xl border border-line bg-surface">
          {editor.cover?.image ? (
            <img src={editor.cover.image} alt="Default public profile cover preview" className="size-full object-cover" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted">
              <Image aria-hidden="true" className="size-8" />
              <span className="text-xs">No default cover set</span>
            </div>
          )}
        </div>

        {editor.error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {editor.error}
          </p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          className="sr-only"
          aria-label="Upload default public profile cover"
          onChange={(event) => {
            editor.uploadCover(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving || editor.uploading}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-nile-blue px-4 text-xs font-semibold text-white transition hover:bg-nile-blue/90 disabled:cursor-wait disabled:opacity-60"
          >
            {editor.uploading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <ImagePlus aria-hidden="true" className="size-4" />}
            {editor.uploading ? 'Uploading cover…' : editor.cover?.image ? 'Replace default cover' : 'Upload default cover'}
          </button>
          {editor.cover?.image && (
            <button
              type="button"
              onClick={editor.clearCover}
              disabled={saving || editor.uploading}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-4 text-xs font-semibold text-ink transition hover:bg-surface disabled:opacity-50"
            >
              <RotateCcw aria-hidden="true" className="size-4" />Use city cover fallback
            </button>
          )}
        </div>
        <p className="text-[11px] leading-relaxed text-muted">Upload an image up to 25 MB. Save &amp; Apply to publish the new default cover.</p>
      </div>
    </section>
  );
}
