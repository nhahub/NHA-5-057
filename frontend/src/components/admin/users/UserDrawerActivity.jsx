import { ExternalLink, Images, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from './userHelpers';

/**
 * Recent trips and recent memories sections inside the admin UserDrawer.
 */
export default function UserDrawerActivity({ userId, recent }) {
  return (
    <>
      <div className="space-y-2.5 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Map className="size-3.5 text-nile-blue" />
            Recent Trips ({recent.trips?.length || 0})
          </h4>
          <Link to={`/admin/trips?user=${encodeURIComponent(userId)}`} className="text-[11px] font-bold text-nile-blue hover:underline flex items-center gap-0.5">
            <span>All trips</span><ExternalLink className="size-3" />
          </Link>
        </div>

        {!recent.trips || recent.trips.length === 0 ? (
          <p className="text-xs text-muted italic">No trips planned yet.</p>
        ) : (
          <div className="space-y-1.5">
            {recent.trips.map((trip) => (
              <div key={trip._id} className="flex items-center justify-between rounded-xl border border-line bg-surface/40 px-3 py-2 text-xs">
                <div className="min-w-0 pr-2">
                  <p className="font-bold text-ink truncate">{trip.title || 'Untitled Trip'}</p>
                  <p className="text-[10px] text-muted">{trip.destination || 'Egypt'}</p>
                </div>
                <span className="text-[10px] text-muted shrink-0">{formatDate(trip.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2.5 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Images className="size-3.5 text-nile-blue" />
            Recent Memories ({recent.memories?.length || 0})
          </h4>
          <Link to={`/admin/memories?user=${encodeURIComponent(userId)}`} className="text-[11px] font-bold text-nile-blue hover:underline flex items-center gap-0.5">
            <span>All memories</span><ExternalLink className="size-3" />
          </Link>
        </div>

        {!recent.memories || recent.memories.length === 0 ? (
          <p className="text-xs text-muted italic">No memories shared yet.</p>
        ) : (
          <div className="space-y-1.5">
            {recent.memories.map((mem) => (
              <div key={mem._id} className="flex items-center justify-between rounded-xl border border-line bg-surface/40 px-3 py-2 text-xs">
                <div className="min-w-0 pr-2">
                  <p className="font-bold text-ink truncate">{mem.title || 'Untitled Memory'}</p>
                  <span className="text-[10px] text-muted capitalize">Status: {mem.moderationStatus || 'approved'}</span>
                </div>
                <span className="text-[10px] text-muted shrink-0">{formatDate(mem.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
