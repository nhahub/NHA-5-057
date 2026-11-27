import { Edit2, Plus, Sparkles, Tag, Trash2 } from 'lucide-react';
import AdminStats from '../../components/admin/AdminStats';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import StatusBadge from '../../components/admin/StatusBadge';
import { AdminButton } from '../../components/admin/AdminModal';
import CategoryModals from '../../components/admin/categories/CategoryModals';
import { useAdminCategories } from '../../hooks/admin/useAdminCategories';
import { AdminFooter, PageHeader } from './Dashboard';

/**
 * Admin Categories & Moods management page.
 */
export default function Categories() {
  const c = useAdminCategories();

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="CATALOG / CLASSIFICATION"
        title="Categories and moods"
        description="Add, edit, and organize dynamic categories and moods for all Egyptian experiences."
        action={
          <AdminButton variant="primary" onClick={() => c.openCreate('category')}>
            <Plus className="size-4" />Add Classification
          </AdminButton>
        }
      />

      {c.error && <AdminError message={c.error} onRetry={c.reload} />}

      {c.loading && !c.response ? (
        <AdminLoading label="Loading category options…" />
      ) : (
        <>
          <AdminStats
            items={[
              { label: 'Experience categories', value: String(c.categoryItems.length), description: 'Dynamic catalog categories', icon: Tag },
              { label: 'Experience moods', value: String(c.moodItems.length), description: 'Traveler atmospheric moods', icon: Sparkles },
            ]}
          />

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <ClassificationSection title="Experience Categories" type="category" items={c.categoryItems} onAdd={() => c.openCreate('category')} onEdit={c.openEdit} onDelete={c.setDeletingItem} />
            <ClassificationSection title="Experience Moods" type="mood" items={c.moodItems} onAdd={() => c.openCreate('mood')} onEdit={c.openEdit} onDelete={c.setDeletingItem} />
          </div>
        </>
      )}

      <CategoryModals
        modalMode={c.modalMode}
        editingItem={c.editingItem}
        deletingItem={c.deletingItem}
        formData={c.formData}
        setFormData={c.setFormData}
        submitting={c.submitting}
        actionError={c.actionError}
        onCloseForm={() => c.setModalMode(null)}
        onSubmitForm={c.handleSubmit}
        onCloseDelete={() => c.setDeletingItem(null)}
        onConfirmDelete={c.handleDelete}
      />

      <AdminFooter />
    </main>
  );
}

function ClassificationSection({ title, type, items, onAdd, onEdit, onDelete }) {
  const Icon = type === 'mood' ? Sparkles : Tag;

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <h2 className="flex min-w-0 flex-1 items-center gap-2 text-base font-bold text-[#1D1C15]">
          <Icon className="size-4 text-[#006375]" />
          <span>{title}</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#446271]">
            {items.length}
          </span>
        </h2>
        <button type="button" onClick={onAdd} className="text-xs font-semibold text-[#006375] hover:underline inline-flex items-center gap-1 cursor-pointer">
          <Plus size={14} /><span>Add</span>
        </button>
      </div>

      {items.length ? (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item._id || item.name} className="flex min-h-12 items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2.5 truncate">
                <Icon aria-hidden="true" className="size-4 text-[#006375] shrink-0" />
                <span className="text-sm font-semibold text-[#1D1C15] truncate">{item.name}</span>
                {item.description && <span className="text-xs text-muted truncate hidden sm:inline">• {item.description}</span>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status="Available" />
                {item._id && (
                  <>
                    <button type="button" onClick={() => onEdit(item)} className="p-1.5 text-muted hover:text-[#006375] hover:bg-[#F5EFE6] rounded-lg transition-colors cursor-pointer" title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button type="button" onClick={() => onDelete(item)} className="p-1.5 text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer" title="Delete">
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
