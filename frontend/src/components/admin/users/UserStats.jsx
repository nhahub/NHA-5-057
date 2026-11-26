import { Link } from 'react-router-dom';
import { Map, Images, ShieldAlert, Bookmark, ExternalLink } from 'lucide-react';

export default function UserStats({ userId, stats }) {
  if (!stats) return null;

  const { trips = {}, memories = {}, reportsFiled = 0, reportsAgainst = 0, savedExperiences = 0 } = stats;

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
        Account Activity & Records
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Trips Card */}
        <div className="rounded-2xl border border-line bg-surface/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Map className="size-3.5 text-nile-blue" />
              Trips
            </span>
            <Link
              to={`/admin/trips?user=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
              title="View all trips by this user"
            >
              <span>View</span>
              <ExternalLink className="size-3" />
            </Link>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-ink">{trips.total || 0}</span>
            <span className="text-[11px] text-muted">({trips.active || 0} active)</span>
          </div>
        </div>

        {/* Memories Card */}
        <div className="rounded-2xl border border-line bg-surface/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Images className="size-3.5 text-nile-blue" />
              Memories
            </span>
            <Link
              to={`/admin/memories?user=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
              title="View all memories by this user"
            >
              <span>View</span>
              <ExternalLink className="size-3" />
            </Link>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-ink">{memories.total || 0}</span>
            <span className="text-[11px] text-muted">({memories.active || 0} active)</span>
          </div>
          {(memories.flagged > 0 || memories.hidden > 0) && (
            <div className="flex gap-2 text-[10px]">
              {memories.flagged > 0 && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-800">
                  {memories.flagged} flagged
                </span>
              )}
              {memories.hidden > 0 && (
                <span className="rounded bg-red-100 px-1.5 py-0.5 font-bold text-red-800">
                  {memories.hidden} hidden
                </span>
              )}
            </div>
          )}
        </div>

        {/* Reports Filed */}
        <div className="rounded-2xl border border-line bg-surface/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <ShieldAlert className="size-3.5 text-amber-600" />
              Reports Filed
            </span>
            <Link
              to={`/admin/reports?reporter=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
              title="View reports submitted by this user"
            >
              <span>View</span>
              <ExternalLink className="size-3" />
            </Link>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-ink">{reportsFiled}</span>
            <span className="text-[11px] text-muted">submitted</span>
          </div>
        </div>

        {/* Reports Against */}
        <div className="rounded-2xl border border-line bg-surface/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <ShieldAlert className="size-3.5 text-red-600" />
              Reports Against
            </span>
            <Link
              to={`/admin/reports?targetType=user&targetId=${encodeURIComponent(userId)}`}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
              title="View reports against this user"
            >
              <span>View</span>
              <ExternalLink className="size-3" />
            </Link>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-xl font-extrabold ${reportsAgainst > 0 ? 'text-red-600' : 'text-ink'}`}>
              {reportsAgainst}
            </span>
            <span className="text-[11px] text-muted">community flags</span>
          </div>
        </div>
      </div>

      {/* Saved Experiences Stat */}
      <div className="flex items-center justify-between rounded-xl border border-line bg-surface/30 px-3.5 py-2.5">
        <span className="flex items-center gap-2 text-xs font-medium text-ink">
          <Bookmark className="size-3.5 text-nile-blue" />
          Saved experiences in wishlist
        </span>
        <span className="font-bold text-ink text-xs">{savedExperiences}</span>
      </div>
    </div>
  );
}
