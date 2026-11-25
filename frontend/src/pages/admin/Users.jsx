import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserCheck, UserCog, UserX, Shield, RotateCcw } from 'lucide-react';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';
import {
  UserDrawer,
  DeactivateUserModal,
  RoleChangeModal,
  formatDate,
  formatDateTime,
  formatRelativeTime,
} from '../../components/admin/users';

const PAGE_SIZE = 20;

const statusTabs = [
  { label: 'All accounts', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Deactivated', value: 'deactivated' },
];

const roleOptions = [
  { label: 'All Roles', value: '' },
  { label: 'Tourist (User)', value: 'user' },
  { label: 'Reports Manager', value: 'reports_manager' },
  { label: 'Administrator', value: 'admin' },
];

const sortOptions = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Oldest First', value: 'createdAt' },
  { label: 'Name (A-Z)', value: 'name' },
  { label: 'Name (Z-A)', value: '-name' },
  { label: 'Recently Active', value: '-lastLoginAt' },
  { label: 'Least Recently Active', value: 'lastLoginAt' },
];

function currentAdminId() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')._id || '';
  } catch {
    return '';
  }
}

export default function Users() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Synced URL search params
  const initialStatus = searchParams.get('status') || '';
  const initialRole = searchParams.get('role') || '';
  const initialSort = searchParams.get('sort') || '-createdAt';
  const initialSearch = searchParams.get('search') || '';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [sortOption, setSortOption] = useState(initialSort);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(1);

  // Modals & Drawer State
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [deactivatingUser, setDeactivatingUser] = useState(null);
  const [roleChangeTarget, setRoleChangeTarget] = useState(null); // { user, targetRole }
  const [busyId, setBusyId] = useState('');
  const [mutationError, setMutationError] = useState('');

  // Sync state changes with URL query parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (roleFilter) params.set('role', roleFilter);
    if (sortOption && sortOption !== '-createdAt') params.set('sort', sortOption);
    if (search) params.set('search', search);
    setSearchParams(params, { replace: true });
  }, [statusFilter, roleFilter, sortOption, search, setSearchParams]);

  // Debounced search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(() => {
    const params = {
      page,
      limit: PAGE_SIZE,
      status: statusFilter || undefined,
      role: roleFilter || undefined,
      sort: sortOption || undefined,
      search: search || undefined,
    };
    return adminService.users.getAll(params);
  }, [page, statusFilter, roleFilter, sortOption, search]);

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const users = response?.data?.users || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;
  const myId = currentAdminId();

  // Quick Reactivate Action directly from table
  const handleQuickReactivate = async (user) => {
    setBusyId(user._id);
    setMutationError('');
    try {
      await adminService.users.reactivate(user._id);
      await reload();
    } catch (err) {
      setMutationError(err.message || 'Could not reactivate user.');
    } finally {
      setBusyId('');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'USER',
      render: (row) => {
        const isSelf = row._id === myId;
        return (
          <div className="flex items-center gap-3">
            {row.image ? (
              <img
                src={row.image}
                alt={row.name}
                className="size-9 rounded-full object-cover border border-line"
              />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-accent-soft font-bold text-nile-blue text-xs">
                {(row.name || '?')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-ink truncate text-xs">{row.name}</p>
                {isSelf && (
                  <span className="rounded-full bg-nile-blue/10 px-1.5 py-0.2 text-[9px] font-bold text-nile-blue">
                    You
                  </span>
                )}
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
        const isSelf = row._id === myId;
        return (
          <div className="flex items-center gap-1" title={isSelf ? 'You cannot change your own role' : undefined}>
            <select
              aria-label={`Change role for ${row.name}`}
              value={row.role}
              disabled={busyId === row._id || isSelf}
              onChange={(e) => setRoleChangeTarget({ user: row, targetRole: e.target.value })}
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
    {
      key: 'isActive',
      label: 'STATUS',
      render: (row) => (
        <StatusBadge status={row.isActive ? 'Active' : 'Deactivated'} />
      ),
    },
    {
      key: 'createdAt',
      label: 'JOINED',
      render: (row) => (
        <span className="text-xs text-muted">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'lastLoginAt',
      label: 'LAST LOGIN',
      render: (row) => (
        <span
          className="text-xs text-muted cursor-help border-b border-dotted border-line"
          title={row.lastLoginAt ? formatDateTime(row.lastLoginAt) : 'Never logged in'}
        >
          {formatRelativeTime(row.lastLoginAt)}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'ACTION',
      render: (row) => {
        const isSelf = row._id === myId;
        return (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="rounded-lg px-2 py-1 text-xs font-bold text-nile-blue hover:bg-surface transition"
              onClick={() => setSelectedUserId(row._id)}
            >
              View
            </button>

            {row.isActive ? (
              <button
                type="button"
                disabled={isSelf || busyId === row._id}
                onClick={() => setDeactivatingUser(row)}
                title={isSelf ? 'You cannot deactivate your own account' : 'Deactivate account'}
                className={`rounded-lg px-2 py-1 text-xs font-medium text-amber-700 transition ${
                  isSelf
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:bg-amber-50 hover:text-amber-800'
                }`}
              >
                Deactivate
              </button>
            ) : (
              <button
                type="button"
                disabled={busyId === row._id}
                onClick={() => handleQuickReactivate(row)}
                title="Reactivate this user account"
                className="rounded-lg px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition inline-flex items-center gap-1"
              >
                <RotateCcw className="size-3" />
                <span>Reactivate</span>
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

      {error && <AdminError message={error} onRetry={reload} />}
      {mutationError && <AdminError message={mutationError} />}

      <AdminStats
        items={[
          {
            label: 'Total accounts',
            value: String(total),
            description: 'Matching current filter',
            icon: UserCog,
          },
          {
            label: 'Active accounts',
            value: String(users.filter((u) => u.isActive).length),
            description: 'On current page',
            icon: UserCheck,
          },
          {
            label: 'Deactivated accounts',
            value: String(users.filter((u) => !u.isActive).length),
            description: 'On current page',
            icon: UserX,
          },
          {
            label: 'Staff members',
            value: String(users.filter((u) => u.role === 'admin' || u.role === 'reports_manager').length),
            description: 'Admin & Safety Staff on page',
            icon: Shield,
          },
        ]}
      />

      {/* Status Filter Tabs */}
      <AdminTabs
        active={statusFilter}
        onChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        tabs={statusTabs.map((item) => ({
          ...item,
          count: item.value === statusFilter ? String(total) : '',
        }))}
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <AdminSearch
            value={searchInput}
            onChange={setSearchInput}
            placeholder="Search users by name or email…"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Role Filter */}
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-white px-3 text-xs text-ink transition focus:border-nile-blue focus:outline-none"
          >
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Sort Option */}
          <select
            aria-label="Sort users"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-white px-3 text-xs text-ink transition focus:border-nile-blue focus:outline-none"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      {loading && !response ? (
        <AdminLoading label="Loading user accounts…" />
      ) : (
        <AdminTable
          columns={columns}
          rows={users}
          page={page}
          onPageChange={setPage}
          serverPagination
          serverPageSize={PAGE_SIZE}
          totalRows={total}
          totalPages={totalPages}
          label={`Showing ${users.length} users on page ${page}`}
        />
      )}

      {/* User Detail Drawer */}
      <UserDrawer
        userId={selectedUserId}
        currentAdminId={myId}
        open={Boolean(selectedUserId)}
        onClose={() => setSelectedUserId(null)}
        onDeactivateClick={(u) => setDeactivatingUser(u)}
        onRoleChangeClick={(u) => setRoleChangeTarget({ user: u, targetRole: u.role === 'admin' ? 'user' : 'admin' })}
        onUserUpdated={reload}
      />

      {/* Deactivate User Modal */}
      {deactivatingUser && (
        <DeactivateUserModal
          user={deactivatingUser}
          onClose={() => setDeactivatingUser(null)}
          onSuccess={() => {
            reload();
          }}
        />
      )}

      {/* Role Change Modal */}
      {roleChangeTarget && (
        <RoleChangeModal
          user={roleChangeTarget.user}
          targetRole={roleChangeTarget.targetRole}
          onClose={() => setRoleChangeTarget(null)}
          onSuccess={() => {
            reload();
          }}
        />
      )}
    </main>
  );
}
