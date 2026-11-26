import { CircleCheck, Clock3, Compass, Landmark, MapPin, MapPinOff, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import AdminTable from '../../components/admin/AdminTable';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import ExperienceInspectDrawer from '../../components/admin/experience/ExperienceInspectDrawer';
import { ADMIN_EXPERIENCE_PAGE_SIZE, useAdminExperiences } from '../../hooks/admin/useAdminExperiences';
import adminService from '../../services/admin.service';
import { PageHeader } from './Dashboard';

const selectClass =
  'h-10 min-w-0 w-full rounded-[10px] border border-line bg-white px-3 text-sm sm:w-auto sm:text-xs';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

/**
 * Admin Experiences Manager page: catalog search, filtering, status toggles, and inspection drawer.
 */
export default function Experiences() {
  const ex = useAdminExperiences();

  const columns = [
    {
      key: 'name',
      label: 'EXPERIENCE',
      render: (row) => {
        const hasCoords = row.hasCoordinates ?? Boolean(row.coordinates?.lat != null && row.coordinates?.lng != null);
        const stopsCount = row.stopsCount ?? (Array.isArray(row.stops) ? row.stops.filter((s) => s.isActive !== false).length : 0);
        return (
          <div className="flex min-w-0 items-center gap-3 sm:min-w-64">
            <img src={row.image || '/images/admin/cairo.png'} alt="" className="h-12 w-14 rounded-lg object-cover border border-line shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm text-ink truncate">{row.name}</p>
              <p className="mt-0.5 text-[10px] text-muted truncate">{row._id} · {row.category}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {!hasCoords ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 text-[10px] font-bold">
                    <MapPinOff className="size-2.5 shrink-0 text-amber-700" />No location
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold">
                    <MapPin className="size-2.5 shrink-0 text-emerald-600" />Pinned
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-cream border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                  <Compass className="size-2.5 text-nile-blue" />Stops: {stopsCount}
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
          {row.mapLabel && <p className="text-[10px] text-nile-blue font-semibold mt-0.5">Label: &ldquo;{row.mapLabel}&rdquo;</p>}
        </div>
      ),
    },
    { key: 'price', label: 'PRICE', render: (row) => `${Number(row.price).toLocaleString()} EGP` },
    { key: 'status', label: 'STATUS', render: (row) => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} /> },
    { key: 'updatedAt', label: 'UPDATED', render: (row) => formatDate(row.updatedAt) },
    {
      key: 'actions',
      label: 'ACTIONS',
      render: (row) => (
        <div className="flex flex-wrap gap-1 text-[11px] font-bold">
          <button type="button" className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline" onClick={() => ex.handleOpenViewing(row)}>View</button>
          <button type="button" className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline" onClick={() => ex.navigate(`/admin/experiences/${row._id}/edit`)}>Edit</button>
          <button type="button" className="min-h-10 px-2 text-nile-blue cursor-pointer hover:underline disabled:opacity-50" disabled={ex.busyId === row._id} onClick={() => ex.mutate(row._id, adminService.experiences.toggleStatus)}>
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
          {row.isActive && (
            <button type="button" className="min-h-10 px-2 text-danger cursor-pointer hover:underline" onClick={() => ex.setDeleting(row)}>Delete</button>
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
            <AdminButton variant="primary"><Plus className="size-4" />Add experience</AdminButton>
          </Link>
        }
      />

      {ex.error && <AdminError message={ex.error} onRetry={ex.reload} />}
      {ex.mutationError && <AdminError message={ex.mutationError} />}

      <AdminStats
        items={[
          { label: 'Matching records', value: String(ex.total), description: 'Server-side result count', icon: Landmark },
          { label: 'Active on this page', value: String(ex.records.filter((x) => x.isActive).length), description: 'Current result page', icon: CircleCheck },
          { label: 'Inactive on this page', value: String(ex.records.filter((x) => !x.isActive).length), description: 'Current result page', icon: Clock3 },
          { label: 'Locations on this page', value: String(new Set(ex.records.map((x) => x.location)).size), description: 'Current result page', icon: MapPin },
        ]}
      />

      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
        <AdminSearch value={ex.searchInput} onChange={ex.setSearchInput} placeholder="Search experience, location or description" className="sm:flex-[2_1_280px]" />
        <select aria-label="Filter by category" className={selectClass} value={ex.category} onChange={(e) => { ex.setCategory(e.target.value); ex.setPage(1); }}>
          <option value="">All categories</option>
          {ex.categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select aria-label="Filter by publication status" className={selectClass} value={ex.status} onChange={(e) => ex.updateStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <label className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-xs font-semibold text-ink cursor-pointer hover:bg-surface shrink-0">
          <input type="checkbox" checked={ex.missingCoordinates} onChange={(e) => ex.updateMissingCoordinates(e.target.checked)} className="size-3.5 rounded text-nile-blue" />
          <span>Missing coordinates</span>
        </label>
        <AdminButton onClick={ex.resetFilters}>Reset</AdminButton>
      </div>

      {ex.loading && !ex.response ? (
        <AdminLoading label="Loading experiences…" />
      ) : (
        <AdminTable
          columns={columns}
          rows={ex.rows}
          page={ex.page}
          onPageChange={ex.setPage}
          serverPagination
          serverPageSize={ADMIN_EXPERIENCE_PAGE_SIZE}
          totalRows={ex.total}
          totalPages={ex.totalPages}
          label={`Showing ${ex.rows.length} records on page ${ex.page} of ${ex.totalPages}`}
        />
      )}

      <ExperienceInspectDrawer viewing={ex.viewing} onClose={() => ex.setViewing(null)} />

      {ex.deleting && (
        <AdminModal ariaLabel="Delete experience" onClose={() => ex.setDeleting(null)}>
          <div className="space-y-4 rounded-3xl bg-white p-4 shadow-xl sm:p-6">
            <h2 className="text-lg font-bold">Delete experience?</h2>
            <p className="text-sm text-muted">
              This removes &ldquo;{ex.deleting.name}&rdquo; from the active catalog using the backend soft-delete operation.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <AdminButton onClick={() => ex.setDeleting(null)}>Cancel</AdminButton>
              <AdminButton variant="danger" disabled={Boolean(ex.busyId)} onClick={() => ex.mutate(ex.deleting._id, adminService.experiences.remove)}>
                {ex.busyId ? 'Deleting…' : 'Delete experience'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </main>
  );
}
