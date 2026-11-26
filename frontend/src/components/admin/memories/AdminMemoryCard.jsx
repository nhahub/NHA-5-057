import { Calendar, Eye, EyeOff, MapPin, RotateCcw, Star, Trash2, User } from 'lucide-react';
import StatusBadge from '../StatusBadge';

export function formatMemoryDate(value) {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

/**
 * Moderation card for a single community memory in the admin memories grid.
 */
export default function AdminMemoryCard({
  memory,
  isAdmin,
  onInspect,
  onModerate,
  onDelete,
}) {
  const isHidden = memory.moderationStatus === 'hidden';
  const isFlagged = memory.moderationStatus === 'flagged';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 bg-white shadow-2xs hover:shadow-md ${
        isHidden ? 'border-rose-300/80 opacity-75' : isFlagged ? 'border-amber-300' : 'border-line'
      }`}
    >
      <div className="relative h-48 w-full overflow-hidden bg-zinc-100">
        {memory.images?.[0] ? (
          <img
            className="size-full object-cover transition-transform duration-300 group-hover:scale-102"
            src={memory.images[0]}
            alt={memory.title}
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted text-xs">
            No Image Available
          </div>
        )}

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <StatusBadge status={memory.moderationStatus || 'approved'} />
          {memory.reportCount > 0 && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
              {memory.reportCount} {memory.reportCount === 1 ? 'Report' : 'Reports'}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4.5 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-muted">
            <span className="flex items-center gap-1">
              <Calendar className="size-3" />
              {formatMemoryDate(memory.createdAt)}
            </span>
            <span className="flex items-center gap-1 font-semibold text-amber-500">
              <Star className="size-3 fill-current" />
              {memory.rating}/5
            </span>
          </div>

          <h2 className="line-clamp-1 text-sm font-bold text-ink">{memory.title}</h2>
          <p className="line-clamp-2 text-xs text-muted leading-relaxed">{memory.description}</p>
        </div>

        <div className="border-t border-line/60 pt-2.5 text-[11px] text-muted space-y-1">
          <div className="flex items-center gap-1.5 truncate">
            <User className="size-3 text-nile-blue shrink-0" />
            <span className="truncate">{memory.user?.name || 'Anonymous Traveler'}</span>
          </div>
          {memory.experience?.name && (
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="size-3 text-egyptian-gold shrink-0" />
              <span className="truncate">{memory.experience.name}</span>
            </div>
          )}
          {memory.trip?.title && <p className="truncate pl-[18px] text-[10px]">Trip: {memory.trip.title}</p>}
        </div>

        <div className="flex items-center justify-between gap-1.5 border-t border-line/80 pt-3">
          <button
            type="button"
            onClick={() => onInspect(memory)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-nile-blue hover:bg-surface"
          >
            <Eye className="size-3.5" />
            Details
          </button>

          <div className="flex items-center gap-1.5">
            {isHidden ? (
              <button
                type="button"
                onClick={() => onModerate({ memory, targetStatus: 'approved' })}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                title="Restore memory to public feed"
              >
                <RotateCcw className="size-3.5" />
                Restore
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onModerate({ memory, targetStatus: 'hidden' })}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                title="Hide memory from public feed"
              >
                <EyeOff className="size-3.5" />
                Hide
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => onDelete(memory)}
                className="rounded-lg p-1.5 text-danger hover:bg-danger-bg transition-colors"
                title="Delete memory record"
                aria-label="Delete memory record"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
