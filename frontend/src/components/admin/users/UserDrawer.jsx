import { useEffect, useState, useCallback } from 'react';
import {
  Clock,
  Calendar,
  AlertTriangle,
  RotateCcw,
  UserX,
  MapPin,
  Map,
  Images,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminDrawer from '../AdminDrawer';
import { AdminButton } from '../AdminModal';
import StatusBadge from '../StatusBadge';
import { AdminError, AdminLoading } from '../AdminDataState';
import UserStats from './UserStats';
import { formatDate, formatDateTime, formatRelativeTime } from './userHelpers';
import adminService from '../../../services/admin.service';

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
      .then((res) => {
        setSummary(res?.data || null);
      })
      .catch((err) => {
        setError(err.message || 'Could not load user activity summary.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [userId]);

  useEffect(() => {
    if (!open || !userId) {
      return;
    }
    const timer = setTimeout(() => {
      loadSummary();
    }, 0);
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
    <AdminDrawer
      open={open}
      title={user?.name || 'User Profile'}
      onClose={onClose}
    >
      {loading && !summary && <AdminLoading label="Loading account dossier…" />}

      {error && <AdminError message={error} onRetry={loadSummary} />}

      {actionError && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {user && (
        <div className="space-y-6 pb-6 text-ink">
          {/* 1. Profile Header */}
          <div className="flex items-start gap-3.5 border-b border-line pb-5">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="size-14 rounded-2xl object-cover border border-line"
              />
            ) : (
              <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft font-extrabold text-nile-blue text-lg">
                {(user.name || '?')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </span>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-ink text-base truncate">{user.name}</h3>
                {isSelf && (
                  <span className="rounded-full bg-nile-blue/10 px-2 py-0.5 text-[10px] font-bold text-nile-blue">
                    You
                  </span>
                )}
              </div>
              <p className="text-xs text-muted truncate">{user.email}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="rounded-lg bg-surface border border-line px-2 py-0.5 text-[11px] font-semibold text-ink">
                  {user.role}
                </span>
                <StatusBadge status={user.isActive ? 'Active' : 'Deactivated'} />
              </div>
            </div>
          </div>

          {/* 2. Deactivation Banner (prominent if deactivated) */}
          {user.isActive === false && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
              <div className="flex items-center gap-2 font-bold text-amber-900 text-xs">
                <AlertTriangle className="size-4 shrink-0 text-amber-600" />
                <span>Account Currently Deactivated</span>
              </div>
              <div className="text-xs text-amber-800 space-y-1">
                <p>
                  <strong>Reason:</strong> {user.deactivationReason || 'No specific reason recorded.'}
                </p>
                {user.deactivatedBy && (
                  <p className="text-[11px] text-amber-700">
                    <strong>Deactivated by:</strong>{' '}
                    {user.deactivatedBy.name || user.deactivatedBy.email}
                  </p>
                )}
                {user.deactivatedAt && (
                  <p className="text-[11px] text-amber-700">
                    <strong>Date:</strong> {formatDateTime(user.deactivatedAt)}
                  </p>
                )}
              </div>
              <div className="pt-1">
                <AdminButton
                  variant="primary"
                  disabled={reactivating}
                  onClick={handleReactivate}
                >
                  <RotateCcw className="size-3.5 mr-1" />
                  {reactivating ? 'Reactivating…' : 'Reactivate Account'}
                </AdminButton>
              </div>
            </div>
          )}

          {/* 3. Account Metadata Grid */}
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
              <p
                className="font-semibold text-ink mt-1 truncate"
                title={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Never'}
              >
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

          {/* 4. Activity & Deep-Linked Stats */}
          <UserStats userId={user._id} stats={stats} />

          {/* 5. Recent Trips (Last 5) */}
          <div className="space-y-2.5 border-t border-line pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Map className="size-3.5 text-nile-blue" />
                Recent Trips ({recent.trips?.length || 0})
              </h4>
              <Link
                to={`/admin/trips?user=${encodeURIComponent(user._id)}`}
                className="text-[11px] font-bold text-nile-blue hover:underline flex items-center gap-0.5"
              >
                <span>All trips</span>
                <ExternalLink className="size-3" />
              </Link>
            </div>

            {(!recent.trips || recent.trips.length === 0) ? (
              <p className="text-xs text-muted italic">No trips planned yet.</p>
            ) : (
              <div className="space-y-1.5">
                {recent.trips.map((trip) => (
                  <div
                    key={trip._id}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface/40 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-ink truncate">{trip.title || 'Untitled Trip'}</p>
                      <p className="text-[10px] text-muted">{trip.destination || 'Egypt'}</p>
                    </div>
                    <span className="text-[10px] text-muted shrink-0">
                      {formatDate(trip.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. Recent Memories (Last 5) */}
          <div className="space-y-2.5 border-t border-line pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Images className="size-3.5 text-nile-blue" />
                Recent Memories ({recent.memories?.length || 0})
              </h4>
              <Link
                to={`/admin/memories?user=${encodeURIComponent(user._id)}`}
                className="text-[11px] font-bold text-nile-blue hover:underline flex items-center gap-0.5"
              >
                <span>All memories</span>
                <ExternalLink className="size-3" />
              </Link>
            </div>

            {(!recent.memories || recent.memories.length === 0) ? (
              <p className="text-xs text-muted italic">No memories shared yet.</p>
            ) : (
              <div className="space-y-1.5">
                {recent.memories.map((mem) => (
                  <div
                    key={mem._id}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface/40 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-ink truncate">{mem.title || 'Untitled Memory'}</p>
                      <span className="text-[10px] text-muted capitalize">
                        Status: {mem.moderationStatus || 'approved'}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted shrink-0">
                      {formatDate(mem.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7. Footer Actions */}
          <div className="flex flex-col gap-2 border-t border-line pt-5">
            <div className="flex gap-2">
              <AdminButton
                className="flex-1"
                disabled={isSelf}
                onClick={() => onRoleChangeClick && onRoleChangeClick(user)}
                title={isSelf ? 'You cannot change your own role' : 'Modify user permissions'}
              >
                Change Role
              </AdminButton>

              {user.isActive ? (
                <AdminButton
                  variant="danger"
                  className="flex-1"
                  disabled={isSelf}
                  onClick={() => onDeactivateClick && onDeactivateClick(user)}
                  title={isSelf ? 'You cannot deactivate your own account' : 'Deactivate user account'}
                >
                  <UserX className="size-3.5 mr-1" />
                  Deactivate
                </AdminButton>
              ) : (
                <AdminButton
                  variant="primary"
                  className="flex-1"
                  disabled={reactivating}
                  onClick={handleReactivate}
                >
                  <RotateCcw className="size-3.5 mr-1" />
                  {reactivating ? 'Reactivating…' : 'Reactivate'}
                </AdminButton>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminDrawer>
  );
}
