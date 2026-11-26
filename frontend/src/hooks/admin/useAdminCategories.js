import { useCallback, useState } from 'react';
import adminService from '../../services/admin.service';
import useAdminResource from './useAdminResource';

/**
 * Manages admin categories & moods listing, create/edit modal state, and delete actions.
 */
export function useAdminCategories() {
  const requestOptions = useCallback(() => adminService.categories.getOptions(), []);
  const { data: response, loading, error, reload } = useAdminResource(requestOptions);

  const categoryItems =
    response?.data?.categoryItems ||
    (response?.data?.categories || []).map((name) => ({ name, type: 'category' }));
  const moodItems =
    response?.data?.moodItems ||
    (response?.data?.moods || []).map((name) => ({ name, type: 'mood' }));

  const [modalMode, setModalMode] = useState(null);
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
    if (!formData.name.trim()) return setActionError('Name is required');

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

  return {
    response, loading, error, reload,
    categoryItems, moodItems,
    modalMode, setModalMode,
    editingItem, deletingItem, setDeletingItem,
    formData, setFormData,
    submitting, actionError,
    openCreate, openEdit, handleSubmit, handleDelete,
  };
}
