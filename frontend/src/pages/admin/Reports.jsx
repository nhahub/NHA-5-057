import { useCallback, useEffect, useState } from 'react';
import {
  Flag,
  ShieldAlert,
  Eye,
  ExternalLink,
  MapPin,
  Clock,
  UserCheck,
  Trash2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from './Dashboard';

const PAGE_SIZE = 10;

export default function Reports() {
  const [searchParams] = useSearchParams();
  const { isReportsManager, isAdmin, user: currentUser } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [targetTypeFilter, setTargetTypeFilter] = useState(searchParams.get('targetType') || 'all');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'all');
  const [assignedFilter, setAssignedFilter] = useState(searchParams.get('assignedTo') || 'all');
  const [page, setPage] = useState(1);

  // Assignees list for ticket routing
  const [assignees, setAssignees] = useState([]);

  // Review & Resolution Modal State
  const [selectedReport, setSelectedReport] = useState(null);
  const [newStatus, setNewStatus] = useState('under_review');
  const [newPriority, setNewPriority] = useState('medium');
  const [newAssignedTo, setNewAssignedTo] = useState('');
  const [resolutionAction, setResolutionAction] = useState('none');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [publicReply, setPublicReply] = useState('');
  const [newInternalNote, setNewInternalNote] = useState('');
  const [deletingReport, setDeletingReport] = useState(null);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  // Load assignees on mount
  useEffect(() => {
    adminService.reports
      .getAssignees()
      .then((res) => {
        setAssignees(res?.data?.assignees || []);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const reporterParam = searchParams.get('reporter');
  const targetIdParam = searchParams.get('targetId');

  const requestReports = useCallback(() => {
    const params = { page, limit: PAGE_SIZE };
    if (search) params.search = search;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (targetTypeFilter !== 'all') params.targetType = targetTypeFilter;
    if (priorityFilter !== 'all') params.priority = priorityFilter;
    if (reporterParam) params.reporter = reporterParam;
    if (targetIdParam) params.targetId = targetIdParam;
    if (assignedFilter !== 'all') {
      if (assignedFilter === 'unassigned') {
        params.assignedTo = 'unassigned';
      } else if (assignedFilter === 'me') {
        params.assignedTo = currentUser?._id || 'me';
      } else {
        params.assignedTo = assignedFilter;
      }
    }
    return adminService.reports.getAll(params);
}, [page, search, statusFilter, targetTypeFilter, priorityFilter, assignedFilter, reporterParam, targetIdParam, currentUser?._id]);

const { data: response, loading, error, reload } = useAdminResource(requestReports);
const reports = response?.data?.reports || [];

const openReviewModal = (report) => {
  setSelectedReport(report);
  setNewStatus(report.status || 'pending');
  setNewPriority(report.priority || 'medium');
  setNewAssignedTo(report.assignedTo?._id || report.assignedTo || '');
  setResolutionAction(report.resolutionAction || 'none');
  setResolutionNotes(report.resolutionNotes || '');
  setPublicReply(report.publicReply || '');
  setNewInternalNote('');
  setFeedback({ error: '', success: '' });
};

const handleUpdateReport = async (e) => {
  e?.preventDefault();
  if (!selectedReport) return;
  setBusy(true);
  setFeedback({ error: '', success: '' });

  const payload = {
    status: newStatus,
    priority: newPriority,
    assignedTo: newAssignedTo || null,
    resolutionAction,
    resolutionNotes,
    publicReply,
  };
  if (newInternalNote.trim()) {
    payload.internalNote = newInternalNote.trim();
  }

  try {
      await adminService.reports.update(selectedReport._id, payload);
      setFeedback({
        error: '',
        success: `Case #${selectedReport.reportCode || selectedReport._id.slice(-6)
    } updated successfully.`,
      });
      setSelectedReport(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to update report resolution.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!deletingReport) return;
    setBusy(true);
    try {
      await adminService.reports.remove(deletingReport._id);
      setFeedback({ error: '', success: 'Report deleted successfully.' });
      setDeletingReport(null);
      if (selectedReport?._id === deletingReport._id) {
        setSelectedReport(null);
      }
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to delete report.', success: '' });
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
        description="Review community reports submitted by travelers and platform members. Triage place coordinates, enforce content policies, and assign tickets to Trust & Safety responders."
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
            description: 'Filtered records in database',
            icon: Flag,
          },
          {
            label: 'Pending / Received',
            value: String(pendingCount),
            description: 'Requires moderator evaluation',
            icon: ShieldAlert,
          },
        ]}
      />

      {/* Filters & Search Bar */}
      <div className="space-y-4">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Reports' },
              { id: 'pending', label: 'Received' },
              { id: 'under_review', label: 'Under Review' },
              { id: 'assigned', label: 'Assigned' },
              { id: 'in_progress', label: 'In Progress' },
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
      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${statusFilter === tab.id
          ? 'bg-nile-blue text-white shadow-xs'
          : 'bg-surface text-muted hover:bg-line'
        }`
    }
    >
    { tab.label }
              </button >
            ))}
          </div >

    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
      {/* Target Type Filter */}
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
        <option value="place">Places</option>
        <option value="memory">Memories</option>
        <option value="user">Users</option>
        <option value="experience">Experiences</option>
      </select>

        {/* Priority Filter */}
        <select
          value={priorityFilter}
          aria-label="Filter reports by priority"
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        {/* Assigned Filter */}
        <select
          value={assignedFilter}
          aria-label="Filter reports by assignee"
          onChange={(e) => {
            setAssignedFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none"
        >
          <option value="all">All Assignees</option>
          <option value="unassigned">Unassigned</option>
          <option value="me">Assigned to Me</option>
          {assignees.map((staff) => (
            <option key={staff._id} value={staff._id}>
              {staff.name}
            </option>
          ))}
        </select>

        <div className="w-full sm:w-56">
          <AdminSearch
            value={searchInput}
            onChange={setSearchInput}
            placeholder="Search ticket code, notes, reasons…"
          />
        </div>
      </div>
    </div>
  </div>

{/* Reports Table / List */ }
{
  loading && !response ? (
    <AdminLoading label="Loading reports queue…" />
  ) : reports.length ? (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="max-w-full overflow-x-auto">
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
                <tr
                  key={report._id}
                  className="hover:bg-surface/60 transition-colors"
                >
                  <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                    <div className="font-mono font-bold text-ink">
                      {report.reportCode || `#${report._id.slice(-6)}`}
                    </div>
                    <div className="text-[10px] text-muted">
                      {formatDate(report.createdAt)}
                    </div>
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
                        <p className="text-[10px] text-muted">
                          {report.reporter?.email || (isReportsManager ? '[Redacted]' : 'N/A')}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={report.targetType} />
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={report.priority || 'medium'} />
                  </td>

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
                      Triage Case
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      </div>
    </div>
  ) : (
        <AdminEmpty>No reports currently match the selected filters.</AdminEmpty>
)
}

{/* Pagination */ }
{
  reports.length > 0 && (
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
  )
}

{/* Review & Resolution Modal */ }
{
  selectedReport && (
    <AdminModal ariaLabel="Review Report Case" onClose={() => setSelectedReport(null)}>
        <div className="space-y-5 rounded-3xl bg-white p-6 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="flex items-start justify-between border-b border-line pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                Case File: {selectedReport.reportCode || `#${selectedReport._id.slice(-6)}`}
              </span>
              <h2 className="text-lg font-bold text-ink">
                Reported {selectedReport.targetType.toUpperCase()}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedReport.priority || 'medium'} />
              <StatusBadge status={selectedReport.status} />
            </div>
          </div>

          {/* Case Details Card */}
          <div className="space-y-3 rounded-2xl bg-surface p-4 text-xs">
            <div className="flex justify-between items-center text-muted">
              <span>
                <strong>Reporter:</strong> {selectedReport.reporter?.name || 'Anonymous'}{' '}
                {selectedReport.reporter?.email ? `(${selectedReport.reporter.email})` : isReportsManager ? '([Redacted for privacy])' : ''}
              </span>
              <span>{formatDate(selectedReport.createdAt)}</span>
            </div>
            <p>
              <strong>Reason:</strong>{' '}
              <span className="font-semibold text-rose-600 capitalize">
                {selectedReport.reason}
              </span>
            </p>
            {selectedReport.details && (
                <p className="bg-white/80 p-2.5 rounded-xl border border-line">
                  <strong>User Comments:</strong> {selectedReport.details}
                </p>
              )}

                {/* Target Type = PLACE Details */}
                {selectedReport.targetType === 'place' && selectedReport.place && (
                  <div className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                      <MapPin className="size-4" />
                      <span>Place Community Submission</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div><strong>Place Name:</strong> {selectedReport.place.name || '—'}</div>
                      <div><strong>Governorate:</strong> {selectedReport.place.governorate || selectedReport.place.location || '—'}</div>
                      <div><strong>Category:</strong> {selectedReport.place.category || '—'}</div>
                      {selectedReport.place.coordinates?.lat && selectedReport.place.coordinates?.lng && (
                        <div>
                          <strong>Coordinates:</strong>{' '}
                          {selectedReport.place.coordinates.lat}, {selectedReport.place.coordinates.lng}
                        </div>
                      )}
                    </div>
                    {selectedReport.place.notes && (
                      <div className="text-[11px] text-muted border-t border-line/60 pt-1.5">
                        <strong>Submission Notes:</strong> {selectedReport.place.notes}
                      </div>
                    )}
                    {selectedReport.place.coordinates?.lat && selectedReport.place.coordinates?.lng && (
                      <div className="pt-1 flex items-center gap-2">
                        <a
                          href={`https://maps.google.com/?q=${selectedReport.place.coordinates.lat},${selectedReport.place.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-nile-blue hover:underline"
                        >
                          <ExternalLink className="size-3.5" /> Open Pin on Google Maps
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Direct Link to Target if Memory */}
                {selectedReport.targetType === 'memory' && (
                    <div className="pt-1">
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

            {/* Status History Timeline */}
                {selectedReport.statusHistory?.length > 0 && (
                  <div className="space-y-2 text-xs">
                    <span className="font-bold text-ink flex items-center gap-1.5">
                      <Clock className="size-3.5 text-muted" /> Audit Timeline
                    </span>
                    <div className="max-h-36 overflow-y-auto rounded-xl border border-line bg-surface p-2.5 space-y-2">
                      {selectedReport.statusHistory.map((hist, idx) => (
                        <div key={idx} className="flex items-start justify-between text-[11px] border-b border-line/40 last:border-b-0 pb-1.5">
                          <div>
                            <span className="font-semibold text-ink capitalize">
                              {hist.status.replace(/_/g, ' ')}
                            </span>
                            {hist.note && <span className="text-muted ml-2 italic">“{hist.note}”</span>}
                          </div>
                          <span className="text-muted text-[10px] shrink-0 ml-2">
                            {formatDate(hist.changedAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Internal Notes History */}
                {selectedReport.internalNotes?.length > 0 && (
                  <div className="space-y-2 text-xs">
                    <span className="font-bold text-ink">Internal Staff Notes</span>
                    <div className="max-h-36 overflow-y-auto rounded-xl border border-line bg-surface p-2.5 space-y-2">
                      {selectedReport.internalNotes.map((item, idx) => (
                        <div key={idx} className="text-[11px] border-b border-line/40 last:border-b-0 pb-1.5">
                          <div className="flex justify-between font-semibold text-muted text-[10px]">
                            <span>{item.author?.name || 'Staff Member'}</span>
                            <span>{formatDate(item.createdAt)}</span>
                          </div>
                          <p className="mt-0.5 text-ink">{item.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resolution Form */}
                <form onSubmit={handleUpdateReport} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="font-semibold text-ink">Ticket Status</label>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                        >
                          <option value="pending">Received</option>
                          <option value="under_review">Under Review</option>
                          <option value="assigned">Assigned</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="dismissed">Dismissed (No Action)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-ink">Priority</label>
                        <select
                          value={newPriority}
                          onChange={(e) => setNewPriority(e.target.value)}
                          className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-ink">Assign Staff</label>
                        <select
                          value={newAssignedTo}
                          onChange={(e) => setNewAssignedTo(e.target.value)}
                          className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                        >
                          <option value="">Unassigned</option>
                          {assignees.map((staff) => (
                            <option key={staff._id} value={staff._id}>
                              {staff.name} ({staff.role})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Resolution Action if target is memory */}
                    {selectedReport.targetType === 'memory' && (
                        <div className="space-y-1.5 p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                          <label className="font-semibold text-ink">
                            Content Action (Hybrid Moderation Side-Effect)
                          </label>
                          <select
                            value={resolutionAction}
                            onChange={(e) => setResolutionAction(e.target.value)}
                            className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue"
                          >
                            <option value="none">No content action (Maintain current status)</option>
                            <option value="hide_memory">Hide Memory from Public Feed</option>
                            <option value="content_restored">Restore/Approve Memory to Public Feed</option>
                            {isAdmin && (
                              <>
                                <option value="delete_memory">Delete Memory (Permanent - Admin Only)</option>
                                <option value="ban_user">Ban User Account (Admin Only)</option>
                              </>
                            )}
                          </select>
                          {!isAdmin && (
                            <span className="text-[10px] text-muted">
                              Note: Destructive deletions and account suspensions require Administrator privileges.
                            </span>
                          )}
                        </div>
              )}

                          {/* Add New Internal Note */}
                          <div className="space-y-1">
                            <label className="font-semibold text-ink">Add Internal Staff Note</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={newInternalNote}
                                onChange={(e) => setNewInternalNote(e.target.value)}
                                placeholder="Append internal comment (visible to staff only)…"
                                className="flex-1 rounded-xl border border-line px-3 py-2 outline-none focus:border-nile-blue"
                              />
                            </div>
                          </div>

                          {/* Public Reply to Reporter */}
                          <div className="space-y-1">
                            <label className="font-semibold text-ink">Public / User Resolution Reply</label>
                            <textarea
                              rows={2}
                              value={publicReply}
                              onChange={(e) => setPublicReply(e.target.value)}
                              placeholder="Optional notice communicated to the reporter upon case resolution…"
                              className="w-full rounded-xl border border-line p-2.5 outline-none focus:border-nile-blue"
                            />
                          </div>

                          {/* Administrative Resolution Rationale */}
                          <div className="space-y-1">
                            <label className="font-semibold text-ink">Administrative Resolution Rationale</label>
                            <textarea
                              rows={2}
                              value={resolutionNotes}
                              onChange={(e) => setResolutionNotes(e.target.value)}
                              placeholder="Internal review rationale or reason for closure…"
                              className="w-full rounded-xl border border-line p-2.5 outline-none focus:border-nile-blue"
                            />
                          </div>

                            <div className="flex items-center justify-between border-t border-line pt-3">
                              {isAdmin ? (
                                <button
                                  type="button"
                                  onClick={() => setDeletingReport(selectedReport)}
                                  className="inline-flex items-center gap-1 text-danger text-xs font-semibold hover:underline"
                                >
                                  <Trash2 className="size-3.5" /> Delete Report
                                </button>
                              ) : (
                                <span />
                              )}

                              <div className="flex gap-2">
                                <AdminButton onClick={() => setSelectedReport(null)}>Cancel</AdminButton>
                                <AdminButton variant="primary" type="submit" disabled={busy}>
                                  {busy ? 'Saving Case…' : 'Save Case Updates'}
                                </AdminButton>
                              </div>
                            </div>
                          </form>
                        </div>
                      </AdminModal>
                    )}

                    {/* Admin Delete Confirmation Modal */}
                    {deletingReport && (
                      <AdminModal ariaLabel="Delete Report" onClose={() => setDeletingReport(null)}>
                        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl max-w-md w-full">
                          <h2 className="text-lg font-bold text-ink">Permanently Delete Report?</h2>
                          <p className="text-xs text-muted">
                            This action cannot be undone. Report #{deletingReport.reportCode || deletingReport._id.slice(-6)} will be removed permanently from the database.
                          </p>
                          <div className="flex justify-end gap-2 border-t border-line pt-3">
                            <AdminButton onClick={() => setDeletingReport(null)}>Cancel</AdminButton>
                            <AdminButton variant="danger" disabled={busy} onClick={handleDeleteReport}>
                              {busy ? 'Deleting…' : 'Delete Report'}
                            </AdminButton>
                          </div>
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
