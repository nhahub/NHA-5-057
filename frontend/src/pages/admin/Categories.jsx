import { useCallback } from 'react';
import { Tag } from 'lucide-react';
import AdminStats from '../../components/admin/AdminStats';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import StatusBadge from '../../components/admin/StatusBadge';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { AdminFooter, PageHeader } from './Dashboard';

export default function Categories() {
  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: response, loading, error, reload } = useAdminResource(requestOptions);
  const categories = response?.data?.categories || [];
  const moods = response?.data?.moods || [];

  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="CATALOG / CLASSIFICATION" title="Categories and moods" description="These values are read from the Experience Mongoose schema through the admin API. The backend does not support category CRUD." />
    {error && <AdminError message={error} onRetry={reload} />}
    {loading && !response ? <AdminLoading label="Loading category options…" /> : <>
      <AdminStats items={[{ label: 'Experience categories', value: String(categories.length), description: 'Schema enum values', icon: Tag }, { label: 'Experience moods', value: String(moods.length), description: 'Schema enum values', icon: Tag }]} />
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <OptionList title="Categories" options={categories} />
        <OptionList title="Moods" options={moods} />
      </div>
    </>}
    <AdminFooter />
  </main>;
}

function OptionList({ title, options }) {
  return <section className="space-y-4 rounded-2xl border border-line bg-white p-5 dark:border-white/10 dark:bg-[#0f3a48]"><h2 className="text-lg font-bold">{title}</h2>{options.length ? <ul className="divide-y divide-line dark:divide-white/10">{options.map((option) => <li key={option} className="flex min-h-14 items-center justify-between gap-3 py-3"><span className="flex items-center gap-2 text-sm font-semibold"><Tag aria-hidden="true" className="size-4 text-nile-blue" />{option}</span><StatusBadge status="Available" /></li>)}</ul> : <p className="text-sm text-muted">No values are configured in the Experience schema.</p>}</section>;
}
