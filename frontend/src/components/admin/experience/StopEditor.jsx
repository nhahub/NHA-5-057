import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, MapPin, Plus, RotateCcw, Trash2 } from 'lucide-react';
import ServiceEditor from './ServiceEditor';
import StopLocationSection from './StopLocationSection';
import StopGallerySection from './StopGallerySection';
import AdminModal, { AdminButton } from '../AdminModal';
import AdminMapPicker from '../AdminMapPicker';
import { MAX_SERVICES_PER_STOP } from './experienceFormUtils';
import { useStopEditor } from '../../../hooks/admin/useStopEditor';

/**
 * Editable itinerary stop card with location picker, gallery, and embedded services.
 */
export default function StopEditor({
  stop,
  index,
  totalStops,
  onChange,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  experienceGovernorate = '',
  experienceCity = '',
  disabled = false,
}) {
  const s = useStopEditor({ stop, onChange, experienceGovernorate, experienceCity, disabled });
  const isHidden = stop.isActive === false;

  return (
    <div
      className={`rounded-3xl border transition-all ${
        isHidden
          ? 'bg-zinc-50 border-zinc-200 opacity-70 dark:bg-black/20 dark:border-white/10'
          : 'bg-white border-line shadow-sm dark:bg-[#0f3a48] dark:border-white/10'
      }`}
    >
      {/* Stop Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-line dark:border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => s.setIsExpanded(!s.isExpanded)}
            className="p-1 rounded-xl hover:bg-surface text-ink dark:text-warm-cream cursor-pointer"
            aria-label={s.isExpanded ? 'Collapse stop' : 'Expand stop'}
            aria-expanded={s.isExpanded}
          >
            {s.isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
          <span className="font-bold text-xs uppercase tracking-wider text-gold-ink dark:text-egyptian-gold">
            Stop #{index + 1}
          </span>
          <h3 className="font-bold text-base text-ink truncate dark:text-warm-cream">
            {stop.name || 'Untitled stop'}
          </h3>

          {s.hasCoords ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold">
              <MapPin className="size-3" />Pinned
            </span>
          ) : (
            <span className="rounded-full bg-zinc-100 text-muted px-2 py-0.5 text-[10px] font-medium border border-line">
              No coordinates
            </span>
          )}

          <span className="rounded-full bg-surface text-muted px-2 py-0.5 text-[10px] font-semibold border border-line">
            {s.services.length} {s.services.length === 1 ? 'service' : 'services'}
          </span>

          {isHidden && (
            <span className="rounded-full bg-zinc-200 text-zinc-700 px-2.5 py-0.5 text-[10px] font-bold">
              Hidden / Inactive
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" disabled={disabled || index === 0} onClick={onMoveUp} title="Move stop earlier in itinerary" className="p-1.5 rounded-xl border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" disabled={disabled || index === totalStops - 1} onClick={onMoveDown} title="Move stop later in itinerary" className="p-1.5 rounded-xl border border-line bg-white hover:bg-surface text-muted disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10">
            <ArrowDown className="size-4" />
          </button>

          {isHidden ? (
            <button type="button" disabled={disabled} onClick={onToggleActive} className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer disabled:opacity-50">
              <RotateCcw className="size-3.5" />Restore stop
            </button>
          ) : (
            <button type="button" disabled={disabled} onClick={onToggleActive} className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted hover:text-danger hover:border-danger-bg cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10">
              <Trash2 className="size-3.5" />Hide stop
            </button>
          )}
        </div>
      </div>

      {/* Stop Card Body */}
      {s.isExpanded && (
        <div className="p-4 sm:p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-bold text-ink dark:text-warm-cream">
                Stop Name <span className="text-red-500">*</span>
                <input
                  type="text" required disabled={disabled} minLength={2} maxLength={100}
                  placeholder="e.g. Karnak Temple Sacred Lake"
                  value={stop.name || ''}
                  onChange={(e) => s.handleField('name', e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-cream px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
                />
              </label>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="font-bold text-ink dark:text-warm-cream">Short Name / Badge</label>
                <span className="text-[10px] text-muted">{(stop.shortName || '').length}/25</span>
              </div>
              <input
                type="text" disabled={disabled} maxLength={25} placeholder="e.g. Karnak Lake"
                value={stop.shortName || ''}
                onChange={(e) => s.handleField('shortName', e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-line bg-cream px-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
              />
            </div>
          </div>

          <label className="block font-bold text-ink dark:text-warm-cream">
            Stop Description
            <textarea
              rows={3} disabled={disabled} maxLength={2000}
              placeholder="Describe what visitors experience here, historical background, sights, and atmosphere…"
              value={stop.description || ''}
              onChange={(e) => s.handleField('description', e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-cream p-3 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream"
            />
          </label>

          <StopLocationSection
            stop={stop}
            selectedGovernorate={s.selectedGovernorate}
            selectedCity={s.selectedCity}
            hasCoords={s.hasCoords}
            disabled={disabled}
            onGovernorateChange={s.handleGovernorateChange}
            onCityChange={s.handleCityChange}
            onOpenMapModal={() => s.setMapModalOpen(true)}
            onClearCoords={() => s.handleCoordsChange(null)}
            onFieldChange={s.handleField}
          />

          <StopGallerySection
            images={s.images}
            disabled={disabled}
            uploadingImage={s.uploadingImage}
            uploadError={s.uploadError}
            showUrlInput={s.showUrlInput}
            setShowUrlInput={s.setShowUrlInput}
            manualUrlInput={s.manualUrlInput}
            setManualUrlInput={s.setManualUrlInput}
            fileInputRef={s.fileInputRef}
            onUploadImage={s.handleUploadImage}
            onAddImageUrl={s.handleAddImageUrl}
            onUpdateImageCaption={s.handleUpdateImageCaption}
            onRemoveImage={s.handleRemoveImage}
          />

          <div className="space-y-3 pt-3 border-t border-line/60 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-sm text-ink dark:text-warm-cream">Services, Inclusions & Extras</span>
                <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted border border-line">
                  {s.services.length} / {MAX_SERVICES_PER_STOP}
                </span>
              </div>
              <button
                type="button"
                disabled={disabled || s.services.length >= MAX_SERVICES_PER_STOP}
                onClick={s.handleAddService}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-nile-blue bg-nile-blue hover:bg-sidebar-active text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="size-3.5" />Add service
              </button>
            </div>

            {s.services.length === 0 ? (
              <p className="text-xs text-muted italic p-3 rounded-xl border border-dashed border-line bg-surface/40 text-center">
                No services defined for this stop yet. Click &ldquo;Add service&rdquo; to configure guides, transfers, tastings or equipment.
              </p>
            ) : (
              <div className="space-y-3">
                {s.services.map((srv, srvIdx) => (
                  <ServiceEditor
                    key={srv.clientId || srv._id || `srv-${srvIdx}`}
                    service={srv}
                    index={srvIdx}
                    totalServices={s.services.length}
                    onChange={(updated) => s.handleUpdateService(srvIdx, updated)}
                    onToggleActive={() => s.handleToggleServiceActive(srvIdx)}
                    onMoveUp={() => s.handleMoveService(srvIdx, -1)}
                    onMoveDown={() => s.handleMoveService(srvIdx, 1)}
                    disabled={disabled}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {s.mapModalOpen && (
        <AdminModal ariaLabel={`Pick coordinates for ${stop.name || 'Stop'}`} onClose={() => s.setMapModalOpen(false)}>
          <div className="space-y-4 rounded-3xl bg-white p-5 shadow-xl md:p-6 dark:bg-[#0f3a48]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">Itinerary Coordinates</p>
                <h3 className="mt-1 text-lg font-bold text-ink dark:text-warm-cream">
                  {stop.name ? `Location for "${stop.name}"` : 'Select stop location on map'}
                </h3>
              </div>
              <AdminButton onClick={() => s.setMapModalOpen(false)}>Close</AdminButton>
            </div>
            <AdminMapPicker value={stop.coordinates} onChange={s.handleCoordsChange} label="Stop pin location" governorate={s.selectedGovernorate} city={s.selectedCity} height="h-80" />
            <div className="flex justify-end pt-2 border-t border-line dark:border-white/10">
              <AdminButton variant="primary" onClick={() => s.setMapModalOpen(false)}>Confirm location</AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
