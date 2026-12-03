import { useState } from 'react';
import AdminModal, { AdminButton } from '../AdminModal';
import adminService from '../../../services/admin.service';

export default function RoleChangeModal({ user, targetRole, onClose, onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!user || !targetRole) return null;

  const handleConfirm = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMessage('');

    try {
      await adminService.users.updateRole(user._id, targetRole);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      const code = err.response?.data?.code || err.code;
      const serverMsg = err.response?.data?.message || err.message;

      if (code === 'LAST_ADMIN') {
        setErrorMessage('Cannot remove privileges from the last active administrator. Another active administrator must exist.');
      } else if (code === 'SELF_ROLE_CHANGE') {
        setErrorMessage('Administrators cannot modify their own administrative role.');
      } else {
        setErrorMessage(serverMsg || 'Failed to update account role.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminModal ariaLabel="Confirm Role Change" onClose={onClose}>
      <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-4 shadow-xl sm:p-6">
        <h2 className="text-lg font-bold text-ink">Change Account Role?</h2>

        <p className="text-xs text-muted leading-relaxed">
          Update role for <strong>{user.name}</strong> from{' '}
          <span className="font-semibold text-ink">{user.role}</span> to{' '}
          <span className="font-semibold text-nile-blue">{targetRole}</span>.
        </p>

        {errorMessage && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="rounded-xl bg-surface p-3 text-xs space-y-1.5 text-muted border border-line">
          {targetRole === 'reports_manager' && (
            <p>
              <strong>Trust & Safety Manager:</strong> Grants access to triage community reports,
              review place submissions, and moderate memory feeds. Does NOT grant access to trips,
              experiences, users, or platform settings.
            </p>
          )}
          {targetRole === 'admin' && (
            <p>
              <strong>Full Administrator:</strong> Grants unrestricted access to all admin operations,
              including catalog management, user accounts, and system configuration.
            </p>
          )}
          {targetRole === 'user' && (
            <p>
              <strong>Standard Tourist:</strong> Revokes staff privileges. User will only have public access.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-line">
          <AdminButton onClick={onClose} disabled={busy}>
            Cancel
          </AdminButton>
          <AdminButton variant="primary" disabled={busy} onClick={handleConfirm}>
            {busy ? 'Updating…' : 'Confirm Role Change'}
          </AdminButton>
        </div>
      </div>
    </AdminModal>
  );
}
