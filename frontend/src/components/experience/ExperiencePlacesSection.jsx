import { MapPin, ExternalLink } from 'lucide-react';

/**
 * Section 04: Displays curated itinerary stops (or legacy venues), their photos, services, and options.
 */
export default function ExperiencePlacesSection({ includedItems, title, heroImage }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#ede8dd] pb-4 gap-2">
        <div>
          <span className="text-[#936c17] text-[12px] font-bold tracking-widest uppercase">
            WHAT&apos;S INCLUDED
          </span>
          <h2 className="text-[#1d1c15] text-[26px] md:text-[32px] font-semibold tracking-tight mt-1">
            Curated Places &amp; Stops
          </h2>
        </div>
        <span className="text-[#6e797c] text-[13px] font-medium">
          Featured itinerary stops and services included in this experience
        </span>
      </div>

      {includedItems.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-[#d8d1c4] bg-white/70 p-8 text-center">
          <p className="font-semibold text-sm text-[#1d1c15]">No specific stops have been added yet</p>
          <p className="mt-1 text-xs text-[#6e797c]">
            This experience has not published individual itinerary stops yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {includedItems.map((place) => (
            <div
              key={place.id}
              className="group bg-white rounded-[18px] overflow-hidden border border-[#ede8dd] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Stop Cover Photo */}
                <div className="relative h-[190px] w-full overflow-hidden bg-[#f3ede2]">
                  <img
                    src={place.image || heroImage}
                    alt={place.name || title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = heroImage;
                    }}
                  />
                  <div className="absolute top-3 left-3 bg-[#1d1c15]/75 backdrop-blur-xs text-[#f3ede2] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full">
                    {place.label}
                  </div>
                </div>

                {/* Stop Info & Services */}
                <div className="p-5 flex flex-col gap-2">
                  <h4 className="[overflow-wrap:anywhere] text-[#1d1c15] text-[17px] font-bold leading-snug">
                    {place.name}
                  </h4>
                  {place.description && (
                    <p className="[overflow-wrap:anywhere] text-[#3e484c] text-[13px] leading-[21px] line-clamp-3">
                      {place.description}
                    </p>
                  )}
                  {place.address && (
                    <div className="flex items-start gap-1.5 text-[#6e797c] text-[12px] mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#147d92] shrink-0 mt-0.5" />
                      <span className="[overflow-wrap:anywhere] line-clamp-2">{place.address}</span>
                    </div>
                  )}
                  {place.allowCustomRequest && (
                    <div className="mt-1">
                      <span className="inline-flex items-center rounded-full bg-[#e6f4f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#006375]">
                        Custom traveler requests available
                      </span>
                    </div>
                  )}
                  {place.images?.length > 1 && (
                    <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                      {place.images.slice(1, 5).map((imgUrl, imgIdx) => (
                        <img
                          key={imgIdx}
                          src={imgUrl}
                          alt={`${place.name} ${imgIdx + 2}`}
                          loading="lazy"
                          className="h-12 w-16 shrink-0 rounded-lg object-cover border border-[#ede8dd]"
                        />
                      ))}
                    </div>
                  )}

                  {place.services?.length > 0 && (
                    <div className="mt-2 border-t border-[#ede8dd] pt-3">
                      <h5 className="text-xs font-bold uppercase tracking-wide text-[#765400]">
                        Services at this stop
                      </h5>
                      <ul className="mt-2 space-y-2">
                        {place.services.map((service) => {
                          const serviceImg = service.image?.url || service.image || '';
                          return (
                            <li key={service._id || service.name} className="min-w-0 rounded-lg bg-[#f9f3e8] px-3 py-2">
                              <div className="flex items-start gap-2.5">
                                {serviceImg && (
                                  <img
                                    src={serviceImg}
                                    alt={service.name}
                                    loading="lazy"
                                    className="h-10 w-10 shrink-0 rounded-md object-cover border border-[#ede8dd]"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="[overflow-wrap:anywhere] text-sm font-semibold text-[#1d1c15]">
                                      {service.name}
                                    </span>
                                    <span className="shrink-0 text-[11px] font-semibold text-[#147d92]">
                                      {service.isIncluded !== false
                                        ? 'Included'
                                        : `${Number(service.price || 0).toLocaleString()} ${service.currency || 'EGP'}${service.pricingType === 'flat' ? ' (Flat)' : ' / person'}`}
                                    </span>
                                  </div>
                                  {service.category && (
                                    <span className="mt-0.5 inline-block text-[10px] font-medium uppercase tracking-wide text-[#765400]">
                                      {service.category}
                                    </span>
                                  )}
                                  {service.description && (
                                    <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere] text-xs leading-relaxed text-[#6e797c]">
                                      {service.description}
                                    </p>
                                  )}
                                  {service.options?.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap gap-1">
                                      {service.options.map((option, optIdx) => (
                                        <span
                                          key={option._id || option.name || optIdx}
                                          className="inline-flex items-center rounded-md bg-white/80 px-2 py-0.5 text-[10.5px] font-medium text-[#3e484c] border border-[#e7e2d7]"
                                        >
                                          {option.name}
                                          {Number(option.price) > 0 ? ` (+${Number(option.price).toLocaleString()} EGP)` : ''}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Google Maps Link */}
              <div className="px-5 pb-5 pt-3 border-t border-[#f3ede2]">
                <a
                  href={place.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#f3ede2] hover:bg-[#147d92] text-[#147d92] hover:text-white font-semibold text-[13px] transition-all border border-[#ede8dd] hover:border-transparent group-hover:bg-[#147d92] group-hover:text-white shadow-xs"
                >
                  <MapPin className="w-4 h-4" />
                  <span>View on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
