import { RotateCcw, Shield, UserCheck, UserCog, UserX } from 'lucide-react';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { PageHeader } from './Dashboard';
import {
  DeactivateUserModal,
  RoleChangeModal,
  UserDrawer,
  formatDate,
  formatDateTime,
  formatRelativeTime,
} from '../../components/admin/users';
import {
  ADMIN_USERS_PAGE_SIZE,
  USER_ROLE_OPTIONS,
  USER_SORT_OPTIONS,
  USER_STATUS_TABS,
  useAdminUsers,
} from '../../hooks/admin/useAdminUsers';

/**
 * Admin User Management page: account directory, role assignments, and deactivation controls.
 */
export default function Users() {
  const u = useAdminUsers();

  const columns = [
    {
      key: 'name',
      label: 'USER',
      render: (row) => {
        const isSelf = row._id === u.myId;
        return (
          <div className="flex items-center gap-3">
            {row.image ? (
              <img src={row.image} alt={row.name} className="size-9 rounded-full object-cover border border-line" />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft font-bold text-nile-blue text-xs">
                {(row.name || '?').split(' ').map((p) => p[0]).join('').slice(0, 2)}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-ink truncate text-xs">{row.name}</p>
                {isSelf && <span className="rounded-full bg-nile-blue/10 px-1.5 py-0.2 text-[9px] font-bold text-nile-blue">You</span>}
              </div>
              <p className="text-[10px] text-muted truncate">{row.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      label: 'ROLE',
      render: (row) => {
        const isSelf = row._id === u.myId;
        return (
          <div className="flex items-center gap-1" title={isSelf ? 'You cannot change your own role' : undefined}>
            <select
              aria-label={`Change role for ${row.name}`}
              value={row.role}
              disabled={u.busyId === row._id || isSelf}
              onChange={(e) => u.setRoleChangeTarget({ user: row, targetRole: e.target.value })}
              className={`h-8 max-w-36 rounded-lg border border-line bg-white px-2 text-xs text-ink transition focus:border-nile-blue focus:outline-none ${
                isSelf ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-nile-blue/50'
              }`}
            >
              <option value="user">Tourist (User)</option>
              <option value="reports_manager">Reports Manager</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
        );
      },
    },
    { key: 'isActive', label: 'STATUS', render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Deactivated'} /> },
    { key: 'createdAt', label: 'JOINED', render: (row) => <span className="text-xs text-muted">{formatDate(row.createdAt)}</span> },
    {
      key: 'lastLoginAt',
      label: 'LAST LOGIN',
      render: (row) => (
        <span className="text-xs text-muted cursor-help border-b border-dotted border-line" title={row.lastLoginAt ? formatDateTime(row.lastLoginAt) : 'Never logged in'}>
          {formatRelativeTime(row.lastLoginAt)}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'ACTION',
      render: (row) => {
        const isSelf = row._id === u.myId;
        return (
          <div className="flex items-center gap-1.5">
            <button type="button" className="rounded-lg px-2 py-1 text-xs font-bold text-nile-blue hover:bg-surface transition" onClick={() => u.setSelectedUserId(row._id)}>
              View
            </button>
            {row.isActive ? (
              <button
                type="button"
                disabled={isSelf || u.busyId === row._id}
                onClick={() => u.setDeactivatingUser(row)}
                title={isSelf ? 'You cannot deactivate your own account' : 'Deactivate account'}
                className={`rounded-lg px-2 py-1 text-xs font-medium text-amber-700 transition ${isSelf ? 'opacity-40 cursor-not-allowed' : 'hover:bg-amber-50 hover:text-amber-800'}`}
              >
                Deactivate
              </button>
            ) : (
              <button type="button" disabled={u.busyId === row._id} onClick={() => u.handleQuickReactivate(row)} title="Reactivate this user account" className="rounded-lg px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition inline-flex items-center gap-1">
                <RotateCcw className="size-3" /><span>Reactivate</span>
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="COMMUNITY / ACCESS MANAGEMENT"
        title="User management"
        description="Audit slow voyager accounts, manage staff permissions, and inspect user activity dossiers. Deactivation safely invalidates authentication without content loss."
      />

      {u.error && <AdminError message={u.error} onRetry={u.reload} />}
      {u.mutationError && <AdminError message={u.mutationError} />}

      <AdminStats
        items={[
          { label: 'Total accounts', value: String(u.total), description: 'Matching current filter', icon: UserCog },
          { label: 'Active accounts', value: String(u.users.filter((x) => x.isActive).length), description: 'On current page', icon: UserCheck },
          { label: 'Deactivated accounts', value: String(u.users.filter((x) => !x.isActive).length), description: 'On current page', icon: UserX },
          { label: 'Staff members', value: String(u.users.filter((x) => x.role === 'admin' || x.role === 'reports_manager').length), description: 'Admin & Safety Staff on page', icon: Shield },
        ]}
      />

      <AdminTabs
        active={u.statusFilter}
        onChange={(val) => { u.setStatusFilter(val); u.setPage(1); }}
        tabs={USER_STATUS_TABS.map((item) => ({ ...item, count: item.value === u.statusFilter ? String(u.total) : '' }))}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <AdminSearch value={u.searchInput} onChange={u.setSearchInput} placeholder="Search users by name or email…" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Filter by role" value={u.roleFilter} onChange={(e) => { u.setRoleFilter(e.target.value); u.setPage(1); }} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-xs text-ink transition focus:border-nile-blue focus:outline-none">
            {USER_ROLE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <select aria-label="Sort users" value={u.sortOption} onChange={(e) => { u.setSortOption(e.target.value); u.setPage(1); }} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-xs text-ink transition focus:border-nile-blue focus:outline-none">
            {USER_SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
      </div>

      {u.loading && !u.response ? (
        <AdminLoading label="Loading user accounts…" />
      ) : (
        <AdminTable
          columns={columns}
          rows={u.users}
          page={u.page}
          onPageChange={u.setPage}
          serverPagination
          serverPageSize={ADMIN_USERS_PAGE_SIZE}
          totalRows={u.total}
          totalPages={u.totalPages}
          label={`Showing ${u.users.length} users on page ${u.page}`}
        />
      )}

      <UserDrawer
        userId={u.selectedUserId}
        currentAdminId={u.myId}
        open={Boolean(u.selectedUserId)}
        onClose={() => u.setSelectedUserId(null)}
        onDeactivateClick={u.setDeactivatingUser}
        onRoleChangeClick={(user) => u.setRoleChangeTarget({ user, targetRole: user.role === 'admin' ? 'user' : 'admin' })}
        onUserUpdated={u.reload}
      />

      {u.deactivatingUser && (
        <DeactivateUserModal user={u.deactivatingUser} onClose={() => u.setDeactivatingUser(null)} onSuccess={u.reload} />
      )}

      {u.roleChangeTarget && (
        <RoleChangeModal user={u.roleChangeTarget.user} targetRole={u.roleChangeTarget.targetRole} onClose={() => u.setRoleChangeTarget(null)} onSuccess={u.reload} />
      )}
    </main>
  );
}
