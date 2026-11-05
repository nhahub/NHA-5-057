import { useCallback, useEffect, useState } from 'react';
import { CircleCheck, Clock3, Landmark, MapPin, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminModal from '../../components/admin/AdminModal';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { PageHeader } from './Dashboard';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';

const PAGE_SIZE = 10;

export default function Experiences() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [mutationError, setMutationError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(() => adminService.experiences.getAll({
    page,
    limit: PAGE_SIZE,
    ...(search && { search }),
    ...(category && { category }),
    ...(status && { isActive: status === 'Active' ? 'true' : 'false' }),
  }), [page, search, category, status]);
  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const records = response?.data?.experiences || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;
  const getCategoryOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: categoryResponse } = useAdminResource(getCategoryOptions);
  const categories = categoryResponse?.data?.categories || [];
  const selectClass = 'h-10 min-w-0 w-full rounded-[10px] border border-line bg-white px-3 text-sm sm:w-auto sm:text-xs dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand';
  const rows = records.map(mapExperience);

  const mutate = async (id, operation) => {
    setBusyId(id);
    setMutationError('');
    try {
      await operation(id);
      setDeleting(null);
      setViewing(null);
      await reload();
    } catch (requestError) {
      setMutationError(requestError.message || 'The experience could not be updated.');
    } finally {
      setBusyId('');
    }
  };

  const columns = [
    { key: 'name', label: 'EXPERIENCE', render: (row) => <div className="flex min-w-52 items-center gap-3"><img src={row.image || '/images/admin/cairo.png'} alt="" className="h-10 w-12 rounded-lg object-cover" /><div><p className="font-bold">{row.name}</p><p className="mt-1 text-[10px] text-muted">{row._id} · {row.category}</p></div></div> },
    { key: 'location', label: 'LOCATION' },
    { key: 'price', label: 'PRICE', render: (row) => `${Number(row.price).toLocaleString()} EGP` },
    { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} /> },
    { key: 'updatedAt', label: 'UPDATED', render: (row) => formatDate(row.updatedAt) },
    { key: 'actions', label: 'ACTIONS', render: (row) => <div className="flex flex-wrap gap-1 text-[11px] font-bold"><button className="min-h-10 px-2 text-nile-blue" onClick={() => setViewing(row)}>View</button><button className="min-h-10 px-2 text-nile-blue" onClick={() => navigate(`/admin/experiences/${row._id}/edit`)}>Edit</button><button className="min-h-10 px-2 text-nile-blue" disabled={busyId === row._id} onClick={() => mutate(row._id, adminService.experiences.toggleStatus)}>{row.isActive ? 'Deactivate' : 'Activate'}</button>{row.isActive && <button className="min-h-10 px-2 text-danger" onClick={() => setDeleting(row)}>Delete</button>}</div> },
  ];

  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="CATALOG / EXPERIENCES" title="Experiences manager" description="Manage real experience records stored in the ECHO database." action={<Link to="/admin/experiences/new"><AdminButton variant="primary"><Plus className="size-4" />Add experience</AdminButton></Link>} />
    {error && <AdminError message={error} onRetry={reload} />}
    {mutationError && <AdminError message={mutationError} />}
    <AdminStats items={[{ label: 'Matching records', value: String(total), description: 'Server-side result count', icon: Landmark }, { label: 'Active on this page', value: String(records.filter((x) => x.isActive).length), description: 'Current result page', icon: CircleCheck }, { label: 'Inactive on this page', value: String(records.filter((x) => !x.isActive).length), description: 'Current result page', icon: Clock3 }, { label: 'Locations on this page', value: String(new Set(records.map((x) => x.location)).size), description: 'Current result page', icon: MapPin }]} />
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-nowrap">
      <AdminSearch value={searchInput} onChange={setSearchInput} placeholder="Search experience, location or description" />
      <select aria-label="Filter by category" className={selectClass} value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      <select aria-label="Filter by publication status" className={selectClass} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select>
      <AdminButton onClick={() => { setSearchInput(''); setSearch(''); setCategory(''); setStatus(''); setPage(1); }}>Reset</AdminButton>
    </div>
    {loading && !response ? <AdminLoading label="Loading experiences…" /> : <AdminTable columns={columns} rows={rows} page={page} onPageChange={setPage} serverPagination serverPageSize={PAGE_SIZE} totalRows={total} totalPages={totalPages} label={`Showing ${rows.length} records on page ${page} of ${totalPages}`} />}
    <AdminDrawer open={Boolean(viewing)} title={viewing?.name} onClose={() => setViewing(null)}>{viewing && <div className="space-y-3"><img src={viewing.images?.[0] || '/images/admin/cairo.png'} alt={viewing.name} className="h-40 w-full rounded-xl object-cover" /><StatusBadge status={viewing.isActive ? 'Active' : 'Inactive'} /><p className="text-muted">{viewing.location} · {viewing.category} · {Number(viewing.price).toLocaleString()} EGP</p><p>{viewing.description}</p><p className="text-xs text-muted">{viewing.duration} hours · Moods: {viewing.moods?.join(', ') || '—'}</p></div>}</AdminDrawer>
    {deleting && <AdminModal ariaLabel="Delete experience" onClose={() => setDeleting(null)}><div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl dark:bg-nile-navy"><h2 className="text-lg font-bold">Delete experience?</h2><p className="text-sm text-muted">This removes “{deleting.name}” from the active catalog using the backend soft-delete operation.</p><div className="flex justify-end gap-2"><AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton><AdminButton variant="danger" disabled={Boolean(busyId)} onClick={() => mutate(deleting._id, adminService.experiences.remove)}>{busyId ? 'Deleting…' : 'Delete experience'}</AdminButton></div></div></AdminModal>}
  </main>;
}

function mapExperience(item) {
  return { ...item, image: item.images?.[0] };
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}
