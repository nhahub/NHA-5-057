import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Inbox, Mail, MessageSquare, RefreshCw, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/admin/useAdminResource';
import AdminStats from '../../components/admin/AdminStats';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminFooter, PageHeader } from './Dashboard';

const PAGE_SIZE = 12;

const TOPIC_LABELS = {
  general: 'General Inquiry',
  trip_help: 'Trip Planning',
  account: 'Account & Login',
  bug: 'Technical Issue',
  partnership: 'Partnerships',
  feedback: 'Feedback',
};

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function SupportMessages() {
  const { isAdmin } = useAuth();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [statusDraft, setStatusDraft] = useState('new');
  const [replyDraft, setReplyDraft] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestMessages = useCallback(
    () =>
      adminService.support.getAll({
        page,
        limit: PAGE_SIZE,
        ...(statusFilter && { status: statusFilter }),
        ...(search && { search }),
      }),
    [page, statusFilter, search]
  );

  const { data: response, loading, error, reload } = useAdminResource(requestMessages);
  const messages = response?.data?.messages || [];
  const counts = response?.counts || { all: 0, new: 0, in_progress: 0, resolved: 0 };
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;

  const openDrawer = (row) => {
    setSelected(row);
    setStatusDraft(row.status || 'new');
    setReplyDraft(row.adminReply || '');
    setMutationError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setMutationError('');
    try {
      await adminService.support.update(selected._id, {
        status: statusDraft,
        adminReply: replyDraft,
      });
      setSelected(null);
      await reload();
    } catch (err) {
      setMutationError(err.message || 'Failed to update support message.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    setMutationError('');
    try {
      await adminService.support.remove(deleting._id);
      if (selected?._id === deleting._id) setSelected(null);
      setDeleting(null);
      await reload();
    } catch (err) {
      setMutationError(err.message || 'Failed to delete support message.');
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'sender',
      label: 'SENDER',
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-nile-blue">
            {row.name?.[0]?.toUpperCase() || 'U'}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink truncate max-w-[160px]">{row.name}</p>
            <p className="text-[11px] text-muted truncate max-w-[180px]">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'topic',
      label: 'TOPIC',
      render: (row) => (
        <span className="inline-block rounded-md bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink border border-line">
          {TOPIC_LABELS[row.topic] || row.topic}
        </span>
      ),
    },
    {
      key: 'subject',
      label: 'SUBJECT & MESSAGE',
      render: (row) => (
        <div className="max-w-xs space-y-0.5">
          <p className="font-semibold text-ink truncate">{row.subject}</p>
          <p className="text-[11px] text-muted line-clamp-1">{row.message}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'STATUS',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'RECEIVED',
      render: (row) => <span className="text-xs text-muted whitespace-nowrap">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'action',
      label: 'ACTION',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openDrawer(row)}
            className="min-h-9 px-2.5 font-bold text-nile-blue hover:underline cursor-pointer"
          >
            View / Reply
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleting(row)}
              className="min-h-9 px-2 font-bold text-danger hover:underline cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="TRAVELER CONCIERGE / INBOX"
        title="Support Messages"
        description="Review and respond to direct inquiries sent from the public Support page."
        action={
          <AdminButton onClick={reload}>
            <RefreshCw className="size-4" />
            Refresh
          </AdminButton>
        }
      />

      {error && <AdminError message={error} onRetry={reload} />}
      {mutationError && <AdminError message={mutationError} />}

      <AdminStats
        items={[
          { label: 'Total Messages', value: String(counts.all), description: 'All support inquiries', icon: MessageSquare },
          { label: 'New / Unread', value: String(counts.new), description: 'Awaiting first response', icon: Inbox },
          { label: 'In Progress', value: String(counts.in_progress), description: 'Being handled by staff', icon: Clock },
          { label: 'Resolved', value: String(counts.resolved), description: 'Completed inquiries', icon: CheckCircle2 },
        ]}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <AdminTabs
          active={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          tabs={[
            { value: '', label: 'All', count: counts.all },
            { value: 'new', label: 'New', count: counts.new },
            { value: 'in_progress', label: 'In Progress', count: counts.in_progress },
            { value: 'resolved', label: 'Resolved', count: counts.resolved },
          ]}
        />
        <div className="w-full sm:w-72">
          <AdminSearch value={searchInput} onChange={setSearchInput} placeholder="Search name, email, subject…" />
        </div>
      </div>

      {loading && !response ? (
        <AdminLoading label="Loading support messages…" />
      ) : (
        <AdminTable
          columns={columns}
          rows={messages}
          page={page}
          onPageChange={setPage}
          serverPagination
          serverPageSize={PAGE_SIZE}
          totalRows={total}
          totalPages={totalPages}
          label={`Showing ${messages.length} of ${total} support messages`}
        />
      )}

      <AdminFooter />

      <AdminDrawer open={Boolean(selected)} title={selected?.subject || 'Support Message'} onClose={() => setSelected(null)}>
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink border border-line">
                  {TOPIC_LABELS[selected.topic] || selected.topic}
                </span>
                <StatusBadge status={selected.status} />
              </div>

              <div className="flex items-center gap-3 border-t border-line/70 pt-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-nile-blue">
                  {selected.name?.[0]?.toUpperCase() || 'U'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{selected.name}</p>
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                    className="inline-flex items-center gap-1 text-xs text-nile-blue hover:underline break-all"
                  >
                    <Mail className="size-3 shrink-0" />
                    {selected.email}
                  </a>
                </div>
              </div>

              <p className="text-[11px] text-muted">Received: {formatDateTime(selected.createdAt)}</p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">Message</span>
              <p className="text-xs sm:text-sm text-ink leading-relaxed whitespace-pre-wrap break-words">
                {selected.message}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Status</label>
              <select
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
                className="w-full rounded-xl border border-line bg-white p-2.5 text-xs outline-none focus:border-nile-blue"
              >
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Staff Note / Reply Log</label>
              <textarea
                rows={4}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Record your response or resolution notes here…"
                className="w-full rounded-xl border border-line bg-white p-3 text-xs outline-none focus:border-nile-blue"
              />
              {selected.repliedAt && (
                <p className="text-[11px] text-muted">
                  Last updated by {selected.repliedBy?.name || 'Staff'} on {formatDateTime(selected.repliedAt)}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setDeleting(selected)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline cursor-pointer"
                >
                  <Trash2 className="size-3.5" /> Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <AdminButton onClick={() => setSelected(null)}>Cancel</AdminButton>
                <AdminButton variant="primary" type="submit" disabled={busy}>
                  {busy ? 'Saving…' : 'Save Update'}
                </AdminButton>
              </div>
            </div>
          </form>
        )}
      </AdminDrawer>

      {deleting && (
        <AdminModal ariaLabel="Delete Support Message" onClose={() => setDeleting(null)}>
          <div className="space-y-4 rounded-3xl bg-white p-4 shadow-xl sm:p-6">
            <h2 className="text-lg font-bold text-ink">Delete support message?</h2>
            <p className="text-sm text-muted">
              Message from “{deleting.name}” ({deleting.subject}) will be permanently removed.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton>
              <AdminButton variant="danger" disabled={busy} onClick={handleDelete}>
                {busy ? 'Deleting…' : 'Delete Message'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </main>
  );
}
