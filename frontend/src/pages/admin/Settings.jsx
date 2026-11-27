import { useState } from 'react';
import { CheckCircle2, Globe, Image, Images, Megaphone, RotateCcw, Save, Server, ShieldCheck } from 'lucide-react';
import { AdminFooter, PageHeader } from './Dashboard';
import { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import { useAdminSettings } from '../../hooks/admin/useAdminSettings';
import SettingsGeneralTab from '../../components/admin/settings/SettingsGeneralTab';
import SettingsBannerTab from '../../components/admin/settings/SettingsBannerTab';
import SettingsModerationTab from '../../components/admin/settings/SettingsModerationTab';
import SettingsPlatformTab from '../../components/admin/settings/SettingsPlatformTab';
import SettingsModals from '../../components/admin/settings/SettingsModals';
import SettingsHeroTab from '../../components/admin/settings/SettingsHeroTab';
import SettingsProfileCoverTab from '../../components/admin/settings/SettingsProfileCoverTab';

const SETTINGS_TABS = [
  { id: 'general', label: 'General & Contact', icon: Globe },
  { id: 'hero', label: 'Homepage Hero', icon: Images },
  { id: 'profile-cover', label: 'Profile Cover', icon: Image },
  { id: 'homepage', label: 'Announcement Banner', icon: Megaphone },
  { id: 'moderation', label: 'Moderation Policies', icon: ShieldCheck },
  { id: 'platform', label: 'System & Maintenance', icon: Server },
];

/**
 * Admin Platform Settings page: orchestrates tab navigation, unsaved-change bar, and modals.
 */
export default function SettingsPage() {
  const [mediaUploading, setMediaUploading] = useState(false);
  const {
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
  } = useAdminSettings();

  if (loading) {
    return (
      <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
        <PageHeader
          eyebrow="SYSTEM / CONFIGURATION"
          title="Platform Settings"
          description="Manage live platform configurations, announcement banners, moderation policies, and maintenance mode."
        />
        <AdminLoading label="Loading platform configuration…" />
      </main>
    );
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8 pb-24">
      <PageHeader
        eyebrow="SYSTEM / CONFIGURATION"
        title="Platform Settings"
        description="Configure live business info, homepage announcements, content moderation rules, and system availability. Changes directly affect the database and public site."
      />

      {feedback.success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          <span>{feedback.success}</span>
        </div>
      )}
      {feedback.error && <AdminError message={feedback.error} onRetry={reloadSettings} />}

      {/* Settings Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              disabled={mediaUploading}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-nile-blue text-white shadow-xs'
                  : 'bg-white text-muted hover:bg-surface border border-line'
              }`}
            >
              <Icon size={16} className={isActive ? 'text-egyptian-gold' : 'text-muted'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {activeTab === 'general' && <SettingsGeneralTab formData={formData} onChange={handleChange} />}
        {activeTab === 'hero' && <SettingsHeroTab hero={formData?.hero} onChange={handleChange} saving={saving} onUploadStateChange={setMediaUploading} />}
        {activeTab === 'profile-cover' && (
          <SettingsProfileCoverTab
            cover={formData?.profileCover}
            onChange={handleChange}
            saving={saving}
            onUploadStateChange={setMediaUploading}
          />
        )}
        {activeTab === 'homepage' && <SettingsBannerTab formData={formData} onChange={handleChange} />}
        {activeTab === 'moderation' && <SettingsModerationTab formData={formData} onChange={handleChange} />}
        {activeTab === 'platform' && (
          <SettingsPlatformTab
            formData={formData}
            onChange={handleChange}
            onRequestEnableMaintenance={() => setConfirmEnableModalOpen(true)}
            onOpenPreview={() => setPreviewModalOpen(true)}
          />
        )}

        {isDirty && (
          <aside
            aria-label="Unsaved settings changes"
            className="fixed bottom-4 right-4 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-egyptian-gold/40 bg-nile-navy p-4 text-white shadow-2xl backdrop-blur-md flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-egyptian-gold animate-ping" />
              <p className="text-xs font-semibold text-papyrus-sand">
                You have unsaved platform configuration changes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                disabled={saving || mediaUploading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-papyrus-sand hover:bg-white/10"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
              <button
                type="submit"
                disabled={saving || mediaUploading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-egyptian-gold px-4 py-2 text-xs font-bold text-nile-navy shadow-md hover:bg-amber-400"
              >
                <Save className="size-3.5" />
                {saving ? 'Applying…' : 'Save & Apply'}
              </button>
            </div>
          </aside>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <AdminButton disabled={!isDirty || saving || mediaUploading} onClick={handleReset}>
            Cancel Changes
          </AdminButton>
          <AdminButton variant="primary" type="submit" disabled={!isDirty || saving || mediaUploading}>
            <Save className="size-4" />
            {saving ? 'Saving Changes…' : 'Save Platform Settings'}
          </AdminButton>
        </div>
      </form>

      <AdminFooter />

      <SettingsModals
        confirmEnableModalOpen={confirmEnableModalOpen}
        onCloseConfirm={() => setConfirmEnableModalOpen(false)}
        onConfirmEnable={() => {
          handleChange('platform.maintenanceMode.enabled', true);
          setConfirmEnableModalOpen(false);
        }}
        previewModalOpen={previewModalOpen}
        onClosePreview={() => setPreviewModalOpen(false)}
        maintenanceMessage={formData?.platform?.maintenanceMode?.message}
        estimatedEndAt={formData?.platform?.maintenanceMode?.estimatedEndAt}
      />
    </main>
  );
}
