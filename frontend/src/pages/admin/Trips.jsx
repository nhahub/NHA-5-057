import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Download, ExternalLink, Map, MapPin, Sparkles, Users, Wallet } from 'lucide-react';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import AdminTable from '../../components/admin/AdminTable';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/admin/useAdminResource';
import { AdminFooter, PageHeader } from './Dashboard';
import TripNotesList from '../../components/trips/TripNotesList';

const PAGE_SIZE = 10;

export default function Trips() {
  const [searchParams] = useSearchParams();
  const userIdFilter = searchParams.get('user');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(
    () =>
      adminService.trips.getAll({
        page,
        limit: PAGE_SIZE,
        ...(search && { destination: search }),
        ...(userIdFilter && { user: userIdFilter }),
      }),
    [page, search, userIdFilter]
  );
  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const trips = response?.data?.trips || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;

  const removeTrip = async () => {
    if (!deleting) return;
    setBusy(true);
    setMutationError('');
    try {
      await adminService.trips.remove(deleting._id);
      setDeleting(null);
      await reload();
    } catch (requestError) {
      setMutationError(requestError.message || 'The trip could not be removed.');
    } finally {
      setBusy(false);
    }
  };

  const exportCurrentPage = () => {
    const values = [['Trip', 'Destination', 'Owner', 'Start date', 'End date', 'Budget EGP', 'Experiences'], ...trips.map((trip) => [trip.title, trip.destination, trip.user?.name || '', trip.startDate, trip.endDate, trip.budget, trip.experiences?.length || 0])];
    const csv = values.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `echo-trip-plans-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    { key: 'title', label: 'TRIP PLAN', render: (row) => <div><p className="font-bold">{row.title}</p><p className={clsx('mt-1', 'text-[10px]', 'text-muted')}>{row._id}</p></div> },
    { key: 'destination', label: 'DESTINATION' },
    { key: 'user', label: 'OWNER', render: (row) => row.user?.name || 'Unknown user' },
    { key: 'startDate', label: 'DATES', render: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}` },
    { key: 'budget', label: 'BUDGET', render: (row) => `${Number(row.budget || 0).toLocaleString()} EGP` },
    { key: 'experiences', label: 'EXPERIENCES', render: (row) => row.experiences?.length || 0 },
    { key: 'action', label: 'ACTIONS', render: (row) => <div className={clsx('flex', 'gap-2')}><button className={clsx('min-h-10', 'px-2', 'font-bold', 'text-nile-blue')} onClick={() => setViewing(row)}>Details</button><button className={clsx('min-h-10', 'px-2', 'font-bold', 'text-danger')} onClick={() => setDeleting(row)}>Delete</button></div> },
  ];

  return <main className={clsx('min-w-0', 'space-y-6', 'p-4', 'sm:p-5', 'lg:p-8')}>
    <PageHeader eyebrow="TRIP PLANNING / SAVED ITINERARIES" title="Trip plans" description="Review saved user itineraries. The backend has no reservation, guest-count, or booking-status model." action={<AdminButton onClick={exportCurrentPage} disabled={!trips.length}><Download className="size-4" />Export current page</AdminButton>} />
    {error && <AdminError message={error} onRetry={reload} />}
    {mutationError && <AdminError message={mutationError} />}
    <AdminStats items={[{ label: 'Matching trip plans', value: String(total), description: 'Database results for current filter', icon: Map }, { label: 'Loaded on this page', value: String(trips.length), description: 'Newest plans first', icon: Users }, { label: 'Destinations on this page', value: String(new Set(trips.map((trip) => trip.destination)).size), description: 'Current result page', icon: MapPin }]} />
    <AdminSearch value={searchInput} onChange={setSearchInput} placeholder="Filter trips by destination" />
    {loading && !response ? <AdminLoading label="Loading trip plans…" /> : <AdminTable columns={columns} rows={trips} page={page} onPageChange={setPage} serverPagination serverPageSize={PAGE_SIZE} totalRows={total} totalPages={totalPages} label={`Showing ${trips.length} trip plans on page ${page}`} />}
    <p className={clsx('rounded-xl', 'bg-accent-soft', 'p-4', 'text-xs', 'text-nile-blue')}>A saved trip plan is not a confirmed reservation. Booking and payment workflows are not implemented in this backend.</p>
    <AdminFooter />
    <AdminDrawer open={Boolean(viewing)} title={viewing?.title} onClose={() => setViewing(null)}>
      {viewing && (
        <div className="space-y-4">
          <div className={clsx('rounded-2xl', 'border', 'border-line', 'bg-surface', 'p-4', 'space-y-3.5')}>
            <div className={clsx('flex', 'items-center', 'gap-3', 'border-b', 'border-line/70', 'pb-3')}>
              <span className={clsx('flex', 'size-9', 'shrink-0', 'items-center', 'justify-center', 'rounded-full', 'bg-accent-soft', 'text-xs', 'font-bold', 'text-nile-blue')}>
                {viewing.user?.name?.[0]?.toUpperCase() || 'U'}
              </span>
              <div className={clsx('min-w-0', 'flex-1')}>
                <p className={clsx('text-[10px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-muted')}>Trip Owner</p>
                <p className={clsx('truncate', 'text-sm', 'font-semibold', 'text-ink')}>{viewing.user?.name || 'Unknown user'}</p>
                <p className={clsx('break-all', 'text-xs', 'text-muted')}>{viewing.user?.email || '—'}</p>
              </div>
            </div>

            <div className={clsx('grid', 'grid-cols-1', 'gap-3', 'sm:grid-cols-2')}>
              <div className={clsx('rounded-xl', 'border', 'border-line/80', 'bg-white', 'p-3')}>
                <span className={clsx('flex', 'items-center', 'gap-1.5', 'text-[10px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-muted')}>
                  <MapPin className={clsx('size-3.5', 'text-nile-blue')} /> Destination
                </span>
                <p className={clsx('mt-1', 'text-xs', 'font-semibold', 'text-ink', 'break-words')}>{viewing.destination || '—'}</p>
              </div>
              <div className={clsx('rounded-xl', 'border', 'border-line/80', 'bg-white', 'p-3')}>
                <span className={clsx('flex', 'items-center', 'gap-1.5', 'text-[10px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-muted')}>
                  <Wallet className={clsx('size-3.5', 'text-nile-blue')} /> Budget
                </span>
                <p className={clsx('mt-1', 'text-xs', 'font-semibold', 'text-ink')}>{Number(viewing.budget || 0).toLocaleString()} EGP</p>
              </div>
            </div>

            <div className={clsx('rounded-xl', 'border', 'border-line/80', 'bg-white', 'p-3')}>
              <span className={clsx('flex', 'items-center', 'gap-1.5', 'text-[10px]', 'font-bold', 'uppercase', 'tracking-wider', 'text-muted')}>
                <Calendar className={clsx('size-3.5', 'text-nile-blue')} /> Dates
              </span>
              <p className={clsx('mt-1', 'text-xs', 'font-semibold', 'text-ink')}>
                {formatDate(viewing.startDate)} – {formatDate(viewing.endDate)}
              </p>
            </div>
          </div>

          <section className={clsx('rounded-2xl', 'border', 'border-line', 'bg-white', 'p-4', 'space-y-2.5')}>
            <div className={clsx('flex', 'items-center', 'justify-between', 'gap-2')}>
              <h3 className={clsx('flex', 'items-center', 'gap-1.5', 'text-xs', 'font-bold', 'uppercase', 'tracking-wider', 'text-ink')}>
                <Sparkles className={clsx('size-3.5', 'text-nile-blue')} /> Experiences
              </h3>
              <span className={clsx('rounded-full', 'bg-surface', 'px-2.5', 'py-0.5', 'text-[11px]', 'font-bold', 'text-muted')}>
                {viewing.experiences?.length || 0}
              </span>
            </div>
            {viewing.experiences?.length ? (
              <ul className={clsx('space-y-1.5', 'text-xs', 'text-ink')}>
                {viewing.experiences.map((item) => (
                  <li key={item._id} className={clsx('rounded-lg', 'bg-surface', 'px-3', 'py-2', 'font-medium')}>
                    {item.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={clsx('text-xs', 'italic', 'text-muted')}>No experiences added to this trip.</p>
            )}
          </section>

          <section className={clsx('rounded-2xl', 'border', 'border-line', 'bg-white', 'p-4', 'space-y-2.5')}>
            <div className={clsx('flex', 'flex-wrap', 'items-center', 'justify-between', 'gap-2')}>
              <div className={clsx('flex', 'items-center', 'gap-2')}>
                <h3 className={clsx('text-xs', 'font-bold', 'uppercase', 'tracking-wider', 'text-ink')}>Linked Memories</h3>
                <span className={clsx('rounded-full', 'bg-surface', 'px-2.5', 'py-0.5', 'text-[11px]', 'font-bold', 'text-muted')}>
                  {viewing.memories?.length || 0}
                </span>
              </div>
              <Link
                className={clsx('inline-flex', 'items-center', 'gap-1', 'text-xs', 'font-semibold', 'text-nile-blue', 'hover:underline')}
                to="/admin/memories"
              >
                Open memory manager <ExternalLink className="size-3" />
              </Link>
            </div>
            {viewing.memories?.length ? (
              <ul className={clsx('space-y-1.5', 'text-xs', 'text-ink')}>
                {viewing.memories.map((memory) => (
                  <li key={memory._id} className={clsx('rounded-lg', 'bg-surface', 'px-3', 'py-2', 'font-medium')}>
                    {memory.title}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={clsx('text-xs', 'italic', 'text-muted')}>No memories linked to this trip yet.</p>
            )}
          </section>

          {viewing.notes && (
            <section className={clsx('rounded-2xl', 'border', 'border-line', 'bg-surface', 'p-4', 'space-y-2.5')}>
              <h3 className={clsx('text-xs', 'font-bold', 'uppercase', 'tracking-wider', 'text-ink')}>Notes</h3>
              <div className={clsx('rounded-xl', 'border', 'border-line/80', 'bg-white', 'p-3')}>
                <TripNotesList notes={viewing.notes} />
              </div>
            </section>
          )}
        </div>
      )}
    </AdminDrawer>
    {deleting && <AdminModal ariaLabel="Delete trip plan" onClose={() => setDeleting(null)}><div className={clsx('space-y-4', 'rounded-3xl', 'bg-white', 'p-4', 'shadow-xl', 'sm:p-6')}><h2 className={clsx('text-lg', 'font-bold')}>Delete trip plan?</h2><p className={clsx('text-sm', 'text-muted')}>“{deleting.title}” will be soft-deleted from the database.</p><div className={clsx('flex', 'flex-wrap', 'justify-end', 'gap-2')}><AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton><AdminButton variant="danger" disabled={busy} onClick={removeTrip}>{busy ? 'Deleting…' : 'Delete plan'}</AdminButton></div></div></AdminModal>}
  </main>;
}

function formatDate(value) { const date = new Date(value); return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(); }
