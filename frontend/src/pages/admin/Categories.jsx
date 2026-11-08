import { useCallback, useState } from 'react';
import { Tag, Plus, Edit2, Trash2, Sparkles, Check, AlertCircle } from 'lucide-react';
import AdminStats from '../../components/admin/AdminStats';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import StatusBadge from '../../components/admin/StatusBadge';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import adminService from '../../services/admin.service';
import useAdminResource from '../../hooks/useAdminResource';
import { AdminFooter, PageHeader } from './Dashboard';

export default function Categories() {
  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: response, loading, error, reload } = useAdminResource(requestOptions);

  const categoryItems = response?.data?.categoryItems || (response?.data?.categories || []).map((name) => ({ name, type: 'category' }));
  const moodItems = response?.data?.moodItems || (response?.data?.moods || []).map((name) => ({ name, type: 'mood' }));

  // Modal states
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', type: 'category', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  const openCreate = (defaultType = 'category') => {
    setFormData({ name: '', type: defaultType, description: '' });
    setEditingItem(null);
    setActionError('');
    setModalMode('create');
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({ name: item.name, type: item.type, description: item.description || '' });
    setActionError('');
    setModalMode('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setActionError('Name is required');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      if (modalMode === 'create') {
        await adminService.categories.create({
          name: formData.name.trim(),
          type: formData.type,
          description: formData.description.trim(),
        });
      } else if (modalMode === 'edit' && editingItem?._id) {
        await adminService.categories.update(editingItem._id, {
          name: formData.name.trim(),
          description: formData.description.trim(),
        });
      }
      await reload();
      setModalMode(null);
    } catch (err) {
      setActionError(err.message || 'Failed to save item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem?._id) return;
    setSubmitting(true);
    setActionError('');
    try {
      await adminService.categories.remove(deletingItem._id);
      await reload();
      setDeletingItem(null);
    } catch (err) {
      setActionError(err.message || 'Failed to delete item');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="CATALOG / CLASSIFICATION"
        title="Categories and moods"
        description="Add, edit, and organize dynamic categories and moods for all Egyptian experiences."
        action={
          <AdminButton variant="primary" onClick={() => openCreate('category')}>
            <Plus className="size-4" />
            Add Classification
          </AdminButton>
        }
      />

      {error && <AdminError message={error} onRetry={reload} />}

      {loading && !response ? (
        <AdminLoading label="Loading category options…" />
      ) : (
        <>
          <AdminStats
            items={[
              { label: 'Experience categories', value: String(categoryItems.length), description: 'Dynamic catalog categories', icon: Tag },
              { label: 'Experience moods', value: String(moodItems.length), description: 'Traveler atmospheric moods', icon: Sparkles },
            ]}
          />

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <ClassificationSection
              title="Experience Categories"
              type="category"
              items={categoryItems}
              onAdd={() => openCreate('category')}
              onEdit={openEdit}
              onDelete={setDeletingItem}
            />
            <ClassificationSection
              title="Experience Moods"
              type="mood"
              items={moodItems}
              onAdd={() => openCreate('mood')}
              onEdit={openEdit}
              onDelete={setDeletingItem}
            />
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      {modalMode && (
        <AdminModal
          ariaLabel={modalMode === 'create' ? 'Add Classification' : 'Edit Classification'}
          onClose={() => !submitting && setModalMode(null)}
        >
          <div className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f3a48]">
            <div className="border-b border-line pb-3 dark:border-white/10">
              <h3 className="text-lg font-bold text-[#1D1C15] dark:text-white">
                {modalMode === 'create' ? 'Add New Classification' : `Edit ${editingItem?.type === 'mood' ? 'Mood' : 'Category'}`}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {modalMode === 'create' ? 'Create a new category or atmosphere mood.' : `Update details for "${editingItem?.name}".`}
              </p>
            </div>

            {actionError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {modalMode === 'create' && (
                <div>
                  <label className="block text-xs font-semibold text-[#1D1C15] dark:text-white mb-1.5 uppercase tracking-wider">
                    Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'category' })}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        formData.type === 'category'
                          ? 'bg-[#006375] text-white border-[#006375]'
                          : 'bg-[#F9F3E8] text-[#1D1C15] border-[#E7E2D7] hover:bg-[#F3EDE2]'
                      }`}
                    >
                      <Tag size={14} />
                      <span>Category</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: 'mood' })}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        formData.type === 'mood'
                          ? 'bg-[#006375] text-white border-[#006375]'
                          : 'bg-[#F9F3E8] text-[#1D1C15] border-[#E7E2D7] hover:bg-[#F3EDE2]'
                      }`}
                    >
                      <Sparkles size={14} />
                      <span>Mood</span>
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] dark:text-white mb-1.5 uppercase tracking-wider">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={formData.type === 'mood' ? 'e.g. Serenity, Starlight' : 'e.g. Spiritual, Coastal'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-surface text-sm focus:border-nile-blue focus:outline-none dark:border-white/10 dark:bg-black/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] dark:text-white mb-1.5 uppercase tracking-wider">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short note on where this classification applies..."
                  className="w-full px-3.5 py-2 rounded-xl border border-line bg-surface text-xs focus:border-nile-blue focus:outline-none resize-none dark:border-white/10 dark:bg-black/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line dark:border-white/10">
                <AdminButton type="button" onClick={() => setModalMode(null)} disabled={submitting}>
                  Cancel
                </AdminButton>
                <AdminButton type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Saving…' : (modalMode === 'create' ? 'Create' : 'Save Changes')}
                </AdminButton>
              </div>
            </form>
          </div>
        </AdminModal>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <AdminModal ariaLabel="Delete classification" onClose={() => !submitting && setDeletingItem(null)}>
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f3a48]">
            <h3 className="text-lg font-bold text-[#1D1C15] dark:text-white">
              Delete {deletingItem.type === 'mood' ? 'Mood' : 'Category'}?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Are you sure you want to delete <strong className="text-[#1D1C15] dark:text-white">"{deletingItem.name}"</strong>? Experiences currently tagged with this value will remain intact, but it will be removed from new selection options.
            </p>

            {actionError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <AdminButton onClick={() => setDeletingItem(null)} disabled={submitting}>
                Cancel
              </AdminButton>
              <AdminButton variant="danger" onClick={handleDelete} disabled={submitting}>
                {submitting ? 'Deleting…' : 'Delete'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      <AdminFooter />
    </main>
  );
}

function ClassificationSection({ title, type, items, onAdd, onEdit, onDelete }) {
  const Icon = type === 'mood' ? Sparkles : Tag;

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0f3a48]">
      <div className="flex items-center justify-between pb-3 border-b border-line dark:border-white/10">
        <div>
          <h2 className="text-base font-bold text-[#1D1C15] dark:text-white flex items-center gap-2">
            <Icon className="size-4 text-[#006375] dark:text-[#ADECFF]" />
            <span>{title}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#446271] dark:bg-white/10 dark:text-white">
              {items.length}
            </span>
          </h2>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="text-xs font-semibold text-[#006375] dark:text-[#ADECFF] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </div>

      {items.length ? (
        <ul className="divide-y divide-line dark:divide-white/10">
          {items.map((item) => (
            <li key={item._id || item.name} className="flex min-h-12 items-center justify-between gap-3 py-2.5">
              <div className="flex items-center gap-2.5 truncate">
                <Icon aria-hidden="true" className="size-4 text-[#006375] shrink-0" />
                <span className="text-sm font-semibold text-[#1D1C15] dark:text-white truncate">
                  {item.name}
                </span>
                {item.description && (
                  <span className="text-xs text-muted truncate hidden sm:inline">
                    • {item.description}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status="Available" />
                {item._id && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="p-1.5 text-muted hover:text-[#006375] hover:bg-[#F5EFE6] rounded-lg transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="p-1.5 text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted py-4 text-center">No items available.</p>
      )}
    </section>
  );
}
