import { ChevronLeft, ChevronRight, ClipboardList, X } from 'lucide-react';
import { AdminFooter, PageHeader } from './Dashboard';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminButton } from '../../components/admin/AdminModal';
import AuditDetailDrawer, {
  exactAuditTime,
  humanAuditAction,
  relativeAuditTime,
} from '../../components/admin/audit/AuditDetailDrawer';
import { AUDIT_RESOURCE_TYPES, useAuditLog } from '../../hooks/admin/useAuditLog';

const COLUMNS = [
  {
    key: 'createdAt',
    label: 'TIME',
    render: (row) => (
      <span title={exactAuditTime(row.createdAt)} className="cursor-default whitespace-nowrap text-xs">
        {relativeAuditTime(row.createdAt)}
      </span>
    ),
  },
  {
    key: 'actorName',
    label: 'ACTOR',
    render: (row) => (
      <div>
        <p className="font-medium text-sm leading-tight">{row.actorName || '—'}</p>
        <StatusBadge status={row.actorRole} />
      </div>
    ),
  },
  {
    key: 'action',
    label: 'ACTION',
    render: (row) => (
      <div>
        <p className="text-sm">{humanAuditAction(row.action)}</p>
        <span className="font-mono text-[11px] text-muted">{row.action}</span>
      </div>
    ),
  },
  {
    key: 'resource',
    label: 'RESOURCE',
    render: (row) => (
      <div>
        <span className="inline-block rounded bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted uppercase tracking-wide">
          {row.resourceType}
        </span>
        {row.resourceLabel && <p className="mt-0.5 text-xs text-muted truncate max-w-[200px]">{row.resourceLabel}</p>}
      </div>
    ),
  },
  {
    key: 'summary',
    label: 'SUMMARY',
    render: (row) => <p className="text-xs text-muted truncate max-w-[260px]">{row.summary || '—'}</p>,
  },
];

/**
 * Admin Audit Log page: read-only security and operations trail with filters and inspection drawer.
 */
export default function AuditLog() {
  const a = useAuditLog();

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="SECURITY / OPERATIONS"
        title="Audit Log"
        description={`Read-only record of every admin action. ${a.total > 0 ? `${a.total.toLocaleString()} entries found.` : ''}`}
        action={
          <AdminButton onClick={a.reload}>
            <ClipboardList aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <AdminSearch value={a.search} onChange={(v) => a.setFilter('search', v)} placeholder="Search by actor, summary…" />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">Action</label>
          <select value={a.actionFilter} onChange={(e) => a.setFilter('action', e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30 min-w-[180px]">
            <option value="">All actions</option>
            {a.actionsLoading ? <option disabled>Loading…</option> : a.availableActions.map((act) => <option key={act} value={act}>{humanAuditAction(act)}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">Resource type</label>
          <select value={a.resourceType} onChange={(e) => a.setFilter('resourceType', e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30">
            <option value="">All types</option>
            {AUDIT_RESOURCE_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">From</label>
          <input type="date" value={a.dateFrom} onChange={(e) => a.setFilter('from', e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30" />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">To</label>
          <input type="date" value={a.dateTo} onChange={(e) => a.setFilter('to', e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30" />
        </div>

        {a.hasFilters && (
          <button type="button" onClick={a.clearFilters} className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-muted hover:bg-surface transition-colors">
            <X size={14} />Clear
          </button>
        )}
      </div>

      {a.loading && <AdminLoading label="Loading audit log…" />}
      {a.error && <AdminError message={a.error} onRetry={a.reload} />}

      {!a.loading && !a.error && a.logs.length === 0 && (
        <AdminEmpty title="No audit entries found" description={a.hasFilters ? 'Try adjusting your filters.' : 'No admin actions have been recorded yet.'} />
      )}

      {!a.loading && !a.error && a.logs.length > 0 && (
        <>
          <AdminTable columns={COLUMNS} rows={a.logs} label={`${a.total} audit entries`} onRowClick={a.setSelectedEntry} />
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-muted">Page {a.page} of {a.totalPages} · {a.total.toLocaleString()} entries</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => a.setPage(a.page - 1)} disabled={a.page <= 1} className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-sm font-medium text-muted hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft size={15} />Prev
              </button>
              <button type="button" onClick={() => a.setPage(a.page + 1)} disabled={a.page >= a.totalPages} className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-sm font-medium text-muted hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Next<ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}

      <AuditDetailDrawer entry={a.selectedEntry} onClose={() => a.setSelectedEntry(null)} />
      <AdminFooter />
    </main>
  );
}
