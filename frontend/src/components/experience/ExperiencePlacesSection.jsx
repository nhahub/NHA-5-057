import { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import ExperienceStopDetailsModal from './ExperienceStopDetailsModal';

function PlaceCard({ place, title, heroImage, selectedServices, onSelectionChange, onSaveSelection }) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  return (
    <>
      <article className="group flex min-w-0 flex-col overflow-hidden rounded-[18px] border border-[#ede8dd] bg-white shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="relative h-[190px] w-full overflow-hidden bg-[#f3ede2]">
          <img
            src={place.image || heroImage}
            alt={place.name || title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = heroImage;
            }}
          />
          <span className="absolute left-3 top-3 rounded-full bg-[#1d1c15]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#f3ede2] backdrop-blur-xs">
            {place.label}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="[overflow-wrap:anywhere] text-[17px] font-bold leading-snug text-[#1d1c15]">{place.name}</h3>
          {place.description && (
            <p className="mt-2 line-clamp-3 [overflow-wrap:anywhere] text-[13px] leading-[21px] text-[#3e484c]">
              {place.description}
            </p>
          )}
          {place.address && (
            <div className="mt-3 flex items-start gap-1.5 text-xs text-[#6e797c]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#147d92]" />
              <span className="line-clamp-2 [overflow-wrap:anywhere]">{place.address}</span>
            </div>
          )}
          {place.services?.length > 0 && (
            <span className="mt-3 inline-flex w-fit rounded-full bg-[#e6f4f6] px-2.5 py-1 text-[11px] font-semibold text-[#006375]">
              {place.services.length} {place.services.length === 1 ? 'service' : 'services'} available
            </span>
          )}
          {selectedServices?.length > 0 && (
            <span className="mt-2 inline-flex w-fit rounded-full bg-[#fff4dc] px-2.5 py-1 text-[11px] font-semibold text-[#765400]">
              {selectedServices.length} {selectedServices.length === 1 ? 'service' : 'services'} selected
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsDetailsOpen(true)}
            className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f3ede2] px-4 py-2.5 text-[13px] font-semibold text-[#147d92] transition hover:bg-[#147d92] hover:text-white sm:mt-5"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </article>

      {isDetailsOpen && (
        <ExperienceStopDetailsModal
          place={place}
          onClose={() => setIsDetailsOpen(false)}
          initialSelectedServices={selectedServices}
          onSelectionChange={onSelectionChange}
          onSaveSelection={onSaveSelection}
        />
      )}
    </>
  );
}

/** Section 04: Curated itinerary stops and legacy venues for an experience. */
export default function ExperiencePlacesSection({
  includedItems,
  title,
  heroImage,
  selectedServicesByStop,
  onSelectionChange,
  onSaveSelection,
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-2 border-b border-[#ede8dd] pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[12px] font-bold uppercase tracking-widest text-[#936c17]">WHAT&apos;S INCLUDED</span>
          <h2 className="mt-1 text-[26px] font-semibold tracking-tight text-[#1d1c15] md:text-[32px]">
            Curated Places &amp; Stops
          </h2>
        </div>
        <span className="text-[13px] font-medium text-[#6e797c]">Featured itinerary stops and services included in this experience</span>
      </div>

      {includedItems.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-[#d8d1c4] bg-white/70 p-8 text-center">
          <p className="text-sm font-semibold text-[#1d1c15]">No specific stops have been added yet</p>
          <p className="mt-1 text-xs text-[#6e797c]">This experience has not published individual itinerary stops yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {includedItems.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              title={title}
              heroImage={heroImage}
              selectedServices={selectedServicesByStop?.[String(place.id)] || []}
              onSelectionChange={onSelectionChange}
              onSaveSelection={onSaveSelection}
            />
          ))}
        </div>
      )}
    </section>
  );
}
