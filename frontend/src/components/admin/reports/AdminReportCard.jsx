import { Eye, UserCheck } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { formatReportDate } from './reportFormatters';

export default function AdminReportCard({ report, isReportsManager, onSelect }) {
  return (
    <article className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-2xs">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
        <div className="min-w-0">
          <p className="break-all font-mono text-xs font-bold text-ink">
            {report.reportCode || `#${report._id.slice(-6)}`}
          </p>
          <p className="mt-0.5 text-[10px] text-muted">{formatReportDate(report.createdAt)}</p>
        </div>
        <StatusBadge status={report.status} />
      </div>

      <div className="mt-3 flex min-w-0 items-start gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-nile-blue">
          {report.reporter?.name?.[0]?.toUpperCase() || 'U'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold text-ink">
            {report.reporter?.name || 'Anonymous User'}
          </p>
          <p className="break-all text-xs text-muted">
            {report.reporter?.email || (isReportsManager ? '[Redacted]' : 'N/A')}
          </p>
        </div>
      </div>

      <dl className="mt-3 grid min-w-0 grid-cols-2 gap-3">
        <div className="min-w-0">
          <dt className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">Target</dt>
          <dd><StatusBadge status={report.targetType} /></dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">Priority</dt>
          <dd><StatusBadge status={report.priority || 'medium'} /></dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">Reason &amp; summary</dt>
          <dd className="min-w-0 space-y-1">
            <span className="inline-block max-w-full break-words rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-800">
              {report.reason}
            </span>
            {report.targetType === 'place' && report.place?.name && (
              <p className="break-words text-xs font-semibold text-ink">
                {report.place.name} ({report.place.location || 'Egypt'})
              </p>
            )}
            <p className="break-words text-xs leading-relaxed text-muted">
              {report.details || <span className="italic">No additional comments.</span>}
            </p>
          </dd>
        </div>
        <div className="col-span-2 min-w-0">
          <dt className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted">Assignee</dt>
          <dd className="flex min-w-0 items-center gap-1.5 break-words text-xs text-ink">
            {report.assignedTo ? (
              <><UserCheck aria-hidden="true" className="size-3.5 shrink-0 text-nile-blue" />{report.assignedTo.name || 'Staff Responder'}</>
            ) : (
              <span className="italic text-muted">Unassigned</span>
            )}
          </dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => onSelect(report)}
        className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-nile-blue px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-nile-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nile-blue"
      >
        <Eye aria-hidden="true" className="size-4" />
        Triage case
      </button>
    </article>
  );
}
