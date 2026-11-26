import { useCallback, useEffect, useState } from 'react';
import { CircleCheck, Clock3, Landmark, MapPin, Plus, MapPinOff, Compass, ExternalLink } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminModal from '../../components/admin/AdminModal';
import AdminDrawer from '../../components/admin/AdminDrawer';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { PageHeader } from './Dashboard';
import { formatExperienceDuration } from '../../utils/experienceDuration';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';

const PAGE_SIZE = 10;

export default function Experiences() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlMissing = searchParams.get('missingCoordinates') === 'true';
  const urlStatusRaw = searchParams.get('status') || '';
  const urlStatus =
    urlStatusRaw.toLowerCase() === 'active'
      ? 'Active'
      : urlStatusRaw.toLowerCase() === 'inactive'
        ? 'Inactive'
        : '';

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState(urlStatus);
  const [missingCoordinates, setMissingCoordinates] = useState(urlMissing);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [mutationError, setMutationError] = useState('');
  const [busyId, setBusyId] = useState('');

  // Handle URL changes while the page remains mounted (e.g. attention card links or back/forward)
  useEffect(() => {
    const hasMissing = searchParams.get('missingCoordinates') === 'true';
    const rawSt = searchParams.get('status') || '';
    const normSt =
      rawSt.toLowerCase() === 'active'
        ? 'Active'
        : rawSt.toLowerCase() === 'inactive'
          ? 'Inactive'
          : '';

    const timer = setTimeout(() => {
      setMissingCoordinates(hasMissing);
      setStatus(normSt);
      setPage(1);
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(
    () =>
      adminService.experiences.getAll({
        page,
        limit: PAGE_SIZE,
        ...(search && { search }),
        ...(category && { category }),
        ...(status && { isActive: status === 'Active' ? 'true' : 'false' }),
        ...(missingCoordinates && { missingCoordinates: 'true' }),
      }),
    [page, search, category, status, missingCoordinates]
  );

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const records = response?.data?.experiences || [];
  const total = response?.total || 0;
  const totalPages = response?.totalPages || 1;
  const getCategoryOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: categoryResponse } = useAdminResource(getCategoryOptions);
  const categories = categoryResponse?.data?.categories || [];
  const selectClass =
    'h-10 min-w-0 w-full rounded-[10px] border border-line bg-white px-3 text-sm sm:w-auto sm:text-xs';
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

  const handleOpenViewing = async (row) => {
    setViewing(row);
    try {
      const fullRes = await adminService.experiences.getById(row._id);
      if (fullRes?.data?.experience) {
        setViewing(fullRes.data.experience);
      }
    } catch {
      // Keep displaying basic row data if full load fails
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'EXPERIENCE',
      render: (row) => {
        const hasCoords = row.hasCoordinates ?? Boolean(row.coordinates?.lat != null && row.coordinates?.lng != null);
        const stopsCount = row.stopsCount ?? (Array.isArray(row.stops) ? row.stops.filter((s) => s.isActive !== false).length : 0);

        return (
          <div className="flex min-w-64 items-center gap-3">
            <img
              src={row.image || '/images/admin/cairo.png'}
              alt=""
              className="h-12 w-14 rounded-lg object-cover border border-line shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-sm text-ink truncate">{row.name}</p>
              <p className="mt-0.5 text-[10px] text-muted truncate">
                {row._id} · {row.category}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {!hasCoords ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 text-[10px] font-bold">
                    <MapPinOff className="size-2.5 shrink-0 text-amber-700" />
                    No location
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold">
                    <MapPin className="size-2.5 shrink-0 text-emerald-600" />
                    Pinned
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                  <Compass className="size-2.5 text-nile-blue" />
                  Stops: {stopsCount}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'location',
      label: 'LOCATION',
      render: (row) => (
        <div>
          <p className="font-semibold text-xs text-ink">{row.location}</p>
          {row.mapLabel && (
            <p className="text-[10px] text-nile-blue font-semibold mt-0.5">Label: &ldquo;{row.mapLabel}&rdquo;</p>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      label: 'PRICE',
      render: (row) => `${Number(row.price).toLocaleString()} EGP`,
    },
    {
      key: 'status',
      label: 'STATUS',
      render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} />,
    },
    {
      key: 'updatedAt',
      label: 'UPDATED',
      render: (row) => formatDate(row.updatedAt),
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      render: (row) => (
        <div className="flex flex-wrap gap-1 text-[11px] font-bold">
          <button
            type="button"
            className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline"
            onClick={() => handleOpenViewing(row)}
          >
            View
          </button>
          <button
            type="button"
            className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline"
            onClick={() => navigate(`/admin/experiences/${row._id}/edit`)}
          >
            Edit
          </button>
          <button
            type="button"
            className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline disabled:opacity-50"
            disabled={busyId === row._id}
            onClick={() => mutate(row._id, adminService.experiences.toggleStatus)}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
          {row.isActive && (
            <button
              type="button"
              className="min-h-10 px-2 text-danger cursor-pointer hover:underline"
              onClick={() => setDeleting(row)}
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="CATALOG / EXPERIENCES"
        title="Experiences manager"
        description="Manage real experience records stored in the ECHO database."
        action={
          <Link to="/admin/experiences/new">
            <AdminButton variant="primary">
              <Plus className="size-4" />
              Add experience
            </AdminButton>
          </Link>
        }
      />
      {error && <AdminError message={error} onRetry={reload} />}
      {mutationError && <AdminError message={mutationError} />}
      <AdminStats
        items={[
          {
            label: 'Matching records',
            value: String(total),
            description: 'Server-side result count',
            icon: Landmark,
          },
          {
            label: 'Active on this page',
            value: String(records.filter((x) => x.isActive).length),
            description: 'Current result page',
            icon: CircleCheck,
          },
          {
            label: 'Inactive on this page',
            value: String(records.filter((x) => !x.isActive).length),
            description: 'Current result page',
            icon: Clock3,
          },
          {
            label: 'Locations on this page',
            value: String(new Set(records.map((x) => x.location)).size),
            description: 'Current result page',
            icon: MapPin,
          },
        ]}
      />
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-nowrap">
        <AdminSearch
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search experience, location or description"
        />
        <select
          aria-label="Filter by category"
          className={selectClass}
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by publication status"
          className={selectClass}
          value={status}
          onChange={(event) => {
            const val = event.target.value;
            setStatus(val);
            setPage(1);
            setSearchParams((prev) => {
              const next = new URLSearchParams(prev);
              if (val) next.set('status', val.toLowerCase());
              else next.delete('status');
              return next;
            }, { replace: true });
          }}
        >
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <label className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-xs font-semibold text-ink cursor-pointer hover:bg-surface shrink-0">
          <input
            type="checkbox"
            checked={missingCoordinates}
            onChange={(e) => {
              const checked = e.target.checked;
              setMissingCoordinates(checked);
              setPage(1);
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                if (checked) next.set('missingCoordinates', 'true');
                else next.delete('missingCoordinates');
                return next;
              }, { replace: true });
            }}
            className="size-3.5 rounded text-nile-blue"
          />
          <span>Missing coordinates</span>
        </label>
        <AdminButton
          onClick={() => {
            setSearchInput('');
            setSearch('');
            setCategory('');
            setStatus('');
            setMissingCoordinates(false);
            setPage(1);
            setSearchParams({}, { replace: true });
          }}
        >
          Reset
        </AdminButton>
      </div>

      {loading && !response ? (
        <AdminLoading label="Loading experiences…" />
      ) : (
        <AdminTable
          columns={columns}
          rows={rows}
          page={page}
          onPageChange={setPage}
          serverPagination
          serverPageSize={PAGE_SIZE}
          totalRows={total}
          totalPages={totalPages}
          label={`Showing ${rows.length} records on page ${page} of ${totalPages}`}
        />
      )}

      {/* Experience Inspection Drawer */}
      <AdminDrawer open={Boolean(viewing)} title={viewing?.name} onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-4 text-xs">
            <img
              src={viewing.images?.[0] || '/images/admin/cairo.png'}
              alt={viewing.name}
              className="h-44 w-full rounded-2xl object-cover border border-line shadow-xs"
            />
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={viewing.isActive ? 'Active' : 'Inactive'} />
              <span className="text-muted font-bold text-sm">
                {Number(viewing.price || 0).toLocaleString()} EGP
              </span>
            </div>

            <div className="space-y-1 rounded-xl bg-surface p-3 border border-line">
              <p className="font-bold text-ink text-sm">{viewing.location}</p>
              <p className="text-muted">
                Category: <span className="font-semibold text-ink">{viewing.category}</span> · Duration:{' '}
                <span className="font-semibold text-ink">{formatExperienceDuration(viewing)}</span>
              </p>
              <p className="text-muted">
                Topography Map Label:{' '}
                <span className="font-bold text-nile-blue">
                  &ldquo;{viewing.mapLabel || viewing.mapLabelDisplay || viewing.city || viewing.governorate || viewing.name?.split(/\s+/).slice(0, 2).join(' ') || '—'}&rdquo;
                </span>
              </p>
            </div>

            {/* Coordinates in Drawer */}
            <div className="rounded-xl border border-line p-3 space-y-1.5">
              <span className="font-bold text-ink block">Topography Location</span>
              {viewing.coordinates?.lat != null && viewing.coordinates?.lng != null ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted font-mono text-[11px]">
                    Lat: {viewing.coordinates.lat.toFixed(5)}, Lng: {viewing.coordinates.lng.toFixed(5)}
                  </span>
                  <a
                    href={`https://www.google.com/maps?q=${viewing.coordinates.lat},${viewing.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-nile-blue hover:underline"
                  >
                    Google Maps
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              ) : (
                <p className="text-amber-800 text-[11px] font-semibold">
                  No map coordinates set for this experience.
                </p>
              )}
            </div>

            <div>
              <span className="font-bold text-ink block mb-1">Description</span>
              <p className="text-body leading-relaxed whitespace-pre-line">{viewing.description}</p>
            </div>

            {/* Itinerary Waypoints / Stops */}
            <div className="space-y-2 border-t border-line pt-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-ink text-sm">Itinerary Stops</span>
                <span className="rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                  {viewing.stops?.length ?? viewing.stopsCount ?? 0} stops
                </span>
              </div>

              {Array.isArray(viewing.stops) && viewing.stops.length > 0 ? (
                <div className="space-y-2">
                  {viewing.stops.map((stop, sIdx) => {
                    const activeServices = Array.isArray(stop.services)
                      ? stop.services.filter((s) => s.isActive !== false)
                      : [];
                    return (
                      <div
                        key={stop._id || sIdx}
                        className="rounded-xl border border-line bg-surface/50 p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-ink text-xs">
                            #{sIdx + 1} {stop.name}
                          </span>
                          {stop.isActive === false && (
                            <span className="rounded-full bg-zinc-200 text-zinc-700 px-2 py-0.5 text-[9px] font-bold">
                              Hidden
                            </span>
                          )}
                        </div>

                        {stop.shortName && (
                          <span className="inline-block rounded-md bg-white border border-line px-1.5 py-0.5 text-[10px] text-muted">
                            Badge: {stop.shortName}
                          </span>
                        )}

                        {stop.coordinates?.lat != null && (
                          <p className="text-[10px] text-nile-blue font-mono">
                            Coords: {stop.coordinates.lat.toFixed(4)}, {stop.coordinates.lng.toFixed(4)}
                          </p>
                        )}

                        {activeServices.length > 0 ? (
                          <div className="mt-1 space-y-1 border-t border-line/50 pt-1">
                            <span className="text-[10px] text-muted font-bold block">
                              Services ({activeServices.length}):
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-body">
                              {activeServices.map((srv, sIdx2) => (
                                <li key={srv._id || sIdx2}>
                                  <span className="font-semibold">{srv.name}</span>
                                  {srv.isIncluded ? (
                                    <span className="text-emerald-700 font-semibold ml-1">(Included)</span>
                                  ) : (
                                    <span className="text-amber-800 font-semibold ml-1">
                                      ({srv.price > 0 ? `${srv.price} EGP` : 'Option-based'})
                                    </span>
                                  )}
                                  {srv.options?.length > 0 && (
                                    <span className="text-muted ml-1">[{srv.options.length} options]</span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <p className="text-[10px] text-muted italic">No individual services configured</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted text-[11px] italic">
                  {viewing.stopsCount ? `${viewing.stopsCount} stops in itinerary` : 'No stops configured.'}
                </p>
              )}
            </div>

            <div className="border-t border-line pt-2 text-[11px] text-muted">
              Moods: <span className="font-semibold text-ink">{viewing.moods?.join(', ') || '—'}</span>
            </div>
          </div>
        )}
      </AdminDrawer>

      {/* Delete Confirmation Modal */}
      {deleting && (
        <AdminModal ariaLabel="Delete experience" onClose={() => setDeleting(null)}>
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">Delete experience?</h2>
            <p className="text-sm text-muted">
              This removes &ldquo;{deleting.name}&rdquo; from the active catalog using the backend soft-delete operation.
            </p>
            <div className="flex justify-end gap-2">
              <AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton>
              <AdminButton
                variant="danger"
                disabled={Boolean(busyId)}
                onClick={() => mutate(deleting._id, adminService.experiences.remove)}
              >
                {busyId ? 'Deleting…' : 'Delete experience'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </main>
  );
}

function mapExperience(item) {
  return { ...item, image: item.images?.[0] };
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}
