import { MapPin } from 'lucide-react';
import { AdminButton } from '../AdminModal';
import { EGYPT_GOVERNORATES, getGovernorate } from '../../../data/egyptLocations';

/**
 * Location & Traveler Customization settings grid for a single itinerary stop.
 */
export default function StopLocationSection({
  stop,
  selectedGovernorate,
  selectedCity,
  hasCoords,
  disabled,
  onGovernorateChange,
  onCityChange,
  onOpenMapModal,
  onClearCoords,
  onFieldChange,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="flex flex-col justify-between p-3.5 rounded-2xl border border-line bg-surface dark:bg-black/20 dark:border-white/10">
        <div>
          <span className="font-bold text-ink dark:text-warm-cream block">Stop Location on Map</span>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="text-[11px] font-semibold text-muted">
              Governorate
              <select
                disabled={disabled}
                value={selectedGovernorate}
                onChange={onGovernorateChange}
                className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
              >
                <option value="">Choose governorate</option>
                {EGYPT_GOVERNORATES.map(({ name }) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-semibold text-muted">
              City / district (optional)
              <select
                disabled={disabled || !selectedGovernorate}
                value={selectedCity}
                onChange={onCityChange}
                className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body disabled:opacity-50 dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
              >
                <option value="">Any location in governorate</option>
                {selectedCity && !getGovernorate(selectedGovernorate)?.cities.includes(selectedCity) && (
                  <option value={selectedCity}>{selectedCity} (existing record; governorate boundary)</option>
                )}
                {getGovernorate(selectedGovernorate)?.cities.map((locality) => (
                  <option key={locality} value={locality}>{locality}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            {hasCoords
              ? `Pinned at: ${stop.coordinates.lat.toFixed(4)}, ${stop.coordinates.lng.toFixed(4)}`
              : selectedCity
              ? `The map will only accept a point inside ${selectedCity}.`
              : selectedGovernorate
              ? `The map will only accept a point inside ${selectedGovernorate}.`
              : 'Choose a governorate to limit the map to this stop’s area.'}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <AdminButton
            variant={hasCoords ? 'secondary' : 'primary'}
            disabled={disabled}
            onClick={onOpenMapModal}
            className="h-8 text-xs"
          >
            <MapPin className="size-3.5" />
            {hasCoords ? 'Adjust coordinates' : 'Pick coordinates on map'}
          </AdminButton>
          {hasCoords && !disabled && (
            <button type="button" onClick={onClearCoords} className="text-[11px] text-danger hover:underline cursor-pointer">
              Clear
            </button>
          )}
        </div>

        <label className="mt-3 block text-[11px] font-semibold text-muted">
          Google Maps link (optional)
          <input
            type="url"
            value={stop.mapUrl || ''}
            onChange={(e) => onFieldChange('mapUrl', e.target.value)}
            placeholder="https://maps.google.com/..."
            disabled={disabled}
            className="mt-1 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-body disabled:opacity-50 dark:border-white/10 dark:bg-black/30 dark:text-warm-cream"
          />
        </label>
      </div>

      <div className="flex flex-col justify-between p-3.5 rounded-2xl border border-line bg-surface dark:bg-black/20 dark:border-white/10">
        <div>
          <span className="font-bold text-ink dark:text-warm-cream block">Traveler Customization</span>
          <p className="mt-1 text-[11px] text-muted">
            Allow travelers to request bespoke additions or custom requirements for this stop.
          </p>
        </div>
        <label className="mt-3 flex items-center gap-2 cursor-pointer font-semibold text-ink dark:text-warm-cream">
          <input
            type="checkbox"
            disabled={disabled}
            checked={stop.allowCustomRequest !== false}
            onChange={(e) => onFieldChange('allowCustomRequest', e.target.checked)}
            className="size-4 rounded text-nile-blue"
          />
          <span>Enable custom requests for this stop</span>
        </label>
      </div>
    </div>
  );
}
