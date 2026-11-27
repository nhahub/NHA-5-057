import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, HelpCircle, LoaderCircle, RotateCcw, Trash2, Upload } from 'lucide-react';
import ServiceOptionsSection from './ServiceOptionsSection';
import { useServiceEditor } from '../../../hooks/admin/useServiceEditor';

const SERVICE_CATEGORIES = [
  'General', 'Transport', 'Guided Tour', 'Culinary & Dining', 'Admissions & Tickets',
  'Equipment & Gear', 'Wellness & Spa', 'Accommodation', 'Special Access',
];

/**
 * Editable service card inside a stop (pricing, category, photo, and options).
 */
export default function ServiceEditor({
  service,
  index,
  totalServices,
  onChange,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  disabled = false,
}) {
  const {
    isExpanded,
    setIsExpanded,
    uploadingImage,
    uploadError,
    fileInputRef,
    options,
    hasOptions,
    handleField,
    handleAddOption,
    handleUpdateOption,
    handleToggleOptionActive,
    handleSetDefaultOption,
    handleUploadImage,
    handleRemoveImage,
  } = useServiceEditor({ service, onChange, disabled });
  const isHidden = service.isActive === false;
  const isIncluded = service.isIncluded !== false && Number(service.price || 0) <= 0;

  return (
    <div
      className={`rounded-2xl border transition-all ${
        isHidden
          ? 'bg-zinc-50 border-zinc-200 opacity-70 dark:bg-black/20 dark:border-white/10'
          : 'bg-cream/40 border-line shadow-2xs dark:bg-nile-navy/60 dark:border-white/10'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-3.5 border-b border-line/60 dark:border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg hover:bg-surface text-ink dark:text-warm-cream cursor-pointer"
            aria-label={isExpanded ? 'Collapse service' : 'Expand service'}
            aria-expanded={isExpanded}
          >
            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
          <span className="font-bold text-xs text-muted">Service #{index + 1}</span>
          <span className="font-bold text-sm text-ink truncate dark:text-warm-cream">
            {service.name || 'Untitled service'}
          </span>
          {isIncluded ? (
            <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
              Included
            </span>
          ) : (
            <span className="rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 text-[10px] font-bold">
              Extra charge ({hasOptions ? 'By option' : `${service.price || 0} EGP`})
            </span>
          )}
          {isHidden && (
            <span className="rounded-full bg-zinc-200 text-zinc-700 px-2 py-0.5 text-[10px] font-bold">Hidden</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button type="button" disabled={disabled || index === 0} onClick={onMoveUp} title="Move service up" className="p-1.5 rounded-lg border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10">
            <ArrowUp className="size-3.5" />
          </button>
          <button type="button" disabled={disabled || index === totalServices - 1} onClick={onMoveDown} title="Move service down" className="p-1.5 rounded-lg border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10">
            <ArrowDown className="size-3.5" />
          </button>

          {isHidden ? (
            <button type="button" disabled={disabled} onClick={onToggleActive} className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer disabled:opacity-50">
              <RotateCcw className="size-3" />Restore
            </button>
          ) : (
            <button type="button" disabled={disabled} onClick={onToggleActive} className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-muted hover:text-danger hover:border-danger-bg cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10">
              <Trash2 className="size-3" />Hide
            </button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="p-3.5 sm:p-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="block font-semibold text-ink dark:text-warm-cream">
              Service Name <span className="text-red-500">*</span>
              <input
                type="text" required disabled={disabled} minLength={2} maxLength={100}
                placeholder="e.g. Camel Trek, Felucca Sail"
                value={service.name || ''}
                onChange={(e) => handleField('name', e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-line bg-white px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
              />
            </label>

            <label className="block font-semibold text-ink dark:text-warm-cream">
              Category
              <input
                type="text" list="service-categories-list" disabled={disabled} maxLength={50} placeholder="General"
                value={service.category || 'General'}
                onChange={(e) => handleField('category', e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-line bg-white px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
              />
              <datalist id="service-categories-list">
                {SERVICE_CATEGORIES.map((c) => <option key={c} value={c} />)}
              </datalist>
            </label>

            <label className="block font-semibold text-ink dark:text-warm-cream">
              Pricing Structure
              <select
                disabled={disabled}
                value={service.pricingType || 'per_person'}
                onChange={(e) => handleField('pricingType', e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-line bg-white px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
              >
                <option value="per_person">Per person</option>
                <option value="per_group">Per group</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="flex items-center gap-2 p-2.5 rounded-xl border border-line bg-white dark:bg-black/20 dark:border-white/10">
              <input
                type="checkbox"
                id={`isIncluded-${service.clientId || service._id}`}
                disabled={disabled}
                checked={isIncluded}
                onChange={(e) => handleField('isIncluded', e.target.checked)}
                className="size-4 rounded text-nile-blue"
              />
              <label htmlFor={`isIncluded-${service.clientId || service._id}`} className="font-semibold text-ink dark:text-warm-cream cursor-pointer">
                Included in the base experience price
              </label>
            </div>

            <div className="p-2.5 rounded-xl border border-line bg-white dark:bg-black/20 dark:border-white/10">
              <label className="block font-semibold text-ink dark:text-warm-cream">
                Base Price {hasOptions ? '(Controlled by options)' : '(EGP)'}
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="number" min="0" disabled={disabled || hasOptions} placeholder="0"
                    value={hasOptions ? 0 : service.price || 0}
                    onChange={(e) => handleField('price', Math.max(0, Number(e.target.value) || 0))}
                    className="h-8 flex-1 rounded-lg border border-line bg-cream px-2.5 text-xs text-body disabled:opacity-60 dark:border-white/10 dark:bg-black/40 dark:text-warm-cream"
                  />
                  <span className="font-bold text-muted">EGP</span>
                </div>
              </label>
              {hasOptions && (
                <p className="mt-1.5 flex items-center gap-1 text-[11px] text-nile-blue font-medium">
                  <HelpCircle className="size-3 shrink-0" />
                  Options are configured; each option defines its own charge (service base price is 0).
                </p>
              )}
            </div>
          </div>

          <label className="block font-semibold text-ink dark:text-warm-cream">
            Service Description (optional, max 1000 chars)
            <textarea
              rows={2} disabled={disabled} maxLength={1000}
              placeholder="Provide context on what this service entails, timing, or safety notes…"
              value={service.description || ''}
              onChange={(e) => handleField('description', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-white p-2.5 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
            />
          </label>

          <div className="space-y-2">
            <span className="block font-semibold text-ink dark:text-warm-cream">Service Photo (optional)</span>
            <div className="flex flex-wrap items-center gap-3">
              {service.image?.url ? (
                <div className="relative group">
                  <img src={service.image.url} alt={service.name || 'Service preview'} className="h-16 w-24 object-cover rounded-xl border border-line shadow-2xs" />
                  <button type="button" disabled={disabled} onClick={handleRemoveImage} title="Remove image" className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-danger text-white shadow-xs hover:bg-red-700 cursor-pointer">
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || uploadingImage} onChange={handleUploadImage} className="hidden" />
                  <button type="button" disabled={disabled || uploadingImage} onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-line bg-white hover:bg-surface text-ink text-xs font-semibold cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10 dark:text-warm-cream">
                    {uploadingImage ? <><LoaderCircle className="size-3.5 animate-spin" />Uploading…</> : <><Upload className="size-3.5" />Upload photo</>}
                  </button>
                </div>
              )}
            </div>
            {uploadError && <p className="text-[11px] text-danger font-medium">{uploadError}</p>}
          </div>

          <ServiceOptionsSection
            options={options}
            disabled={disabled}
            onAddOption={handleAddOption}
            onUpdateOption={handleUpdateOption}
            onToggleOptionActive={handleToggleOptionActive}
            onSetDefaultOption={handleSetDefaultOption}
          />
        </div>
      )}
    </div>
  );
}
