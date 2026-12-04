import { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, LoaderCircle, MapPin, X } from 'lucide-react';
import { getSelectedServiceTotal } from '../../utils/experiencePricing';

function formatServicePrice(service) {
  const hasConfiguredPrice = Number(service.price) > 0;
  if (service.isIncluded !== false && !hasConfiguredPrice) return 'Included';

  const price = Number(service.price || 0).toLocaleString();
  const unit = service.pricingType === 'per_group' ? ' / group' : ' / person';
  return `${price} ${service.currency || 'EGP'}${unit}`;
}

function getSelectionKey(services = []) {
  return JSON.stringify(services
    .map((service) => ({
      id: String(service._id || service.name),
      quantity: service.pricingType === 'per_group' ? 1 : Number.parseInt(service.quantity, 10) || 1,
      options: (service.selectedOptions || [])
        .map((option) => String(option.id || option._id || option.name))
        .sort(),
    }))
    .sort((first, second) => first.id.localeCompare(second.id)));
}

function ServiceCard({ service, selected, selectedOptions, onToggleService, onToggleOption, onQuantityChange }) {
  const serviceImg = service.image?.url || service.image || '';
  const activeOptions = (service.options || []).filter((option) => option.isActive !== false);
  // A configured positive price is treated as a paid add-on even if older admin data
  // still has the default `isIncluded: true` flag set.
  const isPaid = service.isIncluded === false || Number(service.price) > 0;
  const hasPaidOptions = activeOptions.some((option) => Number(option.price) > 0);

  return (
    <li className="min-w-0 rounded-xl bg-[#f9f3e8] p-3">
      <div className="flex items-start gap-3">
        {serviceImg && (
          <img src={serviceImg} alt={service.name || 'Service'} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg border border-[#ede8dd] object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <span className="[overflow-wrap:anywhere] text-sm font-semibold text-[#1d1c15]">{service.name}</span>
            <span className="shrink-0 text-xs font-semibold text-[#006375]">
              {hasPaidOptions ? 'Choose an option' : formatServicePrice(service)}
            </span>
          </div>
          {service.category && (
            <span className="mt-1 inline-block text-[10px] font-medium uppercase tracking-wide text-[#765400]">{service.category}</span>
          )}
          {service.description && (
            <p className="mt-1 [overflow-wrap:anywhere] text-xs leading-relaxed text-[#5E6B6E]">{service.description}</p>
          )}
          {activeOptions.length > 0 && (
            <ul className="mt-2 space-y-1 border-t border-[#e7e2d7] pt-2">
              {activeOptions.map((option, index) => (
                <li key={option._id || option.name || index} className="flex flex-wrap justify-between gap-x-3 text-xs text-[#3e484c]">
                  {hasPaidOptions ? (
                    <label className="flex w-full cursor-pointer items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedOptions.includes(String(option._id || option.name || index))}
                          onChange={() => onToggleOption(service, option, index)}
                          className="h-4 w-4 shrink-0 accent-[#006375]"
                        />
                        <span className="[overflow-wrap:anywhere]">{option.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold">{Number(option.price || 0).toLocaleString()} {service.currency || 'EGP'}</span>
                    </label>
                  ) : (
                    <>
                      <span className="[overflow-wrap:anywhere]">{option.name}</span>
                      <span className="font-semibold">{Number(option.price || 0).toLocaleString()} {service.currency || 'EGP'}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          {(isPaid && !hasPaidOptions || selected && service.pricingType !== 'per_group') && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e2d7] pt-3">
              {isPaid && !hasPaidOptions && (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#006375]">
                  <input type="checkbox" checked={selected} onChange={() => onToggleService(service)} className="h-4 w-4 accent-[#006375]" />
                  Select this service
                </label>
              )}
              {selected && service.pricingType !== 'per_group' && (
                <div className="service-selection-reveal ml-auto flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-2 rounded-lg border border-[#e7e2d7] bg-white px-2 py-1">
                    <input
                      type="number"
                      min="1"
                      max="99"
                      step="1"
                      value={service.quantity || 1}
                      onChange={(event) => onQuantityChange(service, event.target.value)}
                      className="w-12 border-0 bg-transparent p-0 text-center text-sm font-semibold text-[#1d1c15] outline-none focus:ring-0"
                      aria-label={`Number of people for ${service.name}`}
                    />
                    <span className="text-[11px] text-[#5E6B6E]">
                      {Number(service.quantity || 1) === 1 ? 'person' : 'people'}
                    </span>
                  </div>
                  <p className="rounded-full bg-[#e6f4f6] px-2.5 py-1 text-[10px] font-bold text-[#006375]">
                    Total {getSelectedServiceTotal(service).toLocaleString()} {service.currency || 'EGP'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default function ExperienceStopDetailsModal({ stop, onClose, initialSelectedServices = [], onSaveSelection }) {
  const [selectedByService, setSelectedByService] = useState(() => Object.fromEntries(
    initialSelectedServices.map((service) => [String(service._id || service.name), service]),
  ));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const selectedServices = useMemo(() => Object.values(selectedByService).filter(Boolean), [selectedByService]);
  const hasChanges = getSelectionKey(selectedServices) !== getSelectionKey(initialSelectedServices);
  const hasSelectablePaidServices = stop.services?.some((service) =>
    service.isIncluded === false
    || Number(service.price) > 0
    || service.options?.some((option) => option.isActive !== false && Number(option.price) > 0),
  );

  const commitSelection = (next) => {
    setSelectedByService(next);
  };

  const toggleService = (service) => {
    const serviceId = String(service._id || service.name);
    const next = { ...selectedByService };
    if (next[serviceId]) delete next[serviceId];
    else next[serviceId] = { ...service, quantity: 1, selectedOptions: [] };
    commitSelection(next);
  };

  const toggleOption = (service, option, index) => {
    const serviceId = String(service._id || service.name);
    const optionId = String(option._id || option.name || index);
    const existing = selectedByService[serviceId] || { ...service, quantity: 1, selectedOptions: [] };
    const options = existing.selectedOptions || [];
    const hasOption = options.some((selected) => selected.id === optionId);
    const selectedOptions = hasOption
      ? options.filter((selected) => selected.id !== optionId)
      : [...options, { id: optionId, name: option.name, price: Number(option.price) || 0 }];
    const next = { ...selectedByService };
    if (selectedOptions.length) next[serviceId] = { ...existing, selectedOptions };
    else delete next[serviceId];
    commitSelection(next);
  };

  const changeQuantity = (service, value) => {
    const serviceId = String(service._id || service.name);
    const parsed = Number.parseInt(value, 10);
    const quantity = Math.min(99, Math.max(1, Number.isFinite(parsed) ? parsed : 1));
    const next = { ...selectedByService, [serviceId]: { ...selectedByService[serviceId], quantity } };
    commitSelection(next);
  };

  const handleAddServices = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const saved = await onSaveSelection?.({ stopId: stop.id, services: selectedServices });
      if (saved === false) setSaveError('Could not save these services for this experience. Please try again.');
      else onClose();
    } catch (error) {
      setSaveError(error.message || 'Could not save these services for this experience. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#1d1c15]/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <style>{`
        @keyframes service-selection-reveal {
          from { opacity: 0; filter: blur(7px); transform: translateY(5px); }
          to { opacity: 1; filter: blur(0); transform: translateY(0); }
        }
        .service-selection-reveal { animation: service-selection-reveal 360ms cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .service-selection-reveal { animation-duration: 1ms; }
        }
      `}</style>
      <section role="dialog" aria-modal="true" aria-labelledby="stop-details-title" className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        {stop.image && (
          <div className="relative h-44 shrink-0 bg-[#f3ede2] sm:h-52">
            <img src={stop.image} alt={stop.name || 'Stop'} className="h-full w-full object-cover" />
            <span className="absolute left-4 top-4 rounded-full bg-[#1d1c15]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#f3ede2]">{stop.label}</span>
          </div>
        )}

        <header className="flex items-start justify-between gap-4 border-b border-[#ede8dd] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#765400]">Stop details</span>
            <h3 id="stop-details-title" className="mt-1 [overflow-wrap:anywhere] text-xl font-bold text-[#1d1c15]">{stop.name}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close stop details" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#ede8dd] text-[#3e484c] transition hover:bg-[#f3ede2]">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
          {stop.description && (
            <section>
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#765400]">About this stop</h4>
              <p className="mt-1.5 whitespace-pre-line [overflow-wrap:anywhere] text-sm leading-6 text-[#3e484c]">{stop.description}</p>
            </section>
          )}
          {stop.address && (
            <div className="flex items-start gap-2 rounded-xl bg-[#f9f3e8] p-3 text-sm text-[#3e484c]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#006375]" />
              <span className="[overflow-wrap:anywhere]">{stop.address}</span>
            </div>
          )}
          {stop.allowCustomRequest && (
            <span className="inline-flex rounded-full bg-[#e6f4f6] px-3 py-1 text-xs font-semibold text-[#006375]">Custom traveler requests available</span>
          )}
          {stop.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {stop.images.slice(1).map((image, index) => (
                <img key={`${image}-${index}`} src={image} alt={`${stop.name} ${index + 2}`} loading="lazy" className="h-16 w-24 shrink-0 rounded-lg border border-[#ede8dd] object-cover" />
              ))}
            </div>
          )}
          {stop.services?.length > 0 && (
            <section className="border-t border-[#ede8dd] pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#765400]">Services at this stop</h4>
              <ul className="mt-3 space-y-2.5">
                {stop.services.map((service, index) => {
                  const serviceId = String(service._id || service.name);
                  const selectedService = selectedByService[serviceId];
                  return (
                    <ServiceCard
                      key={serviceId || index}
                      service={selectedService ? { ...service, ...selectedService } : service}
                      selected={Boolean(selectedService)}
                      selectedOptions={(selectedService?.selectedOptions || []).map((option) => option.id)}
                      onToggleService={toggleService}
                      onToggleOption={toggleOption}
                      onQuantityChange={changeQuantity}
                    />
                  );
                })}
              </ul>
              {hasSelectablePaidServices && (
                <p className="mt-2 text-[11px] text-[#5E6B6E]">Choose any paid services or upgrades to add them to your trip.</p>
              )}
            </section>
          )}
          {!stop.description && !stop.address && !stop.services?.length && (
            <p className="text-sm text-[#5E6B6E]">More information for this stop has not been added yet.</p>
          )}
        </div>

        {hasSelectablePaidServices && (
          <div className="shrink-0 border-t border-[#ede8dd] bg-[#fffdf9] px-5 py-3 sm:px-6">
            {saveError && <p role="alert" className="mb-2 text-xs font-medium text-red-700">{saveError}</p>}
            <button
              type="button"
              disabled={saving || !hasChanges}
              onClick={handleAddServices}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#006375] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#004d5b] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              <span
                key={`${selectedServices.length}-${hasChanges}-${saving}`}
                className="transition-opacity duration-200"
              >
                {saving
                  ? 'Saving selection…'
                    : !hasChanges
                      ? 'Save selected services'
                      : selectedServices.length > 0
                        ? `Save ${selectedServices.length} selected ${selectedServices.length === 1 ? 'service' : 'services'}`
                        : 'Change selected services'}
              </span>
            </button>
          </div>
        )}

        {stop.mapUrl && (
          <div className="shrink-0 border-t border-[#ede8dd] bg-white px-5 py-4 sm:px-6">
            <a href={stop.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#ede8dd] bg-[#f3ede2] px-4 py-2.5 text-sm font-semibold text-[#006375] transition hover:border-transparent hover:bg-[#006375] hover:text-white">
              <MapPin className="h-4 w-4" />
              <span>View on Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
