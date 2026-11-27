import { CheckCircle2, Circle, Clock, Edit2, Flag, MapPin, RotateCcw, Star } from 'lucide-react';

/**
 * Tab 1: Planned itinerary stops vs. actually visited stops with ratings, services, and actions.
 */
export default function TripPlacesTab({
  displayedPlaces,
  totalPlacesCount,
  unvisitedCount,
  visitedCount,
  placeFilter,
  setPlaceFilter,
  onOpenVisitModal,
  onUndoVisited,
  onReportPlace,
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15]">
            Planned Places vs. Actually Visited
          </h2>
          <p className="text-xs text-[#626053] mt-1">
            Every stop starts unvisited. Tap &quot;Mark as Visited&quot; to log what you did, exact amount paid, and rate the experience.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#F5EFE6] rounded-xl self-start sm:self-auto text-xs font-semibold">
          {[
            { id: 'all', label: `All (${totalPlacesCount})`, activeClass: 'bg-white text-[#1D1C15] shadow-2xs' },
            { id: 'unvisited', label: `Planned Only (${unvisitedCount})`, activeClass: 'bg-white text-[#1D1C15] shadow-2xs' },
            { id: 'visited', label: `Visited (${visitedCount})`, activeClass: 'bg-white text-[#006375] shadow-2xs' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setPlaceFilter(pill.id)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                placeFilter === pill.id ? pill.activeClass : 'text-[#888577] hover:text-[#1D1C15]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {displayedPlaces.map((place, idx) => (
          <div
            key={place.id || idx}
            className={`bg-[#FFFDF9] rounded-2xl border p-5 sm:p-6 shadow-xs transition-all ${
              place.visited ? 'border-emerald-300 ring-1 ring-emerald-200/60' : 'border-[#E7E2D7] hover:border-[#006375]/40'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                {place.photos && place.photos.length > 0 && (
                  <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-[#E7E2D7] shrink-0">
                    <img src={place.photos[0]} alt={place.name} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#E6F3F5] text-[#006375]">
                      {place.kind === 'venue' ? 'Venue' : `Stop ${String(place.order || idx + 1).padStart(2, '0')}`}
                    </span>

                    {place.visited ? (
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 size={13} className="text-emerald-600" />
                        <span>Actually Visited</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5EFE6] text-[#888577]">
                        <Circle size={11} />
                        <span>Planned (Not Visited)</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-serif font-bold text-[#1D1C15]">{place.name}</h3>
                  {place.experienceName && <p className="text-[11px] font-semibold text-[#006375]">{place.experienceName}</p>}

                  {place.address && (
                    <div className="flex items-center gap-1.5 text-xs text-[#626053]">
                      <MapPin size={13} className="text-[#006375] shrink-0" />
                      <span>{place.address}</span>
                    </div>
                  )}
                  {place.description && <p className="max-w-3xl text-xs leading-relaxed text-[#626053]">{place.description}</p>}
                  {place.mapUrl && (
                    <a href={place.mapUrl} target="_blank" rel="noreferrer" className="inline-flex text-xs font-semibold text-[#006375] hover:underline">
                      Open map
                    </a>
                  )}

                  {!!place.services?.length && (
                    <ul className="space-y-1.5 rounded-xl bg-white p-3 text-xs text-[#626053]">
                      {place.services.map((service) => (
                        <li key={service._id || service.name}>
                          <span className="font-semibold text-[#1D1C15]">{service.name}</span>
                          {service.description && <span>: {service.description}</span>}
                          {service.isIncluded === false && (
                            <span>
                              {' '}
                              · {Number(service.price || 0).toLocaleString()} {service.currency || 'EGP'}{' '}
                              {service.pricingType === 'per_person' ? 'per person' : 'per group'}
                            </span>
                          )}
                          {!!service.options?.length && (
                            <ul className="ml-4 mt-1 list-disc">
                              {service.options.map((option) => (
                                <li key={option._id || option.name}>
                                  {option.name}
                                  {option.isDefault ? ' (default)' : ''} · {Number(option.price || 0).toLocaleString()}{' '}
                                  {service.currency || 'EGP'}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {!!place.selectedServices?.length && (
                    <div className="rounded-xl border border-[#b7dce2] bg-[#edf8f9] p-3">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#006375]">Added to your trip</p>
                      <ul className="space-y-2 text-xs text-[#3e484c]">
                        {place.selectedServices.map((service, serviceIndex) => (
                          <li key={service._id || service.name || serviceIndex}>
                            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                              <span className="font-semibold text-[#1D1C15]">{service.name}</span>
                              {!service.selectedOptions?.length && (
                                <span className="font-semibold text-[#006375]">
                                  {Number(service.price || 0).toLocaleString()} {service.currency || 'EGP'}
                                  {service.pricingType === 'per_group' ? ' per group' : ' per person'}
                                </span>
                              )}
                            </div>
                            {!!service.selectedOptions?.length && (
                              <ul className="ml-4 mt-1 list-disc space-y-0.5">
                                {service.selectedOptions.map((option, optionIndex) => (
                                  <li key={option.id || option.name || optionIndex}>
                                    {option.name} · {Number(option.price || 0).toLocaleString()} {service.currency || 'EGP'}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(place.duration || place.timeSlot || Number(place.estimatedCost) > 0) && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#888577] pt-1">
                      {(place.duration || place.timeSlot) && (
                        <span className="flex items-center gap-1">
                          <Clock size={12} className="text-[#936C17]" />
                          {[place.duration, place.timeSlot].filter(Boolean).join(' · ')}
                        </span>
                      )}
                      {Number(place.estimatedCost) > 0 && (
                        <span>
                          Estimated Cost: <strong className="text-[#006375]">{Number(place.estimatedCost).toLocaleString()} EGP</strong>
                        </span>
                      )}
                    </div>
                  )}

                  {place.visited && (
                    <div className="mt-3 p-3 bg-white rounded-xl border border-emerald-100 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#936C17]">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={13}
                              className={star <= (place.rating || 5) ? 'fill-[#936C17] text-[#936C17]' : 'text-slate-300'}
                            />
                          ))}
                          <span className="text-xs font-bold text-[#1D1C15] ml-1">
                            {place.rating ? `${place.rating}.0 / 5.0` : '5.0'}
                          </span>
                        </div>

                        <span className="font-bold text-emerald-800">
                          Paid Amount: {place.paidAmount ? `${place.paidAmount.toLocaleString()} EGP` : '0 EGP'}
                        </span>
                      </div>

                      {place.whatDid && (
                        <p className="text-[#626053]">
                          <strong className="text-[#1D1C15]">What was done: </strong>
                          {place.whatDid}
                        </p>
                      )}

                      {place.review && (
                        <blockquote className="border-l-2 border-[#006375] pl-2.5 italic text-[#55534A] text-[11px]">
                          &quot;{place.review}&quot;
                        </blockquote>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E7E2D7]">
                {place.visited ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenVisitModal(place)}
                      className="px-4 py-2 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit2 size={13} />
                      <span>Edit Visit &amp; Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUndoVisited(place.id, place.name)}
                      className="px-3 py-1.5 bg-[#F5EFE6] hover:bg-rose-50 hover:text-rose-700 text-[#626053] text-xs font-medium rounded-xl transition-all cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw size={12} />
                      <span>Undo Visited</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenVisitModal(place)}
                    className="px-4 py-2.5 bg-[#006375] hover:bg-[#004d5b] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 size={15} />
                    <span>Mark as Visited</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onReportPlace(place.name)}
                  className="text-[11px] text-[#888577] hover:text-[#936C17] flex items-center gap-1 transition-colors cursor-pointer pt-1"
                  title={`Report inaccurate information or safety concern for ${place.name}`}
                >
                  <Flag size={11} className="text-[#936C17]" />
                  <span>Report Place Issue</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
