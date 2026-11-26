import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Images,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  RotateCcw,
  Star,
  User,
  MapPin,
  Calendar,
} from 'lucide-react';
import AdminSearch from '../../components/admin/AdminSearch';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminEmpty, AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from './Dashboard';

const PAGE_SIZE = 12;

export default function Memories() {
  const [searchParams] = useSearchParams();
  const { isAdmin } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const initialTab = searchParams.get('status') || searchParams.get('moderationStatus') || 'all';
  const [activeTab, setActiveTab] = useState(initialTab); // 'all' | 'flagged' | 'approved' | 'hidden'
  const [page, setPage] = useState(1);

  // Modals & Action States
  const [inspecting, setInspecting] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [moderating, setModerating] = useState(null); // { memory, targetStatus }
  const [moderationNotes, setModerationNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const userIdFilter = searchParams.get('user');

  const requestPage = useCallback(() => {
    const params = { page, limit: PAGE_SIZE };
    if (search) params.search = search;
    if (activeTab !== 'all') params.moderationStatus = activeTab;
    if (userIdFilter) params.user = userIdFilter;
    return adminService.memories.getAll(params);
  }, [page, search, activeTab, userIdFilter]);

  const { data: response, loading, error, reload } = useAdminResource(requestPage);
  const memories = response?.data?.memories || [];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const executeModeration = async () => {
    if (!moderating) return;
    setBusy(true);
    setFeedback({ error: '', success: '' });
    try {
      await adminService.memories.moderate(
        moderating.memory._id,
        moderating.targetStatus,
        moderationNotes
      );
      setFeedback({
        error: '',
        success: `Memory marked as '${moderating.targetStatus}' successfully.`,
      });
      setModerating(null);
      setModerationNotes('');
      if (inspecting?._id === moderating.memory._id) {
        setInspecting(null);
      }
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to update moderation state.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const executeRemove = async () => {
    if (!deleting) return;
    setBusy(true);
    setFeedback({ error: '', success: '' });
    try {
      await adminService.memories.remove(deleting._id);
      setFeedback({ error: '', success: 'Memory deleted successfully.' });
      setDeleting(null);
      await reload();
    } catch (err) {
      setFeedback({ error: err.message || 'The memory could not be removed.', success: '' });
    } finally {
      setBusy(false);
    }
  };

  const flaggedCount = memories.filter((m) => m.moderationStatus === 'flagged').length;

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="COMMUNITY / MEMORIES & MODERATION"
        title="Community Stories & Hybrid Moderation"
        description="Oversee tourist memories under Hybrid Policy C: Newly shared memories appear live immediately; reported items are flagged for editorial review without disruptive automated hiding."
      />

      {feedback.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          ✓ {feedback.success}
        </div>
      )}
      {feedback.error && <AdminError message={feedback.error} />}
      {error && <AdminError message={error} onRetry={reload} />}

      {/* KPI Counters */}
      <AdminStats
        items={[
          {
            label: 'Total Filtered Records',
            value: String(response?.total ?? 0),
            description: 'Memories matching current filters',
            icon: Images,
          },
          {
            label: 'Flagged on This Page',
            value: String(flaggedCount),
            description: 'Awaiting moderation review',
            icon: AlertTriangle,
          },
        ]}
      />

      {/* Filter Tabs & Search */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Stories' },
              { id: 'flagged', label: 'Flagged / Reported' },
              { id: 'approved', label: 'Approved (Public)' },
              { id: 'hidden', label: 'Hidden (Archived)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${activeTab === tab.id
                    ? 'bg-nile-blue text-white shadow-xs'
                    : 'bg-surface text-muted hover:bg-line'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-72">
            <AdminSearch
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search title, description, or location…"
            />
          </div>
        </div>
      </div>

      {/* Memories Grid */}
      {loading && !response ? (
        <AdminLoading label="Loading community memories…" />
      ) : memories.length ? (
        <section className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {memories.map((memory) => {
            const isHidden = memory.moderationStatus === 'hidden';
            const isFlagged = memory.moderationStatus === 'flagged';

            return (
              <article
                key={memory._id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 bg-white shadow-2xs hover:shadow-md ${isHidden
                    ? 'border-rose-300/80 opacity-75'
                    : isFlagged
                      ? 'border-amber-300'
                      : 'border-line'
                  }`}
              >
                {/* Photo Thumbnail */}
                <div className="relative h-48 w-full overflow-hidden bg-zinc-100">
                  {memory.images?.[0] ? (
                    <img
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-102"
                      src={memory.images[0]}
                      alt={memory.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted text-xs">
                      No Image Available
                    </div>
                  )}

                  {/* Status Overlay Badge */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <StatusBadge status={memory.moderationStatus || 'approved'} />
                    {memory.reportCount > 0 && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                        {memory.reportCount} {memory.reportCount === 1 ? 'Report' : 'Reports'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Body Content */}
                <div className="flex flex-1 flex-col justify-between p-4.5 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" />
                        {formatDate(memory.createdAt)}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-amber-500">
                        <Star className="size-3 fill-current" />
                        {memory.rating}/5
                      </span>
                    </div>

                    <h2 className="line-clamp-1 text-sm font-bold text-ink">
                      {memory.title}
                    </h2>

                    <p className="line-clamp-2 text-xs text-muted leading-relaxed">
                      {memory.description}
                    </p>
                  </div>

                  {/* Traveler & Experience attribution */}
                  <div className="border-t border-line/60 pt-2.5 text-[11px] text-muted space-y-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <User className="size-3 text-nile-blue shrink-0" />
                      <span className="truncate">{memory.user?.name || 'Anonymous Traveler'}</span>
                    </div>
                    {memory.experience?.name && (
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="size-3 text-egyptian-gold shrink-0" />
                        <span className="truncate">{memory.experience.name}</span>
                      </div>
                    )}
                    {memory.trip?.title && <p className="truncate pl-[18px] text-[10px]">Trip: {memory.trip.title}</p>}
                  </div>

                  {/* Moderation Actions Bar */}
                  <div className="flex items-center justify-between gap-1.5 border-t border-line/80 pt-3">
                    <button
                      type="button"
                      onClick={() => setInspecting(memory)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-nile-blue hover:bg-surface"
                    >
                      <Eye className="size-3.5" />
                      Details
                    </button>

                    <div className="flex items-center gap-1.5">
                      {isHidden ? (
                        <button
                          type="button"
                          onClick={() => setModerating({ memory, targetStatus: 'approved' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          title="Restore memory to public feed"
                        >
                          <RotateCcw className="size-3.5" />
                          Restore
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setModerating({ memory, targetStatus: 'hidden' })}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          title="Hide memory from public feed"
                        >
                          <EyeOff className="size-3.5" />
                          Hide
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeleting(memory)}
                          className="rounded-lg p-1.5 text-danger hover:bg-danger-bg transition-colors"
                          title="Delete memory record"
                          aria-label="Delete memory record"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <AdminEmpty>No memories found matching the selected filter criteria.</AdminEmpty>
      )}

      {/* Pagination */}
      {memories.length > 0 && (
        <nav
          aria-label="Memories pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
        >
          <span className="text-xs text-muted">
            Page {response?.page || page} of {response?.totalPages || 1} · {response?.total || 0} total records
          </span>
          <div className="flex gap-2">
            <AdminButton disabled={page <= 1} onClick={() => setPage((c) => c - 1)}>
              Previous
            </AdminButton>
            <AdminButton
              disabled={page >= (response?.totalPages || 1)}
              onClick={() => setPage((c) => c + 1)}
            >
              Next
            </AdminButton>
          </div>
        </nav>
      )}

      {/* Inspection Modal */}
      {inspecting && (
        <AdminModal ariaLabel="Inspect Memory Story" onClose={() => setInspecting(null)}>
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-w-2xl w-full">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Memory Inspection
                </span>
                <h2 className="text-lg font-bold text-ink">
                  {inspecting.title}
                </h2>
              </div>
              <StatusBadge status={inspecting.moderationStatus || 'approved'} />
            </div>

            {/* Photos carousel/grid */}
            {inspecting.images?.length > 0 && (
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto rounded-xl">
                {inspecting.images.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Story photo ${idx + 1}`}
                    className="h-40 w-full object-cover rounded-lg"
                  />
                ))}
              </div>
            )}

            <div className="space-y-2 text-xs">
              <p className="text-sm text-ink leading-relaxed whitespace-pre-line">
                {inspecting.description}
              </p>
              <div className="rounded-xl bg-surface p-3 space-y-1.5 text-muted">
                <p><strong>Traveler:</strong> {inspecting.user?.name} ({inspecting.user?.email || 'N/A'})</p>
                <p><strong>Associated Experience:</strong> {inspecting.experience?.name || 'General Story'}</p>
                <p><strong>Associated Trip:</strong> {inspecting.trip?.title || 'Not linked to a trip'}</p>
                <p><strong>Rating:</strong> {inspecting.rating} / 5 Stars</p>
                <p><strong>Active Reports:</strong> {inspecting.reportCount || 0}</p>
                {inspecting.moderationNotes && (
                  <p><strong>Moderator Notes:</strong> {inspecting.moderationNotes}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line pt-3">
              <AdminButton onClick={() => setInspecting(null)}>Close</AdminButton>
              {inspecting.moderationStatus === 'hidden' ? (
                <AdminButton
                  variant="primary"
                  onClick={() => setModerating({ memory: inspecting, targetStatus: 'approved' })}
                >
                  <RotateCcw className="size-3.5" />
                  Restore to Public
                </AdminButton>
              ) : (
                <AdminButton
                  variant="danger"
                  onClick={() => setModerating({ memory: inspecting, targetStatus: 'hidden' })}
                >
                  <EyeOff className="size-3.5" />
                  Hide from Public
                </AdminButton>
              )}
            </div>
          </div>
        </AdminModal>
      )}

      {/* Moderation State Confirmation Modal */}
      {moderating && (
        <AdminModal
          ariaLabel="Confirm Moderation Change"
          onClose={() => setModerating(null)}
        >
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-w-md w-full">
            <h2 className="text-lg font-bold text-ink">
              {moderating.targetStatus === 'hidden' ? 'Hide Memory Story?' : 'Restore Memory Story?'}
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              {moderating.targetStatus === 'hidden'
                ? `Hiding “${moderating.memory.title}” will remove it from the public travel feed. The record remains safely archived in the database for future review.`
                : `Restoring “${moderating.memory.title}” will publish it back onto the public memories wall immediately.`}
            </p>

            <div className="space-y-1.5">
              <label htmlFor="moderation-notes" className="text-xs font-semibold text-ink">
                Internal Review Notes (Optional)
              </label>
              <textarea
                id="moderation-notes"
                rows={3}
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                placeholder="Reason for hiding, moderation rationale, or reviewer comments…"
                className="w-full rounded-xl border border-line p-3 text-xs outline-none focus:border-nile-blue"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <AdminButton onClick={() => setModerating(null)}>Cancel</AdminButton>
              <AdminButton
                variant={moderating.targetStatus === 'hidden' ? 'danger' : 'primary'}
                disabled={busy}
                onClick={executeModeration}
              >
                {busy ? 'Saving…' : `Confirm ${moderating.targetStatus === 'hidden' ? 'Hide' : 'Restore'}`}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <AdminModal ariaLabel="Delete Memory Record" onClose={() => setDeleting(null)}>
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-w-md w-full">
            <h2 className="text-lg font-bold text-ink">
              Delete this memory permanently?
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              “{deleting.title}” will be soft-deleted by the backend. It will no longer appear on public or moderation feeds.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <AdminButton onClick={() => setDeleting(null)}>Cancel</AdminButton>
              <AdminButton variant="danger" disabled={busy} onClick={executeRemove}>
                {busy ? 'Deleting…' : 'Delete Memory'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </main>
  );
}

function formatDate(value) {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}
