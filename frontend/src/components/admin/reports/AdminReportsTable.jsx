import { Eye, UserCheck } from 'lucide-react';
import { AdminButton } from '../AdminModal';
import { AdminEmpty } from '../AdminDataState';
import StatusBadge from '../StatusBadge';
import AdminReportCard from './AdminReportCard';
import { formatReportDate } from './reportFormatters';

export { formatReportDate } from './reportFormatters';

/**
 * Admin reports moderation table and server pagination controls.
 */
export default function AdminReportsTable({
  reports,
  isReportsManager,
  page,
  totalPages,
  total,
  onPageChange,
  onSelectReport,
}) {
  if (!reports.length) {
    return <AdminEmpty>No reports currently match the selected filters.</AdminEmpty>;
  }

  return (
    <>
      <div className="space-y-3 xl:hidden">
        {reports.map((report) => (
          <AdminReportCard
            key={report._id}
            report={report}
            isReportsManager={isReportsManager}
            onSelect={onSelectReport}
          />
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-2xs xl:block">
        <div className="max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[850px] border-collapse text-left text-xs">
            <thead className="border-b border-line bg-table-head text-[11px] font-bold uppercase tracking-wider text-muted">
              <tr>
                <th className="py-3.5 px-4">Ticket / Date</th>
                <th className="py-3.5 px-4">Reporter</th>
                <th className="py-3.5 px-4">Target</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Reason & Summary</th>
                <th className="py-3.5 px-4">Assignee</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {reports.map((report) => (
                <tr key={report._id} className="hover:bg-surface/60 transition-colors">
                  <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                    <div className="font-mono font-bold text-ink">
                      {report.reportCode || `#${report._id.slice(-6)}`}
                    </div>
                    <div className="text-[10px] text-muted">{formatReportDate(report.createdAt)}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-full bg-accent-soft text-[10px] font-bold text-nile-blue">
                        {report.reporter?.name?.[0]?.toUpperCase() || 'U'}
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{report.reporter?.name || 'Anonymous User'}</p>
                        <p className="text-[10px] text-muted">
                          {report.reporter?.email || (isReportsManager ? '[Redacted]' : 'N/A')}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap"><StatusBadge status={report.targetType} /></td>
                  <td className="py-3.5 px-4 whitespace-nowrap"><StatusBadge status={report.priority || 'medium'} /></td>

                  <td className="py-3.5 px-4 max-w-xs">
                    <div className="space-y-0.5">
                      <span className="inline-block rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800 uppercase">
                        {report.reason}
                      </span>
                      {report.targetType === 'place' && report.place?.name && (
                        <p className="font-semibold text-ink truncate">
                          📍 {report.place.name} ({report.place.location || 'Egypt'})
                        </p>
                      )}
                      {report.details ? (
                        <p className="line-clamp-2 text-muted leading-tight">{report.details}</p>
                      ) : (
                        <p className="text-[11px] italic text-muted">No additional comments.</p>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {report.assignedTo ? (
                      <div className="flex items-center gap-1.5 text-ink font-medium">
                        <UserCheck className="size-3.5 text-nile-blue" />
                        <span>{report.assignedTo.name || 'Staff Responder'}</span>
                      </div>
                    ) : (
                      <span className="text-muted italic text-[11px]">Unassigned</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap"><StatusBadge status={report.status} /></td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectReport(report)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-nile-blue px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-nile-blue/90"
                    >
                      <Eye className="size-3.5" />
                      Triage Case
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <nav aria-label="Reports pagination" className="flex flex-col items-start justify-between gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
        <span className="text-xs text-muted">
          Page {page} of {totalPages} · {total} total reports
        </span>
        <div className="flex gap-2">
          <AdminButton disabled={page <= 1} onClick={() => onPageChange((c) => c - 1)}>Previous</AdminButton>
          <AdminButton disabled={page >= totalPages} onClick={() => onPageChange((c) => c + 1)}>Next</AdminButton>
        </div>
      </nav>
    </>
  );
}
