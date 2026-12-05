import { useCallback, useEffect, useMemo, useState } from 'react';
import adminService from '../../services/admin.service';
import { getHeroPublicIds, validateHeroSettings, withDefaultHero } from '../../data/homeHeroDefaults';

function normalizeSettings(settings) {
  const normalized = JSON.parse(JSON.stringify(settings || {}));
  normalized.hero = withDefaultHero(normalized.hero);
  normalized.profileCover = {
    image: normalized.profileCover?.image || '',
    publicId: normalized.profileCover?.publicId || '',
  };
  normalized.teamLeaderboard =
    Array.isArray(normalized.teamLeaderboard) && normalized.teamLeaderboard.length > 0
      ? normalized.teamLeaderboard
      : [
          { id: 'member-1', name: 'Abdulaziz Arafa Al-Saadani', role: 'Full-Stack Architecture, Auth, Places & AI Curator', linkedinUrl: '', order: 1 },
          { id: 'member-2', name: 'Hassan Gamal Obaed', role: 'Admin Portal, RBAC, Users, Settings & Audit Log', linkedinUrl: '', order: 2 },
          { id: 'member-3', name: 'Ibrahim Mohamed Fathallah', role: 'Experiences, Memories & Support System', linkedinUrl: '', order: 3 },
          { id: 'member-4', name: 'Arwa Mohamed Salah', role: 'Trips Planner, Progress, Saved & Reports Moderation', linkedinUrl: '', order: 4 },
        ];
  return normalized;
}

function getSettingsMediaPublicIds(settings) {
  return [...new Set([
    ...getHeroPublicIds(settings?.hero),
    settings?.profileCover?.publicId,
  ].filter(Boolean))];
}

function getUnusedSettingsAssets(previousSettings, draftSettings, savedSettings) {
  const savedIds = new Set(getSettingsMediaPublicIds(savedSettings));
  const candidates = new Set([
    ...getSettingsMediaPublicIds(previousSettings),
    ...getSettingsMediaPublicIds(draftSettings),
  ]);
  return [...candidates].filter((publicId) => !savedIds.has(publicId));
}

async function removeSettingsAssets(publicIds) {
  return Promise.allSettled(publicIds.map((publicId) => adminService.uploads.remove(publicId)));
}

// Manages admin platform settings state, dirty tracking, nested field updates, and persistence.
export function useAdminSettings() {
  const [activeTab, setActiveTab] = useState('hero');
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
        const settings = normalizeSettings(response?.data?.settings);
        setInitialData(settings);
        setFormData(settings);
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
        const settings = normalizeSettings(response?.data?.settings);
        setInitialData(settings);
        setFormData(settings);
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

  // Update a nested property on formData using a dot-separated path.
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

  // Revert all unsaved edits back to the last loaded/saved server state.
  const handleReset = useCallback(async () => {
    if (!initialData) return;
    const draftIds = getSettingsMediaPublicIds(formData);
    const savedIds = new Set(getSettingsMediaPublicIds(initialData));
    const uncommittedIds = draftIds.filter((publicId) => !savedIds.has(publicId));
    setFormData(JSON.parse(JSON.stringify(initialData)));
    setFeedback({ success: '', error: '' });
    const cleanup = await removeSettingsAssets(uncommittedIds);
    if (cleanup.some((result) => result.status === 'rejected')) {
      setFeedback({
        success: '',
        error: 'Changes were reset, but one or more unused uploaded images could not be removed.',
      });
    }
  }, [formData, initialData]);

  // Persist updated settings to the admin API.
  const handleSave = useCallback(
    async (e) => {
      e?.preventDefault();
      if (!formData) return;
      const heroError = validateHeroSettings(formData.hero);
      if (heroError) {
        setFeedback({ error: heroError, success: '' });
        setActiveTab('hero');
        return;
      }
      setSaving(true);
      setFeedback({ success: '', error: '' });
      try {
        const response = await adminService.settings.update(formData);
        const updated = normalizeSettings(response?.data?.settings || formData);
        setInitialData(updated);
        setFormData(updated);
        window.dispatchEvent(new CustomEvent('echo:maintenance'));
        const cleanup = await removeSettingsAssets(getUnusedSettingsAssets(initialData, formData, updated));
        const hasCleanupError = cleanup.some((result) => result.status === 'rejected');
        setFeedback({
          success: hasCleanupError
            ? 'Settings saved. Some replaced images are still referenced elsewhere or could not be deleted.'
            : 'Platform settings saved and applied successfully!',
          error: '',
        });
      } catch (err) {
        setFeedback({ error: err.message || 'Failed to save platform settings.', success: '' });
      } finally {
        setSaving(false);
      }
    },
    [formData, initialData]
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
