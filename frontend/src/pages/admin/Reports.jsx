import { useCallback, useEffect, useState } from 'react';
import {
  Flag,
  ShieldAlert,
  Eye,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';

const PAGE_SIZE = 10;

export default function Reports() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'under_review' | 'resolved' | 'dismissed'
  const [targetTypeFilter, setTargetTypeFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Review & Resolution Modal State
  const [selectedReport, setSelectedReport] = useState(null);
  const [newStatus, setNewStatus] = useState('resolved');
  const [resolutionAction, setResolutionAction] = useState('none');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestReports = useCallback(() => {
    const params = { page, limit: PAGE_SIZE };
    if (search) params.search = search;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (targetTypeFilter !== 'all') params.targetType = targetTypeFilter;
    return adminService.reports.getAll(params);
  }, [page, search, statusFilter, targetTypeFilter]);

  const { data: response, loading, error, reload } = useAdminResource(requestReports);
  const reports = response?.data?.reports || [];

  const openReviewModal = (report) => {
    setSelectedReport(report);
    setNewStatus(report.status === 'pending' ? 'under_review' : report.status);
    setResolutionAction(report.resolutionAction || 'none');
    setResolutionNotes(report.resolutionNotes || '');
    setFeedback({ error: '', success: '' });
  };

  const handleUpdateReport = async (e) => {
    e?.preventDefault();
    if (!selectedReport) return;
    setBusy(true);
    setFeedback({ error: '', success: '' });
    try {
      await adminService.reports.update(selectedReport._id, {
        status: newStatus,
        resolutionAction,
        resolutionNotes,
      });
      setFeedback({ error: '', success: `Report #${selectedReport._id.slice(-6)} updated successfully.` });
      setSelectedReport(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to update report resolution.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const pendingCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="GOVERNANCE / TRUST & SAFETY"
        title="Reports Moderation Queue"
        description="Review community reports submitted by travelers and platform members. Take targeted resolution actions (hide content, warn users, or dismiss unwarranted flags)."
      />

      {feedback.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          ✓ {feedback.success}
        </div>
      )}
      {feedback.error && <AdminError message={feedback.error} />}
      {error && <AdminError message={error} onRetry={reload} />}

      {/* KPI Counters */}
      <AdminStats
        items={[
          {
            label: 'Total Matching Reports',
            value: String(response?.total ?? 0),
            description: 'Filtered report records in database',
            icon: Flag,
          },
          {
            label: 'Pending Review',
            value: String(pendingCount),
            description: 'Requires moderator evaluation',
            icon: ShieldAlert,
          },
        ]}
      />

      {/* Filters & Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Reports' },
              { id: 'pending', label: 'Pending' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'resolved', label: 'Resolved' },
              { id: 'dismissed', label: 'Dismissed' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-nile-blue text-white shadow-xs'
                    : 'bg-surface text-muted hover:bg-line'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={targetTypeFilter}
              aria-label="Filter reports by target type"
              onChange={(e) => {
                setTargetTypeFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none"
            >
              <option value="all">All Targets</option>
              <option value="memory">Memories</option>
              <option value="user">Users</option>
              <option value="experience">Experiences</option>
            </select>

            <div className="w-full sm:w-64">
              <AdminSearch
                value={searchInput}
                onChange={setSearchInput}
                placeholder="Search reports or reasons…"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reports Table / List */}
      {loading && !response ? (
        <AdminLoading label="Loading reports queue…" />
      ) : reports.length ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left text-xs">
              <thead className="border-b border-line bg-table-head text-[11px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Reporter</th>
                  <th className="py-3.5 px-4">Target Type</th>
                  <th className="py-3.5 px-4">Reason & Details</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {reports.map((report) => (
                  <tr
                    key={report._id}
                    className="hover:bg-surface/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                      {formatDate(report.createdAt)}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 items-center justify-center rounded-full bg-accent-soft text-[10px] font-bold text-nile-blue">
                          {report.reporter?.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                        <div>
                          <p className="font-semibold text-ink">
                            {report.reporter?.name || 'Anonymous User'}
                          </p>
                          <p className="text-[10px] text-muted">{report.reporter?.email || 'N/A'}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink capitalize">
                        {report.targetType}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="space-y-0.5">
                        <span className="inline-block rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-800 uppercase">
                          {report.reason}
                        </span>
                        {report.details ? (
                          <p className="line-clamp-2 text-muted leading-tight">{report.details}</p>
                        ) : (
                          <p className="text-[11px] italic text-muted">No additional details provided.</p>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={report.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openReviewModal(report)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-nile-blue px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-nile-blue/90"
                      >
                        <Eye className="size-3.5" />
                        Review Case
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <AdminEmpty>No reports currently match the selected status and target filter.</AdminEmpty>
      )}

      {/* Pagination */}
      {reports.length > 0 && (
        <nav
          aria-label="Reports pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
        >
          <span className="text-xs text-muted">
            Page {response?.page || page} of {response?.totalPages || 1} · {response?.total || 0} total reports
          </span>
          <div className="flex gap-2">
            <AdminButton disabled={page <= 1} onClick={() => setPage((c) => c - 1)}>
              Previous
            </AdminButton>
            <AdminButton
              disabled={page >= (response?.totalPages || 1)}
              onClick={() => setPage((c) => c + 1)}
            >
              Next
            </AdminButton>
          </div>
        </nav>
      )}

      {/* Review & Resolution Modal */}
      {selectedReport && (
        <AdminModal ariaLabel="Review Report Case" onClose={() => setSelectedReport(null)}>
          <div className="space-y-5 rounded-3xl bg-white p-6 shadow-2xl max-w-xl w-full">
            <div className="flex items-start justify-between border-b border-line pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Case Review #{selectedReport._id.slice(-6)}
                </span>
                <h2 className="text-lg font-bold text-ink">
                  Reported {selectedReport.targetType.toUpperCase()}
                </h2>
              </div>
              <StatusBadge status={selectedReport.status} />
            </div>

            {/* Case Details */}
            <div className="space-y-3 rounded-2xl bg-surface p-4 text-xs">
              <div className="flex justify-between items-center text-muted">
                <span><strong>Reporter:</strong> {selectedReport.reporter?.name} ({selectedReport.reporter?.email})</span>
                <span>{formatDate(selectedReport.createdAt)}</span>
              </div>
              <p>
                <strong>Reason:</strong>{' '}
                <span className="font-semibold text-rose-600 capitalize">
                  {selectedReport.reason}
                </span>
              </p>
              {selectedReport.details && (
                <p className="bg-white/60 p-2.5 rounded-xl border border-line">
                  <strong>User Comments:</strong> {selectedReport.details}
                </p>
              )}

              {/* Direct Link to Target if Memory */}
              {selectedReport.targetType === 'memory' && (
                <div className="pt-2">
                  <Link
                    to="/admin/memories"
                    onClick={() => setSelectedReport(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-nile-blue hover:underline"
                  >
                    <ExternalLink className="size-3.5" />
                    Open in Memories Moderation Center →
                  </Link>
                </div>
              )}
            </div>

            {/* Resolution Form */}
            <form onSubmit={handleUpdateReport} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-ink">
                  Update Case Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed (No violation)</option>
                </select>
              </div>

              {selectedReport.targetType === 'memory' && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-ink">
                    Content Action (Hybrid Moderation Side-Effect)
                  </label>
                  <select
                    value={resolutionAction}
                    onChange={(e) => setResolutionAction(e.target.value)}
                    className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                  >
                    <option value="none">No content action (Maintain current visibility)</option>
                    <option value="content_hidden">Hide Memory from Public Feed</option>
                    <option value="content_restored">Restore/Approve Memory to Public Feed</option>
                    <option value="content_deleted">Soft-Delete Memory</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-semibold text-ink">
                  Administrative Resolution Notes
                </label>
                <textarea
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Internal review rationale, actions taken, or reason for dismissal…"
                  className="w-full rounded-xl border border-line p-3 outline-none focus:border-nile-blue"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-3">
                <AdminButton onClick={() => setSelectedReport(null)}>Cancel</AdminButton>
                <AdminButton variant="primary" type="submit" disabled={busy}>
                  {busy ? 'Saving Case…' : 'Save Resolution'}
                </AdminButton>
              </div>
            </form>
          </div>
        </AdminModal>
      )}
    </main>
  );
}

function formatDate(value) {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}
