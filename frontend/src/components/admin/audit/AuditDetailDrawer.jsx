import AdminDrawer from '../AdminDrawer';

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

export function humanAuditAction(action) {
  if (!action) return '—';
  return ACTION_LABELS[action] ?? action.replace(/\./g, ' › ');
}

export function relativeAuditTime(iso) {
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

export function exactAuditTime(iso) {
  return iso ? new Date(iso).toLocaleString() : '';
}

/**
 * Slide-over detail drawer for inspecting a single audit log entry.
 */
export default function AuditDetailDrawer({ entry, onClose }) {
  if (!entry) return null;

  return (
    <AdminDrawer open={Boolean(entry)} onClose={onClose} title="Audit log entry">
      <div className="space-y-5 text-sm">
        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Actor</h3>
          <p className="font-medium">{entry.actorName || '—'}</p>
          <p className="text-muted text-xs">{entry.actorRole}</p>
        </section>

        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Action</h3>
          <span className="inline-block rounded-md bg-nile-blue/10 px-2 py-0.5 font-mono text-xs text-nile-blue">
            {entry.action}
          </span>
          <p className="mt-1 text-muted">{humanAuditAction(entry.action)}</p>
        </section>

        <section>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Resource</h3>
          <p>
            <span className="font-medium">{entry.resourceType}</span>
            {entry.resourceLabel ? ` · ${entry.resourceLabel}` : ''}
          </p>
          {entry.resourceId && <p className="font-mono text-[11px] text-muted break-all">{entry.resourceId}</p>}
        </section>

        {entry.summary && (
          <section>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Summary</h3>
            <p className="text-muted">{entry.summary}</p>
          </section>
        )}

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
                      <td className="px-3 py-2 font-mono font-semibold text-ink break-all">{c.field}</td>
                      <td className="px-3 py-2 text-muted break-all max-w-[150px]">{c.from || '—'}</td>
                      <td className="px-3 py-2 text-nile-blue break-all max-w-[150px]">{c.to || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="border-t border-line pt-4 space-y-1">
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">Request metadata</h3>
          <p className="text-muted text-xs">IP: <span className="font-mono">{entry.ip || '—'}</span></p>
          <p className="text-muted text-xs break-all">UA: {entry.userAgent || '—'}</p>
          <p className="text-muted text-xs" title={exactAuditTime(entry.createdAt)}>
            Time: {exactAuditTime(entry.createdAt)}
          </p>
        </section>
      </div>
    </AdminDrawer>
  );
}
