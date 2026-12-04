import { EyeOff, RotateCcw } from 'lucide-react';
import AdminModal, { AdminButton } from '../AdminModal';
import StatusBadge from '../StatusBadge';

// Inspection, moderation confirmation, and delete confirmation modals for admin memories.
export default function AdminMemoryModals({
  inspecting,
  onCloseInspect,
  moderating,
  onCloseModerate,
  onStartModerate,
  moderationNotes,
  onChangeNotes,
  onConfirmModerate,
  deleting,
  deleteError,
  onCloseDelete,
  onConfirmDelete,
  busy,
}) {
  return (
    <>
      {inspecting && (
        <AdminModal ariaLabel="Inspect Memory Story" onClose={onCloseInspect}>
          <div className="w-full max-w-2xl space-y-4 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
              <div className="min-w-0 flex-1 break-words">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Memory Inspection</span>
                <h2 className="text-lg font-bold text-ink">{inspecting.title}</h2>
              </div>
              <StatusBadge status={inspecting.moderationStatus || 'approved'} />
            </div>

            {inspecting.images?.length > 0 && (
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto rounded-xl">
                {inspecting.images.map((url, idx) => (
                  <img key={idx} src={url} alt={`Story photo ${idx + 1}`} className="h-40 w-full object-cover rounded-lg" />
                ))}
              </div>
            )}

            <div className="space-y-2 text-xs">
              <p className="text-sm text-ink leading-relaxed whitespace-pre-line">{inspecting.description}</p>
              <div className="rounded-xl bg-surface p-3 space-y-1.5 text-muted">
                <p><strong>Traveler:</strong> {inspecting.user?.name} ({inspecting.user?.email || 'N/A'})</p>
                <p><strong>Associated Experience:</strong> {inspecting.experience?.name || 'General Story'}</p>
                <p><strong>Associated Trip:</strong> {inspecting.trip?.title || 'Not linked to a trip'}</p>
                <p><strong>Rating:</strong> {inspecting.rating} / 5 Stars</p>
                <p><strong>Active Reports:</strong> {inspecting.reportCount || 0}</p>
                {inspecting.moderationNotes && <p><strong>Moderator Notes:</strong> {inspecting.moderationNotes}</p>}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
              <AdminButton onClick={onCloseInspect}>Close</AdminButton>
              {inspecting.moderationStatus === 'hidden' ? (
                <AdminButton variant="primary" onClick={() => onStartModerate({ memory: inspecting, targetStatus: 'approved' })}>
                  <RotateCcw className="size-3.5" />Restore to Public
                </AdminButton>
              ) : (
                <AdminButton variant="danger" onClick={() => onStartModerate({ memory: inspecting, targetStatus: 'hidden' })}>
                  <EyeOff className="size-3.5" />Hide from Public
                </AdminButton>
              )}
            </div>
          </div>
        </AdminModal>
      )}

      {moderating && (
        <AdminModal ariaLabel="Confirm Moderation Change" onClose={onCloseModerate}>
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <h2 className="text-lg font-bold text-ink">
              {moderating.targetStatus === 'hidden' ? 'Hide Memory Story?' : 'Restore Memory Story?'}
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              {moderating.targetStatus === 'hidden'
                ? `Hiding “${moderating.memory.title}” will remove it from the public travel feed. The record remains safely archived in the database for future review.`
                : `Restoring “${moderating.memory.title}” will publish it back onto the public memories wall immediately.`}
            </p>
            <div className="space-y-1.5">
              <label htmlFor="moderation-notes" className="text-xs font-semibold text-ink">
                Internal Review Notes (Optional)
              </label>
              <textarea
                id="moderation-notes" rows={3} value={moderationNotes}
                onChange={(e) => onChangeNotes(e.target.value)}
                placeholder="Reason for hiding, moderation rationale, or reviewer comments…"
                className="w-full rounded-xl border border-line p-3 text-xs outline-none focus:border-nile-blue"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <AdminButton onClick={onCloseModerate}>Cancel</AdminButton>
              <AdminButton variant={moderating.targetStatus === 'hidden' ? 'danger' : 'primary'} disabled={busy} onClick={onConfirmModerate}>
                {busy ? 'Saving…' : `Confirm ${moderating.targetStatus === 'hidden' ? 'Hide' : 'Restore'}`}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      {deleting && (
        <AdminModal ariaLabel="Delete Memory Record" onClose={onCloseDelete}>
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <h2 className="text-lg font-bold text-ink">Delete this memory?</h2>
            {deleteError && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                {deleteError}
              </p>
            )}
            <p className="text-xs text-muted leading-relaxed">
              “{deleting.title}” will be soft-deleted by the backend. It will no longer appear on public or moderation feeds.
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <AdminButton onClick={onCloseDelete}>Cancel</AdminButton>
              <AdminButton variant="danger" disabled={busy} onClick={onConfirmDelete}>
                {busy ? 'Deleting…' : 'Delete Memory'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
