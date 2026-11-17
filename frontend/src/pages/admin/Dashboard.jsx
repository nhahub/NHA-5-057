import { useCallback } from 'react';
import { CalendarDays, Images, Landmark, Map, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminTable from '../../components/admin/AdminTable';
import AdminStats from '../../components/admin/AdminStats';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { AdminButton } from '../../components/admin/AdminModal';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';

export default function Dashboard() {
  const requestStats = useCallback(() => adminService.dashboard.getStats(), []);
  const { data: response, loading, error, reload } = useAdminResource(requestStats);
  const stats = response?.data?.stats;
  const recentUsers = response?.data?.recentUsers || [];
  const recentTrips = response?.data?.recentTrips || [];

  const userColumns = [
    { key: 'name', label: 'USER' },
    { key: 'email', label: 'EMAIL' },
    { key: 'role', label: 'ROLE', render: (row) => <StatusBadge status={row.role} /> },
    { key: 'createdAt', label: 'JOINED', render: (row) => formatDate(row.createdAt) },
  ];
  const tripColumns = [
    { key: 'title', label: 'TRIP' },
    { key: 'destination', label: 'DESTINATION' },
    { key: 'user', label: 'OWNER', render: (row) => row.user?.name || 'Unknown user' },
    { key: 'startDate', label: 'DATES', render: (row) => `${formatDate(row.startDate)} – ${formatDate(row.endDate)}` },
    { key: 'budget', label: 'BUDGET', render: (row) => `${Number(row.budget || 0).toLocaleString()} EGP` },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader eyebrow="OPERATIONS / OVERVIEW" title="A clear view of every journey." description="Current totals and recent records returned by the ECHO backend." action={<AdminButton onClick={reload}><CalendarDays aria-hidden="true" className="size-4" />Refresh data</AdminButton>} />
      {loading && <AdminLoading label="Loading dashboard data…" />}
      {error && <AdminError message={error} onRetry={reload} />}
      {stats && <>
        <AdminStats items={[
          { label: 'Active users', value: String(stats.totalUsers ?? 0), description: 'Active user records in database', icon: Users },
          { label: 'Active experiences', value: String(stats.totalExperiences ?? 0), description: 'Published catalog records', icon: Landmark },
          { label: 'Active trip plans', value: String(stats.totalTrips ?? 0), description: 'Saved plans, not bookings', icon: Map },
          { label: 'Published memories', value: String(stats.totalMemories ?? 0), description: 'Active memory records', icon: Images },
        ]} />
        <section className="grid min-w-0 gap-4 lg:grid-cols-2" aria-label="Recent database records">
          <article className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-bold">Recently joined users</h2><p className="text-xs text-muted">Latest active accounts returned by the admin API.</p></div><Link to="/admin/users" className="text-xs font-bold text-nile-blue">Manage users</Link></div>
            <AdminTable columns={userColumns} rows={recentUsers} label={`${recentUsers.length} recent users`} />
          </article>
          <article className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-bold">Recently created trip plans</h2><p className="text-xs text-muted">Itineraries are not reservations or bookings.</p></div><Link to="/admin/trips" className="text-xs font-bold text-nile-blue">View trip plans</Link></div>
            <AdminTable columns={tripColumns} rows={recentTrips} label={`${recentTrips.length} recent trip plans`} />
          </article>
        </section>
      </>}
      <AdminFooter />
    </main>
  );
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="flex min-w-0 flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div className="min-w-0"><p className="text-xs font-semibold tracking-[0.05em] text-gold-ink uppercase">{eyebrow}</p><h1 className="mt-1 break-words text-[26px] leading-[34px] font-semibold tracking-[-0.01em] text-ink dark:text-warm-cream">{title}</h1><p className="mt-1 max-w-3xl break-words text-[13px] text-muted">{description}</p></div>{action && <div className="max-w-full shrink-0">{action}</div>}</div>;
}

export function AdminFooter() {
  return <footer className="flex flex-wrap justify-between gap-2 text-[10px] text-muted"><span>Live database records · ECHO Egypt</span><span>Operations console</span></footer>;
}
