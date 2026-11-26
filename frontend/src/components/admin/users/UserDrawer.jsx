import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Calendar, Clock, MapPin, RotateCcw, UserX } from 'lucide-react';
import AdminDrawer from '../AdminDrawer';
import { AdminButton } from '../AdminModal';
import StatusBadge from '../StatusBadge';
import { AdminError, AdminLoading } from '../AdminDataState';
import UserStats from './UserStats';
import UserDrawerActivity from './UserDrawerActivity';
import { formatDate, formatDateTime, formatRelativeTime } from './userHelpers';
import adminService from '../../../services/admin.service';

/**
 * Slide-over admin user dossier drawer with activity stats, recent items, and account actions.
 */
export default function UserDrawer({
  userId,
  currentAdminId,
  open,
  onClose,
  onDeactivateClick,
  onRoleChangeClick,
  onUserUpdated,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [reactivating, setReactivating] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadSummary = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    setError('');
    setActionError('');
    adminService.users
      .getSummary(userId)
      .then((res) => setSummary(res?.data || null))
      .catch((err) => setError(err.message || 'Could not load user activity summary.'))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!open || !userId) return;
    const timer = setTimeout(() => loadSummary(), 0);
    return () => clearTimeout(timer);
  }, [open, userId, loadSummary]);

  const handleReactivate = async () => {
    if (!userId || reactivating) return;
    setReactivating(true);
    setActionError('');
    try {
      await adminService.users.reactivate(userId);
      await loadSummary();
      if (onUserUpdated) onUserUpdated();
    } catch (err) {
      setActionError(err.message || 'Could not reactivate account.');
    } finally {
      setReactivating(false);
    }
  };

  const user = summary?.user;
  const stats = summary?.stats;
  const recent = summary?.recent || {};
  const isSelf = user?._id === currentAdminId;

  return (
    <AdminDrawer open={open} title={user?.name || 'User Profile'} onClose={onClose}>
      {loading && !summary && <AdminLoading label="Loading account dossier…" />}
      {error && <AdminError message={error} onRetry={loadSummary} />}
      {actionError && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">{actionError}</div>}

      {user && (
        <div className="space-y-6 pb-6 text-ink">
          <div className="flex items-start gap-3.5 border-b border-line pb-5">
            {user.image ? (
              <img src={user.image} alt={user.name} className="size-14 rounded-2xl object-cover border border-line" />
            ) : (
              <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft font-extrabold text-nile-blue text-lg">
                {(user.name || '?').split(' ').map((p) => p[0]).join('').slice(0, 2)}
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-ink text-base truncate">{user.name}</h3>
                {isSelf && <span className="rounded-full bg-nile-blue/10 px-2 py-0.5 text-[10px] font-bold text-nile-blue">You</span>}
              </div>
              <p className="text-xs text-muted truncate">{user.email}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="rounded-lg bg-surface border border-line px-2 py-0.5 text-[11px] font-semibold text-ink">{user.role}</span>
                <StatusBadge status={user.isActive ? 'Active' : 'Deactivated'} />
              </div>
            </div>
          </div>

          {user.isActive === false && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
              <div className="flex items-center gap-2 font-bold text-amber-900 text-xs">
                <AlertTriangle className="size-4 shrink-0 text-amber-600" />
                <span>Account Currently Deactivated</span>
              </div>
              <div className="text-xs text-amber-800 space-y-1">
                <p><strong>Reason:</strong> {user.deactivationReason || 'No specific reason recorded.'}</p>
                {user.deactivatedBy && (
                  <p className="text-[11px] text-amber-700"><strong>Deactivated by:</strong> {user.deactivatedBy.name || user.deactivatedBy.email}</p>
                )}
                {user.deactivatedAt && (
                  <p className="text-[11px] text-amber-700"><strong>Date:</strong> {formatDateTime(user.deactivatedAt)}</p>
                )}
              </div>
              <div className="pt-1">
                <AdminButton variant="primary" disabled={reactivating} onClick={handleReactivate}>
                  <RotateCcw className="size-3.5 mr-1" />
                  {reactivating ? 'Reactivating…' : 'Reactivate Account'}
                </AdminButton>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-line bg-surface/30 p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted flex items-center gap-1">
                <Calendar className="size-3 text-muted" /> Joined
              </span>
              <p className="font-semibold text-ink mt-1">{formatDate(user.createdAt)}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface/30 p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted flex items-center gap-1">
                <Clock className="size-3 text-muted" /> Last Login
              </span>
              <p className="font-semibold text-ink mt-1 truncate" title={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Never'}>
                {formatRelativeTime(user.lastLoginAt)}
              </p>
            </div>
            {user.location && (
              <div className="col-span-2 rounded-xl border border-line bg-surface/30 p-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted flex items-center gap-1">
                  <MapPin className="size-3 text-muted" /> Location
                </span>
                <p className="font-semibold text-ink mt-1">{user.location}</p>
              </div>
            )}
            {user.bio && (
              <div className="col-span-2 rounded-xl border border-line bg-surface/30 p-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Bio</span>
                <p className="text-muted mt-1 text-xs italic">{user.bio}</p>
              </div>
            )}
          </div>

          <UserStats userId={user._id} stats={stats} />
          <UserDrawerActivity userId={user._id} recent={recent} />

          <div className="flex gap-2 border-t border-line pt-5">
            <AdminButton className="flex-1" disabled={isSelf} onClick={() => onRoleChangeClick && onRoleChangeClick(user)} title={isSelf ? 'You cannot change your own role' : 'Modify user permissions'}>
              Change Role
            </AdminButton>
            {user.isActive ? (
              <AdminButton variant="danger" className="flex-1" disabled={isSelf} onClick={() => onDeactivateClick && onDeactivateClick(user)} title={isSelf ? 'You cannot deactivate your own account' : 'Deactivate user account'}>
                <UserX className="size-3.5 mr-1" />Deactivate
              </AdminButton>
            ) : (
              <AdminButton variant="primary" className="flex-1" disabled={reactivating} onClick={handleReactivate}>
                <RotateCcw className="size-3.5 mr-1" />{reactivating ? 'Reactivating…' : 'Reactivate'}
              </AdminButton>
            )}
          </div>
        </div>
      )}
    </AdminDrawer>
  );
}
