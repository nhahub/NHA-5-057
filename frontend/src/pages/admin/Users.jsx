import { useCallback, useEffect, useState } from 'react';
import { UserCheck, UserCog, UserX } from 'lucide-react';
import AdminTable, { AdminTabs } from '../../components/admin/AdminTable';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';

const PAGE_SIZE = 20;
const statusFilters = [
  { label: 'All accounts', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

function currentAdminId() {
  try { return JSON.parse(localStorage.getItem('user') || '{}')._id || ''; } catch { return ''; }
}

export default function Users() {
  const [filter, setFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [mutationError, setMutationError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(() => adminService.users.getAll({ page, limit: PAGE_SIZE, status: filter || undefined, search: search || undefined }), [page, filter, search]);
  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const users = response?.data?.users || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;

  const changeRole = async (user, role) => {
    if (user.role === role) return;
    setBusyId(user._id);
    setMutationError('');
    try { await adminService.users.updateRole(user._id, role); await reload(); }
    catch (requestError) { setMutationError(requestError.message || 'Could not update user role.'); }
    finally { setBusyId(''); }
  };

  const deleteUser = async () => {
    if (!deleting) return;
    setBusyId(deleting._id);
    setMutationError('');
    try { await adminService.users.remove(deleting._id); setDeleting(null); setViewing(null); await reload(); }
    catch (requestError) { setMutationError(requestError.message || 'Could not delete user.'); }
    finally { setBusyId(''); }
  };

  const columns = [
    { key: 'name', label: 'USER', render: (row) => <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-accent-soft font-bold text-nile-blue">{(row.name || '?').split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><div><p className="font-bold">{row.name}</p><p className="mt-1 text-[10px] text-muted">{row.email}</p></div></div> },
    { key: 'createdAt', label: 'JOINED', render: (row) => formatDate(row.createdAt) },
    { key: 'role', label: 'ROLE', render: (row) => <select aria-label={`Change role for ${row.name}`} value={row.role} disabled={busyId === row._id || row._id === currentAdminId()} onChange={(event) => changeRole(row, event.target.value)} className="h-9 max-w-32 rounded-lg border border-line bg-white px-2 text-xs dark:border-white/10 dark:bg-nile-navy"><option value="user">User</option><option value="admin">Admin</option></select> },
    { key: 'isActive', label: 'STATUS', render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} /> },
    { key: 'action', label: 'ACTION', render: (row) => <button className="min-h-10 px-2 font-bold text-nile-blue" onClick={() => setViewing(row)}>View profile</button> },
  ];

  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="COMMUNITY / USERS" title="User management" description="Review real ECHO accounts and manage roles. Account activation controls are not available in the current API." />
    {error && <AdminError message={error} onRetry={reload} />}
    {mutationError && <AdminError message={mutationError} />}
    <AdminStats items={[{ label: 'Matching accounts', value: String(total), description: 'Server-side filter count', icon: UserCog }, { label: 'Active on this page', value: String(users.filter((user) => user.isActive).length), description: 'Current result page', icon: UserCheck }, { label: 'Inactive on this page', value: String(users.filter((user) => !user.isActive).length), description: 'Current result page', icon: UserX }]} />
    <AdminTabs active={filter} onChange={(value) => { setFilter(value); setPage(1); }} tabs={statusFilters.map((item) => ({ ...item, count: item.value === filter ? String(total) : '' }))} />
    <AdminSearch value={searchInput} onChange={setSearchInput} placeholder="Search user name or email" />
    {loading && !response ? <AdminLoading label="Loading users…" /> : <AdminTable columns={columns} rows={users} page={page} onPageChange={setPage} serverPagination serverPageSize={PAGE_SIZE} totalRows={total} totalPages={totalPages} label={`Showing ${users.length} users on page ${page}`} />}
    <AdminDrawer open={Boolean(viewing)} title={viewing?.name} onClose={() => setViewing(null)}>{viewing && <div className="space-y-3"><StatusBadge status={viewing.isActive ? 'Active' : 'Inactive'} /><p>{viewing.email}</p><p>Role: {viewing.role}</p><p className="text-muted">Joined {formatDate(viewing.createdAt)}</p><AdminButton variant="danger" disabled={viewing._id === currentAdminId()} onClick={() => setDeleting(viewing)}>Delete account</AdminButton></div>}</AdminDrawer>
    {deleting && <AdminModal ariaLabel="Delete user" onClose={() => setDeleting(null)}><div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl dark:bg-nile-navy"><h2 className="text-lg font-bold">Permanently delete this account?</h2><p className="text-sm text-muted">The backend uses a hard delete for administrator user deletion.</p><div className="flex justify-end gap-2"><AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton><AdminButton variant="danger" disabled={Boolean(busyId)} onClick={deleteUser}>{busyId ? 'Deleting…' : 'Delete user'}</AdminButton></div></div></AdminModal>}
  </main>;
}

function formatDate(value) { const date = new Date(value); return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(); }
