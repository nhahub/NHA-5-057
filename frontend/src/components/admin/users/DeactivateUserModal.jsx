import { useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import AdminModal, { AdminButton } from '../AdminModal';
import adminService from '../../../services/admin.service';

const QUICK_REASONS = [
  'Violation of community rules',
  'Spam or automated activity',
  'Requested by user',
  'Security concern',
  'Other',
];

export default function DeactivateUserModal({ user, onClose, onSuccess }) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!user) return null;

  const trimmedLength = reason.trim().length;
  const isValid = trimmedLength >= 5 && trimmedLength <= 300;

  const handleDeactivate = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    setErrorMessage('');

    try {
      await adminService.users.deactivate(user._id, reason.trim());
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      const code = err.response?.data?.code || err.code;
      const serverMsg = err.response?.data?.message || err.message;

      if (code === 'LAST_ADMIN') {
        setErrorMessage('Cannot deactivate the last active administrator. Another active administrator must exist.');
      } else if (code === 'SELF_DEACTIVATION') {
        setErrorMessage('You cannot deactivate your own account from the admin dashboard.');
      } else if (code === 'REASON_REQUIRED') {
        setErrorMessage('A reason between 5 and 300 characters is required.');
      } else {
        setErrorMessage(serverMsg || 'Failed to deactivate user.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminModal ariaLabel="Deactivate User Account" onClose={onClose}>
      <div className="w-full max-w-lg space-y-5 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
            <AlertTriangle className="size-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-ink">Deactivate User Account</h2>
            <p className="mt-0.5 break-all text-xs text-muted">
              Account: <strong className="text-ink">{user.name}</strong> ({user.email})
            </p>
          </div>
        </div>

        {/* Warning Callout */}
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-3.5 text-xs text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldAlert className="size-4" />
            <span>Consequences of Deactivation</span>
          </div>
          <p className="leading-relaxed text-[11px] text-amber-800">
            The user is signed out of every request immediately and cannot log in. Their content
            (trips, memories, and reports) is kept safely in the database and can be reactivated anytime.
          </p>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
            {errorMessage}
          </div>
        )}

        {/* Quick Reason Chips */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted">
            Quick Reason Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REASONS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setReason(preset)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  reason === preset
                    ? 'bg-nile-blue text-white'
                    : 'bg-surface hover:bg-surface-elevated text-ink border border-line'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Reason Textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="deactivation-reason" className="text-xs font-bold uppercase tracking-wider text-muted">
              Deactivation Reason <span className="text-red-500">*</span>
            </label>
            <span
              className={`text-[11px] font-mono ${
                trimmedLength < 5 || trimmedLength > 300 ? 'text-red-500 font-bold' : 'text-muted'
              }`}
            >
              {trimmedLength} / 300
            </span>
          </div>
          <textarea
            id="deactivation-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this account is being deactivated (min 5 chars)..."
            className="w-full rounded-xl border border-line bg-white p-3 text-xs text-ink placeholder:text-muted focus:border-nile-blue focus:outline-none"
          />
          {trimmedLength > 0 && trimmedLength < 5 && (
            <p className="text-[10px] text-red-500">Reason must be at least 5 characters.</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-line">
          <AdminButton onClick={onClose} disabled={submitting}>
            Cancel
          </AdminButton>
          <AdminButton
            variant="danger"
            disabled={!isValid || submitting}
            onClick={handleDeactivate}
          >
            {submitting ? 'Deactivating…' : 'Deactivate Account'}
          </AdminButton>
        </div>
      </div>
    </AdminModal>
  );
}
