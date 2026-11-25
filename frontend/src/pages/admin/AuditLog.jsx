import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PageHeader, AdminFooter } from './Dashboard';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import { AdminError, AdminLoading, AdminEmpty } from '../../components/admin/AdminDataState';
import StatusBadge from '../../components/admin/StatusBadge';
import AdminDrawer from '../../components/admin/AdminDrawer';
import { AdminButton } from '../../components/admin/AdminModal';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';

// ─── Action label map ────────────────────────────────────────────────────────
const ACTION_LABELS = {
  'experience.create': 'Created experience',
  'experience.update': 'Updated experience',
  'experience.delete': 'Deleted experience',
  'experience.status': 'Toggled experience status',
  'category.create': 'Created category',
  'category.update': 'Updated category',
  'category.delete': 'Deleted category',
  'user.deactivate': 'Deactivated user',
  'user.reactivate': 'Reactivated user',
  'user.update': 'Updated user',
  'user.delete': 'Deleted user',
  'user.role': 'Changed user role',
  'report.update': 'Updated report',
  'report.delete': 'Deleted report',
  'memory.delete': 'Deleted memory',
  'memory.moderate': 'Moderated memory',
  'memory.restore': 'Restored memory',
  'settings.maintenance': 'Changed maintenance mode',
  'settings.update': 'Updated settings',
  'upload.delete': 'Deleted image',
};

function humanAction(action) {
  if (!action) return '—';
  return ACTION_LABELS[action] ?? action.replace(/\./g, ' › ');
}

// ─── Relative time ──────────────────────────────────────────────────────────
function relativeTime(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function exactTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString();
}

// ─── Drawer – log entry detail ───────────────────────────────────────────────
function AuditDetailDrawer({ entry, onClose }) {
  if (!entry) return null;
  return (
    <AdminDrawer open={!!entry} onClose={onClose} title="Audit log entry">
      <div className="space-y-5 text-sm">
        {/* Actor */}
        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Actor</h3>
          <p className="font-medium">{entry.actorName || '—'}</p>
          <p className="text-muted text-xs">{entry.actorRole}</p>
        </section>

        {/* Action */}
        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Action</h3>
          <span className="inline-block rounded-md bg-nile-blue/10 px-2 py-0.5 font-mono text-xs text-nile-blue">
            {entry.action}
          </span>
          <p className="mt-1 text-muted">{humanAction(entry.action)}</p>
        </section>

        {/* Resource */}
        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Resource</h3>
          <p><span className="font-medium">{entry.resourceType}</span>{entry.resourceLabel ? ` · ${entry.resourceLabel}` : ''}</p>
          {entry.resourceId && <p className="font-mono text-[11px] text-muted break-all">{entry.resourceId}</p>}
        </section>

        {/* Summary */}
        {entry.summary && (
          <section>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Summary</h3>
            <p className="text-muted">{entry.summary}</p>
          </section>
        )}

        {/* Changes */}
        {Array.isArray(entry.changes) && entry.changes.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              Field changes ({entry.changes.length})
            </h3>
            <div className="rounded-xl border border-line overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-surface border-b border-line">
                    <th className="px-3 py-2 text-left font-semibold text-muted w-1/4">Field</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted w-[37.5%]">Before</th>
                    <th className="px-3 py-2 text-left font-semibold text-muted w-[37.5%]">After</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.changes.map((c, i) => (
                    <tr key={i} className="border-b border-line last:border-0">
                      <td className="px-3 py-2 font-mono font-semibold text-ink">{c.field}</td>
                      <td className="px-3 py-2 text-muted break-all max-w-[150px]">{c.from || '—'}</td>
                      <td className="px-3 py-2 text-nile-blue break-all max-w-[150px]">{c.to || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Metadata */}
        <section className="border-t border-line pt-4 space-y-1">
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Request metadata</h3>
          <p className="text-muted text-xs">IP: <span className="font-mono">{entry.ip || '—'}</span></p>
          <p className="text-muted text-xs break-all">UA: {entry.userAgent || '—'}</p>
          <p className="text-muted text-xs" title={exactTime(entry.createdAt)}>
            Time: {exactTime(entry.createdAt)}
          </p>
        </section>
      </div>
    </AdminDrawer>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
const PAGE_SIZE = 25;

export default function AuditLog() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters from URL
  const search = searchParams.get('search') || '';
  const actionFilter = searchParams.get('action') || '';
  const resourceType = searchParams.get('resourceType') || '';
  const dateFrom = searchParams.get('from') || '';
  const dateTo = searchParams.get('to') || '';
  const page = Number(searchParams.get('page') || '1');

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [availableActions, setAvailableActions] = useState([]);
  const [actionsLoading, setActionsLoading] = useState(true);

  // Load available action types once
  useEffect(() => {
    setTimeout(() => setActionsLoading(true), 0);
    adminService.audit.actions()
      .then((res) => setAvailableActions(res?.data?.data?.actions || []))
      .catch(() => setAvailableActions([]))
      .finally(() => setActionsLoading(false));
  }, []);

  const requestLogs = useCallback(() => {
    const params = {
      page,
      limit: PAGE_SIZE,
      ...(search && { search }),
      ...(actionFilter && { action: actionFilter }),
      ...(resourceType && { resourceType }),
      ...(dateFrom && { from: dateFrom }),
      ...(dateTo && { to: dateTo }),
    };
    return adminService.audit.list(params);
  }, [page, search, actionFilter, resourceType, dateFrom, dateTo]);

  const { data: response, loading, error, reload } = useAdminResource(requestLogs);
  const logs = response?.data?.data?.logs || [];
  const total = response?.data?.data?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  // Helpers for filter changes
  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page'); // reset to page 1 on filter change
      return next;
    });
  }

  function setPage(p) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(p));
      return next;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  const hasFilters = !!(search || actionFilter || resourceType || dateFrom || dateTo);

  // Resource types (derive from loaded actions or use a fixed list)
  const RESOURCE_TYPES = [
    'experience', 'category', 'user', 'report', 'memory', 'settings', 'upload',
  ];

  // Table columns
  const columns = [
    {
      key: 'createdAt',
      label: 'TIME',
      render: (row) => (
        <span title={exactTime(row.createdAt)} className="cursor-default whitespace-nowrap text-xs">
          {relativeTime(row.createdAt)}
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
          <p className="text-sm">{humanAction(row.action)}</p>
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
          {row.resourceLabel && (
            <p className="mt-0.5 text-xs text-muted truncate max-w-[200px]">{row.resourceLabel}</p>
          )}
        </div>
      ),
    },
    {
      key: 'summary',
      label: 'SUMMARY',
      render: (row) => (
        <p className="text-xs text-muted truncate max-w-[260px]">{row.summary || '—'}</p>
      ),
    },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="SECURITY / OPERATIONS"
        title="Audit Log"
        description={`Read-only record of every admin action. ${total > 0 ? `${total.toLocaleString()} entries found.` : ''}`}
        action={
          <AdminButton onClick={reload}>
            <ClipboardList aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        }
      />

      {/* Filters bar */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <AdminSearch
            value={search}
            onChange={(v) => setFilter('search', v)}
            placeholder="Search by actor, summary…"
          />
        </div>

        {/* Action filter */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">Action</label>
          <select
            value={actionFilter}
            onChange={(e) => setFilter('action', e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30 min-w-[180px]"
          >
            <option value="">All actions</option>
            {actionsLoading
              ? <option disabled>Loading…</option>
              : availableActions.map((a) => (
                  <option key={a} value={a}>{humanAction(a)}</option>
                ))
            }
          </select>
        </div>

        {/* Resource type filter */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">Resource type</label>
          <select
            value={resourceType}
            onChange={(e) => setFilter('resourceType', e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30"
          >
            <option value="">All types</option>
            {RESOURCE_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </div>

        {/* Date from */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setFilter('from', e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30"
          />
        </div>

        {/* Date to */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setFilter('to', e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-nile-blue/30"
          />
        </div>

        {/* Clear filters */}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-muted hover:bg-surface transition-colors"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>

      {/* States */}
      {loading && <AdminLoading label="Loading audit log…" />}
      {error && <AdminError message={error} onRetry={reload} />}

      {!loading && !error && logs.length === 0 && (
        <AdminEmpty
          title="No audit entries found"
          description={hasFilters ? 'Try adjusting your filters.' : 'No admin actions have been recorded yet.'}
        />
      )}

      {!loading && !error && logs.length > 0 && (
        <>
          <AdminTable
            columns={columns}
            rows={logs}
            label={`${total} audit entries`}
            onRowClick={(row) => setSelectedEntry(row)}
          />

          {/* Pagination */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <p className="text-xs text-muted">
              Page {page} of {totalPages} · {total.toLocaleString()} entries
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-sm font-medium text-muted hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={15} />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
                className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-sm font-medium text-muted hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}

      <AuditDetailDrawer
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />

      <AdminFooter />
    </main>
  );
}
