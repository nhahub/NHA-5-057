import { useCallback, useEffect, useState } from 'react';
import { Images, Trash2 } from 'lucide-react';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { PageHeader } from './Dashboard';

const PAGE_SIZE = 12;

export default function Memories() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestPage = useCallback(() => adminService.memories.getAll({ page, limit: PAGE_SIZE, ...(search && { search }) }), [page, search]);
  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const memories = response?.data?.memories || [];

  const removeMemory = async () => {
    if (!deleting) return;
    setBusy(true);
    setMutationError('');
    try {
      await adminService.memories.remove(deleting._id);
      setDeleting(null);
      await reload();
    } catch (requestError) {
      setMutationError(requestError.message || 'The memory could not be removed.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="COMMUNITY / MEMORIES" title="Shared travel memories" description="Browse published memories stored in the database. The backend does not currently support approval states." />
    {error && <AdminError message={error} onRetry={reload} />}
    {mutationError && <AdminError message={mutationError} />}
    <AdminStats items={[{ label: 'Matching memories', value: String(response?.total ?? 0), description: 'Published records matching filters', icon: Images }, { label: 'Loaded this page', value: String(memories.length), description: 'Newest records first', icon: Images }]} />
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-alert-bg p-4 text-xs dark:border-egyptian-gold/40 dark:bg-[#3a2f18]"><span>Memories are published records. Approve/reject moderation is not implemented in the backend.</span><StatusBadge status="Published" /></div>
    <AdminSearch value={searchInput} onChange={setSearchInput} placeholder="Search memory title or story" />
    {loading && !response ? <AdminLoading label="Loading memories…" /> : memories.length ? <section className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {memories.map((memory) => <article key={memory._id} className="overflow-hidden rounded-2xl border border-line bg-white dark:border-white/10 dark:bg-[#0f3a48]">
        {memory.images?.[0] && <img className="h-44 w-full object-cover" src={memory.images[0]} alt={memory.title} />}
        <div className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><span className="text-[10px] text-muted">{formatDate(memory.createdAt)}</span><StatusBadge status="Published" /></div><h2 className="text-sm font-bold">{memory.title}</h2><p className="text-xs text-muted">By {memory.user?.name || 'Unknown user'} · {memory.experience?.name || 'Experience unavailable'}</p><p className="line-clamp-3 text-sm">{memory.description}</p><p className="text-xs text-muted">Rating: {memory.rating}/5</p><AdminButton variant="danger" onClick={() => setDeleting(memory)}><Trash2 className="size-4" />Remove memory</AdminButton></div>
      </article>)}
    </section> : <AdminEmpty>No published memories match this search.</AdminEmpty>}
    {memories.length > 0 && <nav aria-label="Memories pagination" className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-muted">Page {response?.page || page} of {response?.totalPages || 1} · {response?.total || 0} results</span><div className="flex gap-2"><AdminButton disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</AdminButton><AdminButton disabled={page >= (response?.totalPages || 1)} onClick={() => setPage((current) => current + 1)}>Next</AdminButton></div></nav>}
    {deleting && <AdminModal ariaLabel="Remove memory" onClose={() => setDeleting(null)}><div className="space-y-4 rounded-3xl bg-white p-6 shadow-xl dark:bg-nile-navy"><h2 className="text-lg font-bold">Remove this memory?</h2><p className="text-sm text-muted">“{deleting.title}” will be soft-deleted by the backend.</p><div className="flex justify-end gap-2"><AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton><AdminButton variant="danger" disabled={busy} onClick={removeMemory}>{busy ? 'Removing…' : 'Remove memory'}</AdminButton></div></div></AdminModal>}
  </main>;
}

function formatDate(value) { const date = new Date(value); return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(); }
