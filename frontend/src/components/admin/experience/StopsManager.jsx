import { Plus, Compass, AlertCircle } from 'lucide-react';
import StopEditor from './StopEditor';
import { MAX_STOPS, createEmptyStop } from './experienceFormUtils';

export default function StopsManager({ stops = [], onChange, governorate = '', city = '', disabled = false }) {
  const handleAddStop = () => {
    if (disabled || stops.length >= MAX_STOPS) return;
    const newStop = createEmptyStop(stops.length);
    onChange([...stops, newStop]);
  };

  const handleUpdateStop = (stopIndex, updatedStop) => {
    if (disabled) return;
    const nextStops = [...stops];
    nextStops[stopIndex] = updatedStop;
    onChange(nextStops);
  };

  const handleToggleStopActive = (stopIndex) => {
    if (disabled) return;
    const stop = stops[stopIndex];
    const nextStops = [...stops];
    nextStops[stopIndex] = {
      ...stop,
      isActive: stop.isActive === false ? true : false,
    };
    onChange(nextStops);
  };

  const handleMoveStop = (stopIndex, direction) => {
    if (disabled) return;
    const targetIndex = stopIndex + direction;
    if (targetIndex < 0 || targetIndex >= stops.length) return;
    const nextStops = [...stops];
    const [moved] = nextStops.splice(stopIndex, 1);
    nextStops.splice(targetIndex, 0, moved);
    // update order sequence
    nextStops.forEach((s, idx) => {
      s.order = idx;
    });
    onChange(nextStops);
  };

  const activeStopsCount = stops.filter((s) => s && s.isActive !== false).length;

  return (
    <section className="space-y-4 rounded-3xl border border-line bg-surface/50 p-4 sm:p-6 dark:bg-black/10 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="size-5 text-nile-blue" />
            <h3 className="text-base font-bold text-ink dark:text-warm-cream">
              Stops & Verified Itinerary Route
            </h3>
            <span className="rounded-full bg-cream border border-line px-2.5 py-0.5 text-xs font-bold text-muted dark:bg-nile-navy dark:border-white/10">
              {stops.length} / {MAX_STOPS} {stops.length === 1 ? 'stop' : 'stops'} ({activeStopsCount} active)
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Configure each sequential waypoint, embedded services, optional upgrades, and precise map coordinates.
          </p>
        </div>

        <button
          type="button"
          disabled={disabled || stops.length >= MAX_STOPS}
          onClick={handleAddStop}
          className="inline-flex items-center gap-1.5 min-h-10 px-4 rounded-xl border border-nile-blue bg-nile-blue hover:bg-sidebar-active text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
        >
          <Plus className="size-4" />
          Add stop waypoint
        </button>
      </div>

      {stops.length >= MAX_STOPS && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200">
          <AlertCircle className="size-4 shrink-0 text-amber-600" />
          <span>Maximum route capacity reached ({MAX_STOPS} stops).</span>
        </div>
      )}

      {stops.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white/60 p-8 text-center text-xs text-muted dark:bg-transparent dark:border-white/10">
          <Compass className="mx-auto size-8 text-muted/50 mb-2" />
          <p className="font-semibold text-ink dark:text-warm-cream">No itinerary stops defined yet</p>
          <p className="mt-1">
            Click &ldquo;Add stop waypoint&rdquo; above to plot the journey with individual services and inclusions.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {stops.map((stop, stopIndex) => (
            <StopEditor
              key={stop.clientId || stop._id || `stop-${stopIndex}`}
              stop={stop}
              index={stopIndex}
              totalStops={stops.length}
              onChange={(updated) => handleUpdateStop(stopIndex, updated)}
              onToggleActive={() => handleToggleStopActive(stopIndex)}
              onMoveUp={() => handleMoveStop(stopIndex, -1)}
              onMoveDown={() => handleMoveStop(stopIndex, 1)}
              experienceGovernorate={governorate}
              experienceCity={city}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </section>
  );
}
