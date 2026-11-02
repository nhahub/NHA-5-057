import { useMemo, useState } from 'react';
import { Images } from 'lucide-react';
import { mockMemories } from '../../services/admin.service';
import { AdminTabs } from '../../components/admin/AdminTable';
import { AdminButton } from '../../components/admin/AdminModal';
import AdminSearch from '../../components/admin/AdminSearch';
import StatusBadge from '../../components/admin/StatusBadge';
import { PageHeader } from './Dashboard';

export default function Memories() {
  const [memories, setMemories] = useState(mockMemories);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const visible = useMemo(
    () =>
      memories.filter(
        (item) =>
          (filter === 'All' || item.status === filter) &&
          Object.values(item)
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [memories, filter, search]
  );
  const update = (id, status) =>
    setMemories((items) =>
      items.map((item) => (item.id === id ? { ...item, status } : item))
    );

  return (
    <main className="space-y-6 p-5 md:p-8">
      <PageHeader
        eyebrow="COMMUNITY / MODERATION"
        title="Memories moderation"
        description="Review the stories and images travelers share from their ECHO experiences."
      />
      <div className="rounded-2xl border border-amber-200 bg-alert-bg p-4 text-xs dark:border-egyptian-gold/40 dark:bg-[#3a2f18]">
        <Images className="mr-2 inline size-4 text-gold" />
        <strong>24 memories await review.</strong> Help travelers share their
        Egypt stories safely.
      </div>
      <AdminTabs
        active={filter}
        onChange={setFilter}
        tabs={[
          { label: 'All memories', value: 'All', count: '1,834' },
          { label: 'Pending', value: 'Pending', count: '24' },
          { label: 'Approved', value: 'Approved', count: '1,792' },
          { label: 'Rejected', value: 'Rejected', count: '18' },
        ]}
      />
      <AdminSearch
        value={search}
        onChange={setSearch}
        placeholder="Search memory, traveler or experience"
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((memory) => (
          <article
            key={memory.id}
            className="overflow-hidden rounded-2xl border border-line bg-white dark:border-white/10 dark:bg-[#0f3a48]"
          >
            <img
              className="h-44 w-full object-cover"
              src={memory.image}
              alt={memory.title}
            />
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-muted">{memory.id}</span>
                <StatusBadge status={memory.status} />
              </div>
              <h3 className="text-sm font-bold">{memory.title}</h3>
              <p className="text-xs text-muted">
                By {memory.author} · {memory.experience}
              </p>
              {memory.status === 'Pending' && (
                <div className="flex gap-2 pt-1">
                  <AdminButton
                    variant="primary"
                    onClick={() => update(memory.id, 'Approved')}
                  >
                    Approve
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    onClick={() => update(memory.id, 'Rejected')}
                  >
                    Reject
                  </AdminButton>
                </div>
              )}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
