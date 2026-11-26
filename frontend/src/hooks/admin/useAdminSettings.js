import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../services/admin.service';

/**
 * Manages admin platform settings state, dirty tracking, nested field updates, and persistence.
 */
export function useAdminSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [initialData, setInitialData] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ success: '', error: '' });
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [confirmEnableModalOpen, setConfirmEnableModalOpen] = useState(false);

  const reloadSettings = useCallback(() => {
    setLoading(true);
    setFeedback({ success: '', error: '' });
    adminService.settings
      .get()
      .then((response) => {
        const settings = response?.data?.settings || {};
        setInitialData(JSON.parse(JSON.stringify(settings)));
        setFormData(JSON.parse(JSON.stringify(settings)));
      })
      .catch((err) => {
        setFeedback({ error: err.message || 'Failed to load platform settings.', success: '' });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let isMounted = true;
    adminService.settings
      .get()
      .then((response) => {
        if (!isMounted) return;
        const settings = response?.data?.settings || {};
        setInitialData(JSON.parse(JSON.stringify(settings)));
        setFormData(JSON.parse(JSON.stringify(settings)));
      })
      .catch((err) => {
        if (!isMounted) return;
        setFeedback({ error: err.message || 'Failed to load platform settings.', success: '' });
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const isDirty = useMemo(() => {
    if (!initialData || !formData) return false;
    return JSON.stringify(initialData) !== JSON.stringify(formData);
  }, [initialData, formData]);

  /** Update a nested property on formData using a dot-separated path. */
  const handleChange = useCallback((path, value) => {
    setFormData((prev) => {
      const next = JSON.parse(JSON.stringify(prev || {}));
      const keys = path.split('.');
      let current = next;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return next;
    });
  }, []);

  /** Revert all unsaved edits back to the last loaded/saved server state. */
  const handleReset = useCallback(() => {
    if (!initialData) return;
    setFormData(JSON.parse(JSON.stringify(initialData)));
    setFeedback({ success: '', error: '' });
  }, [initialData]);

  /** Persist updated settings to the admin API. */
  const handleSave = useCallback(
    async (e) => {
      e?.preventDefault();
      if (!formData) return;
      setSaving(true);
      setFeedback({ success: '', error: '' });
      try {
        const response = await adminService.settings.update(formData);
        const updated = response?.data?.settings || formData;
        setInitialData(JSON.parse(JSON.stringify(updated)));
        setFormData(JSON.parse(JSON.stringify(updated)));
        window.dispatchEvent(new CustomEvent('echo:maintenance'));
        setFeedback({ success: 'Platform settings saved and applied successfully!', error: '' });
      } catch (err) {
        setFeedback({ error: err.message || 'Failed to save platform settings.', success: '' });
      } finally {
        setSaving(false);
      }
    },
    [formData]
  );

  return {
    activeTab,
    setActiveTab,
    formData,
    loading,
    saving,
    feedback,
    isDirty,
    previewModalOpen,
    setPreviewModalOpen,
    confirmEnableModalOpen,
    setConfirmEnableModalOpen,
    reloadSettings,
    handleChange,
    handleReset,
    handleSave,
  };
}
