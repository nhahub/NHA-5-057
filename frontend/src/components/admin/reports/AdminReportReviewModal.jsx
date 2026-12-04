import { Clock, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminModal, { AdminButton } from '../AdminModal';
import StatusBadge from '../StatusBadge';
import { formatReportDate } from './AdminReportsTable';

// Triage, resolution, and delete confirmation modals for admin report moderation.
export default function AdminReportReviewModal({
  selectedReport,
  deletingReport,
  isReportsManager,
  isAdmin,
  assignees,
  formState,
  busy,
  onCloseReview,
  onUpdateField,
  onSubmitUpdate,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
    <>
      {selectedReport && (
        <AdminModal ariaLabel="Review Report Case" onClose={onCloseReview}>
          <div className="max-h-[90dvh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Case File: {selectedReport.reportCode || `#${selectedReport._id.slice(-6)}`}
                </span>
                <h2 className="text-lg font-bold text-ink">
                  Reported {selectedReport.targetType.toUpperCase()}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedReport.priority || 'medium'} />
                <StatusBadge status={selectedReport.status} />
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-surface p-4 text-xs">
              <div className="flex flex-col items-start justify-between gap-2 text-muted sm:flex-row sm:items-center">
                <span className="min-w-0 break-words">
                  <strong>Reporter:</strong> {selectedReport.reporter?.name || 'Anonymous'}{' '}
                  {selectedReport.reporter?.email
                    ? `(${selectedReport.reporter.email})`
                    : isReportsManager
                    ? '([Redacted for privacy])'
                    : ''}
                </span>
                <span className="shrink-0">{formatReportDate(selectedReport.createdAt)}</span>
              </div>
              <p>
                <strong>Reason:</strong>{' '}
                <span className="font-semibold text-rose-600 capitalize">{selectedReport.reason}</span>
              </p>
              {selectedReport.details && (
                <div className="bg-white/80 p-2.5 rounded-xl border border-line space-y-1">
                  <strong className="block text-ink">User Comments:</strong>
                  <p className="whitespace-pre-line break-words text-ink/90 leading-relaxed">{selectedReport.details}</p>
                </div>
              )}

              {(typeof selectedReport.photo === 'string' ? selectedReport.photo : selectedReport.photo?.url) && (() => {
                const photoUrl = typeof selectedReport.photo === 'string' ? selectedReport.photo : selectedReport.photo.url;
                return (
                  <div className="space-y-2 rounded-xl border border-line bg-white/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-ink">Attached Photo Evidence</span>
                      <a
                        href={photoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-nile-blue hover:underline"
                      >
                        <ExternalLink className="size-3" /> Open full image
                      </a>
                    </div>
                    <a href={photoUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-line bg-surface">
                      <img
                        src={photoUrl}
                        alt="Report evidence"
                        className="max-h-72 w-full object-contain"
                      />
                    </a>
                  </div>
                );
              })()}

              {selectedReport.targetType === 'place' && selectedReport.place && (
                <div className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                    <MapPin className="size-4" /><span>Place Community Submission</span>
                  </div>
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 text-[11px]">
                    <div><strong>Place Name:</strong> {selectedReport.place.name || '—'}</div>
                    <div><strong>Governorate:</strong> {selectedReport.place.governorate || selectedReport.place.location || '—'}</div>
                    <div><strong>Category:</strong> {selectedReport.place.category || '—'}</div>
                    {selectedReport.place.coordinates?.lat && selectedReport.place.coordinates?.lng && (
                      <div><strong>Coordinates:</strong> {selectedReport.place.coordinates.lat}, {selectedReport.place.coordinates.lng}</div>
                    )}
                  </div>
                  {selectedReport.place.notes && (
                    <div className="text-[11px] text-muted border-t border-line/60 pt-1.5">
                      <strong>Submission Notes:</strong> {selectedReport.place.notes}
                    </div>
                  )}
                  {selectedReport.place.coordinates?.lat && selectedReport.place.coordinates?.lng && (
                    <a
                      href={`https://maps.google.com/?q=${selectedReport.place.coordinates.lat},${selectedReport.place.coordinates.lng}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-nile-blue hover:underline pt-1"
                    >
                      <ExternalLink className="size-3.5" /> Open Pin on Google Maps
                    </a>
                  )}
                </div>
              )}

              {selectedReport.targetType === 'experience' && selectedReport.targetId && typeof selectedReport.targetId === 'object' && (
                <div className="p-3 rounded-xl bg-white border border-line flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {(selectedReport.targetId.images?.[0]?.url || selectedReport.targetId.images?.[0]) && (
                      <img
                        src={selectedReport.targetId.images[0]?.url || selectedReport.targetId.images[0]}
                        alt={selectedReport.targetId.name || 'Reported experience'}
                        className="size-11 rounded-lg object-cover shrink-0 border border-line"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-ink truncate">{selectedReport.targetId.name || 'Experience'}</p>
                      {selectedReport.targetId.location && (
                        <p className="text-[11px] text-muted truncate">{selectedReport.targetId.location}</p>
                      )}
                    </div>
                  </div>
                  <Link
                    to={`/experiences/${selectedReport.targetId._id || selectedReport.targetId.id}`}
                    onClick={onCloseReview}
                    className="inline-flex items-center gap-1 text-xs font-bold text-nile-blue hover:underline shrink-0"
                  >
                    <ExternalLink className="size-3.5" /> View
                  </Link>
                </div>
              )}

              {selectedReport.targetType === 'memory' && (
                <Link to="/admin/memories" onClick={onCloseReview} className="inline-flex items-center gap-1.5 text-xs font-bold text-nile-blue hover:underline pt-1">
                  <ExternalLink className="size-3.5" />Open in Memories Moderation Center →
                </Link>
              )}
            </div>

            {selectedReport.statusHistory?.length > 0 && (
              <div className="space-y-2 text-xs">
                <span className="font-bold text-ink flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted" /> Audit Timeline
                </span>
                <div className="max-h-36 overflow-y-auto rounded-xl border border-line bg-surface p-2.5 space-y-2">
                  {selectedReport.statusHistory.map((hist, idx) => (
                    <div key={idx} className="flex items-start justify-between text-[11px] border-b border-line/40 last:border-b-0 pb-1.5">
                      <div>
                        <span className="font-semibold text-ink capitalize">{hist.status.replace(/_/g, ' ')}</span>
                        {hist.note && <span className="text-muted ml-2 italic">“{hist.note}”</span>}
                      </div>
                      <span className="text-muted text-[10px] shrink-0 ml-2">{formatReportDate(hist.changedAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.internalNotes?.length > 0 && (
              <div className="space-y-2 text-xs">
                <span className="font-bold text-ink">Internal Staff Notes</span>
                <div className="max-h-36 overflow-y-auto rounded-xl border border-line bg-surface p-2.5 space-y-2">
                  {selectedReport.internalNotes.map((item, idx) => (
                    <div key={idx} className="text-[11px] border-b border-line/40 last:border-b-0 pb-1.5">
                      <div className="flex justify-between font-semibold text-muted text-[10px]">
                        <span>{item.author?.name || 'Staff Member'}</span>
                        <span>{formatReportDate(item.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 text-ink">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={onSubmitUpdate} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-ink">Ticket Status</label>
                  <select value={formState.status} onChange={(e) => onUpdateField('status', e.target.value)} className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue">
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
                  <select value={formState.priority} onChange={(e) => onUpdateField('priority', e.target.value)} className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-ink">Assign Staff</label>
                  <select value={formState.assignedTo} onChange={(e) => onUpdateField('assignedTo', e.target.value)} className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue">
                    <option value="">Unassigned</option>
                    {assignees.map((staff) => (
                      <option key={staff._id} value={staff._id}>{staff.name} ({staff.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedReport.targetType === 'memory' && (
                <div className="space-y-1.5 p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                  <label className="font-semibold text-ink">Content Action (Hybrid Moderation Side-Effect)</label>
                  <select value={formState.resolutionAction} onChange={(e) => onUpdateField('resolutionAction', e.target.value)} className="w-full rounded-xl border border-line bg-white p-2.5 outline-none focus:border-nile-blue">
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
                    <span className="text-[10px] text-muted">Note: Destructive deletions and account suspensions require Administrator privileges.</span>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-ink">Add Internal Staff Note</label>
                <input type="text" value={formState.internalNote} onChange={(e) => onUpdateField('internalNote', e.target.value)} placeholder="Append internal comment (visible to staff only)…" className="w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-nile-blue" />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-ink">Public / User Resolution Reply</label>
                <textarea rows={2} value={formState.publicReply} onChange={(e) => onUpdateField('publicReply', e.target.value)} placeholder="Optional notice communicated to the reporter upon case resolution…" className="w-full rounded-xl border border-line p-2.5 outline-none focus:border-nile-blue" />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-ink">Administrative Resolution Rationale</label>
                <textarea rows={2} value={formState.resolutionNotes} onChange={(e) => onUpdateField('resolutionNotes', e.target.value)} placeholder="Internal review rationale or reason for closure…" className="w-full rounded-xl border border-line p-2.5 outline-none focus:border-nile-blue" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                {isAdmin ? (
                  <button type="button" onClick={() => onRequestDelete(selectedReport)} className="inline-flex items-center gap-1 text-danger text-xs font-semibold hover:underline">
                    <Trash2 className="size-3.5" /> Delete Report
                  </button>
                ) : <span />}
                <div className="flex flex-wrap justify-end gap-2">
                  <AdminButton onClick={onCloseReview}>Cancel</AdminButton>
                  <AdminButton variant="primary" type="submit" disabled={busy}>
                    {busy ? 'Saving Case…' : 'Save Case Updates'}
                  </AdminButton>
                </div>
              </div>
            </form>
          </div>
        </AdminModal>
      )}

      {deletingReport && (
        <AdminModal ariaLabel="Delete Report" onClose={onCancelDelete}>
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-4 shadow-xl sm:p-6">
            <h2 className="text-lg font-bold text-ink">Permanently Delete Report?</h2>
            <p className="text-xs text-muted">
              This action cannot be undone. Report #{deletingReport.reportCode || deletingReport._id.slice(-6)} will be removed permanently from the database.
            </p>
            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
              <AdminButton onClick={onCancelDelete}>Cancel</AdminButton>
              <AdminButton variant="danger" disabled={busy} onClick={onConfirmDelete}>
                {busy ? 'Deleting…' : 'Delete Report'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
