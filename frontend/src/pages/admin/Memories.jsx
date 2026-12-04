import { AlertTriangle, Images } from 'lucide-react';
import AdminSearch from '../../components/admin/AdminSearch';
import { AdminButton } from '../../components/admin/AdminModal';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import AdminMemoryCard from '../../components/admin/memories/AdminMemoryCard';
import AdminMemoryModals from '../../components/admin/memories/AdminMemoryModals';
import { MEMORY_FILTER_TABS, useAdminMemories } from '../../hooks/admin/useAdminMemories';
import { PageHeader } from './Dashboard';

// Admin community memories review and visibility controls.
export default function Memories() {
  const m = useAdminMemories();

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="COMMUNITY / MEMORIES"
        title="Community Stories"
        description="Review community memories, manage public visibility, and respond to reported content."
      />

      {m.feedback.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          ✓ {m.feedback.success}
        </div>
      )}
      {m.feedback.error && <AdminError message={m.feedback.error} />}
      {m.error && <AdminError message={m.error} onRetry={m.reload} />}

      <AdminStats
        items={[
          { label: 'Total Filtered Records', value: String(m.response?.total ?? 0), description: 'Memories matching current filters', icon: Images },
          { label: 'Flagged on This Page', value: String(m.flaggedCount), description: 'Awaiting moderation review', icon: AlertTriangle },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {MEMORY_FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => m.handleTabChange(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                m.activeTab === tab.id ? 'bg-nile-blue text-white shadow-xs' : 'bg-surface text-muted hover:bg-line'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <AdminSearch value={m.searchInput} onChange={m.setSearchInput} placeholder="Search title, description, or location…" />
        </div>
      </div>

      {m.loading && !m.response ? (
        <AdminLoading label="Loading community memories…" />
      ) : m.memories.length ? (
        <section className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {m.memories.map((memory) => (
            <AdminMemoryCard
              key={memory._id}
              memory={memory}
              isAdmin={m.isAdmin}
              onInspect={m.setInspecting}
              onModerate={m.setModerating}
              onDelete={(memory) => {
                m.setDeleteError('');
                m.setDeleting(memory);
              }}
            />
          ))}
        </section>
      ) : (
        <AdminEmpty>No memories found matching the selected filter criteria.</AdminEmpty>
      )}

      {m.memories.length > 0 && (
        <nav aria-label="Memories pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-xs text-muted">
            Page {m.response?.page || m.page} of {m.response?.totalPages || 1} · {m.response?.total || 0} total records
          </span>
          <div className="flex gap-2">
            <AdminButton disabled={m.page <= 1} onClick={() => m.setPage((c) => c - 1)}>Previous</AdminButton>
            <AdminButton disabled={m.page >= (m.response?.totalPages || 1)} onClick={() => m.setPage((c) => c + 1)}>Next</AdminButton>
          </div>
        </nav>
      )}

      <AdminMemoryModals
        inspecting={m.inspecting}
        onCloseInspect={() => m.setInspecting(null)}
        moderating={m.moderating}
        onCloseModerate={() => m.setModerating(null)}
        onStartModerate={m.setModerating}
        moderationNotes={m.moderationNotes}
        onChangeNotes={m.setModerationNotes}
        onConfirmModerate={m.executeModeration}
        deleting={m.deleting}
        deleteError={m.deleteError}
        onCloseDelete={() => {
          m.setDeleting(null);
          m.setDeleteError('');
        }}
        onConfirmDelete={m.executeRemove}
        busy={m.busy}
      />
    </main>
  );
}
