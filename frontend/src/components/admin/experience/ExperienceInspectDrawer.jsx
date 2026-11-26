import { ExternalLink } from 'lucide-react';
import AdminDrawer from '../AdminDrawer';
import StatusBadge from '../StatusBadge';
import { formatExperienceDuration } from '../../../utils/experienceDuration';

/**
 * Slide-over inspection drawer showing full experience details, coordinates, stops, and services.
 */
export default function ExperienceInspectDrawer({ viewing, onClose }) {
  return (
    <AdminDrawer open={Boolean(viewing)} title={viewing?.name} onClose={onClose}>
      {viewing && (
        <div className="space-y-4 text-xs">
          <img
            src={viewing.images?.[0] || '/images/admin/cairo.png'}
            alt={viewing.name}
            className="h-44 w-full rounded-2xl object-cover border border-line shadow-xs"
          />
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={viewing.isActive ? 'Active' : 'Inactive'} />
            <span className="text-muted font-bold text-sm">
              {Number(viewing.price || 0).toLocaleString()} EGP
            </span>
          </div>

          <div className="space-y-1 rounded-xl bg-surface p-3 border border-line">
            <p className="font-bold text-ink text-sm">{viewing.location}</p>
            <p className="text-muted">
              Category: <span className="font-semibold text-ink">{viewing.category}</span> · Duration:{' '}
              <span className="font-semibold text-ink">{formatExperienceDuration(viewing)}</span>
            </p>
            <p className="text-muted">
              Topography Map Label:{' '}
              <span className="font-bold text-nile-blue">
                &ldquo;
                {viewing.mapLabel ||
                  viewing.mapLabelDisplay ||
                  viewing.city ||
                  viewing.governorate ||
                  viewing.name?.split(/\s+/).slice(0, 2).join(' ') ||
                  '—'}
                &rdquo;
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-line p-3 space-y-1.5">
            <span className="font-bold text-ink block">Topography Location</span>
            {viewing.coordinates?.lat != null && viewing.coordinates?.lng != null ? (
              <div className="flex items-center justify-between">
                <span className="text-muted font-mono text-[11px]">
                  Lat: {viewing.coordinates.lat.toFixed(5)}, Lng: {viewing.coordinates.lng.toFixed(5)}
                </span>
                <a
                  href={`https://www.google.com/maps?q=${viewing.coordinates.lat},${viewing.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
                >
                  Google Maps
                  <ExternalLink className="size-3" />
                </a>
              </div>
            ) : (
              <p className="text-amber-800 text-[11px] font-semibold">
                No map coordinates set for this experience.
              </p>
            )}
          </div>

          <div>
            <span className="font-bold text-ink block mb-1">Description</span>
            <p className="text-body leading-relaxed whitespace-pre-line">{viewing.description}</p>
          </div>

          <div className="space-y-2 border-t border-line pt-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink text-sm">Itinerary Stops</span>
              <span className="rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                {viewing.stops?.length ?? viewing.stopsCount ?? 0} stops
              </span>
            </div>

            {Array.isArray(viewing.stops) && viewing.stops.length > 0 ? (
              <div className="space-y-2">
                {viewing.stops.map((stop, sIdx) => {
                  const activeServices = Array.isArray(stop.services)
                    ? stop.services.filter((s) => s.isActive !== false)
                    : [];
                  return (
                    <div key={stop._id || sIdx} className="rounded-xl border border-line bg-surface/50 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-ink text-xs">#{sIdx + 1} {stop.name}</span>
                        {stop.isActive === false && (
                          <span className="rounded-full bg-zinc-200 text-zinc-700 px-2 py-0.5 text-[9px] font-bold">
                            Hidden
                          </span>
                        )}
                      </div>

                      {stop.shortName && (
                        <span className="inline-block rounded-md bg-white border border-line px-1.5 py-0.5 text-[10px] text-muted">
                          Badge: {stop.shortName}
                        </span>
                      )}

                      {stop.coordinates?.lat != null && (
                        <p className="text-[10px] text-nile-blue font-mono">
                          Coords: {stop.coordinates.lat.toFixed(4)}, {stop.coordinates.lng.toFixed(4)}
                        </p>
                      )}

                      {activeServices.length > 0 ? (
                        <div className="mt-1 space-y-1 border-t border-line/50 pt-1">
                          <span className="text-[10px] text-muted font-bold block">
                            Services ({activeServices.length}):
                          </span>
                          <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-body">
                            {activeServices.map((srv, sIdx2) => (
                              <li key={srv._id || sIdx2}>
                                <span className="font-semibold">{srv.name}</span>
                                {srv.isIncluded ? (
                                  <span className="text-emerald-700 font-semibold ml-1">(Included)</span>
                                ) : (
                                  <span className="text-amber-800 font-semibold ml-1">
                                    ({srv.price > 0 ? `${srv.price} EGP` : 'Option-based'})
                                  </span>
                                )}
                                {srv.options?.length > 0 && (
                                  <span className="text-muted ml-1">[{srv.options.length} options]</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-[10px] text-muted italic">No individual services configured</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted text-[11px] italic">
                {viewing.stopsCount ? `${viewing.stopsCount} stops in itinerary` : 'No stops configured.'}
              </p>
            )}
          </div>

          <div className="border-t border-line pt-2 text-[11px] text-muted">
            Moods: <span className="font-semibold text-ink">{viewing.moods?.join(', ') || '—'}</span>
          </div>
        </div>
      )}
    </AdminDrawer>
  );
}
