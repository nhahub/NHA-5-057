import { AlertCircle, Sparkles, Tag } from 'lucide-react';
import AdminModal, { AdminButton } from '../AdminModal';

/**
 * Create/Edit and Delete confirmation modals for experience categories and moods.
 */
export default function CategoryModals({
  modalMode,
  editingItem,
  deletingItem,
  formData,
  setFormData,
  submitting,
  actionError,
  onCloseForm,
  onSubmitForm,
  onCloseDelete,
  onConfirmDelete,
}) {
  return (
    <>
      {modalMode && (
        <AdminModal
          ariaLabel={modalMode === 'create' ? 'Add Classification' : 'Edit Classification'}
          onClose={() => !submitting && onCloseForm()}
        >
          <div className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-4 shadow-xl sm:p-6">
            <div className="border-b border-line pb-3">
              <h3 className="text-lg font-bold text-[#1D1C15]">
                {modalMode === 'create'
                  ? 'Add New Classification'
                  : `Edit ${editingItem?.type === 'mood' ? 'Mood' : 'Category'}`}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {modalMode === 'create'
                  ? 'Create a new category or atmosphere mood.'
                  : `Update details for "${editingItem?.name}".`}
              </p>
            </div>

            {actionError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={onSubmitForm} className="space-y-4">
              {modalMode === 'create' && (
                <div>
                  <label className="block text-xs font-semibold text-[#1D1C15] mb-1.5 uppercase tracking-wider">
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
                      <Tag size={14} /><span>Category</span>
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
                      <Sparkles size={14} /><span>Mood</span>
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-1.5 uppercase tracking-wider">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={formData.type === 'mood' ? 'e.g. Serenity, Starlight' : 'e.g. Spiritual, Coastal'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-surface text-sm focus:border-nile-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1C15] mb-1.5 uppercase tracking-wider">
                  Description (Optional)
                </label>
                <textarea
                  rows={2} value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short note on where this classification applies..."
                  className="w-full px-3.5 py-2 rounded-xl border border-line bg-surface text-xs focus:border-nile-blue focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-line">
                <AdminButton type="button" onClick={onCloseForm} disabled={submitting}>Cancel</AdminButton>
                <AdminButton type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Saving…' : modalMode === 'create' ? 'Create' : 'Save Changes'}
                </AdminButton>
              </div>
            </form>
          </div>
        </AdminModal>
      )}

      {deletingItem && (
        <AdminModal ariaLabel="Delete classification" onClose={() => !submitting && onCloseDelete()}>
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-4 shadow-xl sm:p-6">
            <h3 className="text-lg font-bold text-[#1D1C15]">
              Delete {deletingItem.type === 'mood' ? 'Mood' : 'Category'}?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Are you sure you want to delete <strong className="text-[#1D1C15]">&ldquo;{deletingItem.name}&rdquo;</strong>? Experiences currently tagged with this value will remain intact, but it will be removed from new selection options.
            </p>
            {actionError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" /><span>{actionError}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <AdminButton onClick={onCloseDelete} disabled={submitting}>Cancel</AdminButton>
              <AdminButton variant="danger" onClick={onConfirmDelete} disabled={submitting}>
                {submitting ? 'Deleting…' : 'Delete'}
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
