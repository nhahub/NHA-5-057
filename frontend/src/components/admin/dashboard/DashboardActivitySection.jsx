import { CalendarDays, Flag, Images } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActivityCard, formatAdminDate, humanAction } from './DashboardWidgets';

/**
 * Activity charts/table toggle, top experiences list, and recent admin audit log.
 */
export default function DashboardActivitySection({
  rangeLabel,
  activity,
  showTable,
  onToggleTable,
  topExperiences,
  recentAudit,
}) {
  return (
    <>
      {activity.current && (
        <section aria-label="Activity in selected period">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
              Activity · {rangeLabel}
            </h2>
            <button
              type="button"
              onClick={onToggleTable}
              className="text-xs font-semibold text-nile-blue hover:underline"
            >
              {showTable ? 'Show chart' : 'Show table'}
            </button>
          </div>

          {!showTable ? (
            <div className="grid grid-cols-1 gap-4 min-[375px]:grid-cols-2 xl:grid-cols-4">
              <ActivityCard label="New users" current={activity.current?.users} previous={activity.previous?.users} daily={activity.daily} color="#1E6B8C" />
              <ActivityCard label="New memories" current={activity.current?.memories} previous={activity.previous?.memories} daily={activity.daily} color="#D6A84F" />
              <ActivityCard label="New trips" current={activity.current?.trips} previous={activity.previous?.trips} daily={activity.daily} color="#6B9C7E" />
              <ActivityCard label="New reports" current={activity.current?.reports} previous={activity.previous?.reports} daily={activity.daily} color="#C0392B" />
            </div>
          ) : (
            <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-line">
              <table className="w-full min-w-[520px] text-xs">
                <thead>
                  <tr className="bg-surface border-b border-line">
                    <th className="px-3 py-2 text-left font-semibold text-muted">Date</th>
                    <th className="px-3 py-2 text-right font-semibold text-muted">Users</th>
                    <th className="px-3 py-2 text-right font-semibold text-muted">Memories</th>
                    <th className="px-3 py-2 text-right font-semibold text-muted">Trips</th>
                    <th className="px-3 py-2 text-right font-semibold text-muted">Reports</th>
                  </tr>
                </thead>
                <tbody>
                  {(activity.daily || []).map((d) => (
                    <tr key={d.date} className="border-b border-line last:border-0">
                      <td className="px-3 py-1.5 font-mono text-muted">{d.date}</td>
                      <td className="px-3 py-1.5 text-right">{d.users}</td>
                      <td className="px-3 py-1.5 text-right">{d.memories}</td>
                      <td className="px-3 py-1.5 text-right">{d.trips}</td>
                      <td className="px-3 py-1.5 text-right">{d.reports}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {topExperiences.length > 0 && (
        <section aria-label="Top experiences by memories">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
              Top experiences · memories in period
            </h2>
            <Link to="/admin/experiences" className="text-xs font-bold text-nile-blue">All experiences</Link>
          </div>
          <div className="min-w-0 rounded-xl border border-line overflow-hidden">
            {topExperiences.map((exp, i) => (
              <div key={exp._id || i} className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line last:border-0 hover:bg-surface transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-nile-blue/10 flex items-center justify-center text-[11px] font-bold text-nile-blue">
                    {i + 1}
                  </span>
                  <p className="font-medium text-sm truncate">{exp.title || exp._id}</p>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-muted">
                  <Images size={12} />{exp.memoryCount ?? 0}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {recentAudit.length > 0 && (
        <section aria-label="Recent admin activity">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-2">
              <CalendarDays size={14} />Recent admin activity
            </h2>
            <Link to="/admin/audit" className="text-xs font-bold text-nile-blue">Full audit log</Link>
          </div>
          <div className="min-w-0 rounded-xl border border-line overflow-hidden">
            {recentAudit.map((entry, i) => (
              <div key={entry._id || i} className="flex items-start gap-3 px-4 py-3 border-b border-line last:border-0">
                <div className="shrink-0 mt-0.5"><Flag size={14} className="text-nile-blue/50" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-tight">
                    {humanAction(entry.action)}
                    {entry.resourceLabel ? <span className="font-normal text-muted"> · {entry.resourceLabel}</span> : null}
                  </p>
                  <p className="text-xs text-muted mt-0.5">{entry.actorName} · {entry.actorRole}</p>
                </div>
                <div className="shrink-0 text-xs text-muted whitespace-nowrap">{formatAdminDate(entry.createdAt)}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
