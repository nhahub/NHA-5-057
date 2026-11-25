import { useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
  ShieldCheck,
  Server,
  Globe,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  Mail,
  Phone,
  MapPin,
  Eye,
} from 'lucide-react';
import { PageHeader, AdminFooter } from './Dashboard';
import AdminModal, { AdminButton } from '../../components/admin/AdminModal';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import adminService from '../../services/admin.service';
import MaintenanceScreen from '../../maintenance/MaintenanceScreen';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [initialData, setInitialData] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ success: '', error: '' });
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [confirmEnableModalOpen, setConfirmEnableModalOpen] = useState(false);

  const reloadSettings = () => {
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
  };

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

  const handleChange = (path, value) => {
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
  };

  const handleReset = () => {
    if (!initialData) return;
    setFormData(JSON.parse(JSON.stringify(initialData)));
    setFeedback({ success: '', error: '' });
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!formData) return;
    setSaving(true);
    setFeedback({ success: '', error: '' });
    try {
      const response = await adminService.settings.update(formData);
      const updated = response?.data?.settings || formData;
      setInitialData(JSON.parse(JSON.stringify(updated)));
      setFormData(JSON.parse(JSON.stringify(updated)));
      setFeedback({ success: 'Platform settings saved and applied successfully!', error: '' });
    } catch (err) {
      setFeedback({ error: err.message || 'Failed to save platform settings.', success: '' });
    } finally {
      setSaving(false);
    }
  };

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

  const tabs = [
    { id: 'general', label: 'General & Contact', icon: Globe },
    { id: 'homepage', label: 'Announcement Banner', icon: Megaphone },
    { id: 'moderation', label: 'Moderation Policies', icon: ShieldCheck },
    { id: 'platform', label: 'System & Maintenance', icon: Server },
  ];

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8 pb-24">
      <PageHeader
        eyebrow="SYSTEM / CONFIGURATION"
        title="Platform Settings"
        description="Configure live business info, homepage announcements, content moderation rules, and system availability. Changes directly affect the database and public site."
      />

      {/* Success / Error Alerts */}
      {feedback.success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          <span>{feedback.success}</span>
        </div>
      )}
      {feedback.error && <AdminError message={feedback.error} onRetry={reloadSettings} />}

      {/* Settings Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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
        {/* ========================================================================= */}
        {/* TAB 1: GENERAL & CONTACT */}
        {/* ========================================================================= */}
        {activeTab === 'general' && (
          <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink">
                Platform Identity & Public Contact
              </h2>
              <p className="mt-1 text-xs text-muted">
                These details are shown in the public footer, contact modals, and metadata.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Platform Display Name
                </label>
                <input
                  type="text"
                  value={formData?.platformName || ''}
                  onChange={(e) => handleChange('platformName', e.target.value)}
                  placeholder="ECHO Egypt"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Platform Tagline
                </label>
                <input
                  type="text"
                  value={formData?.platformTagline || ''}
                  onChange={(e) => handleChange('platformTagline', e.target.value)}
                  placeholder="Experience Egypt Through Real Memories"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Mail className="size-3.5 text-nile-blue" />
                  Official Support Email
                </label>
                <input
                  type="email"
                  value={formData?.supportEmail || ''}
                  onChange={(e) => handleChange('supportEmail', e.target.value)}
                  placeholder="support@echo-egypt.com"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Phone className="size-3.5 text-nile-blue" />
                  Contact Telephone / Hotline
                </label>
                <input
                  type="text"
                  value={formData?.contactPhone || ''}
                  onChange={(e) => handleChange('contactPhone', e.target.value)}
                  placeholder="+20 100 000 0000"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <MapPin className="size-3.5 text-nile-blue" />
                  Headquarters Physical Address
                </label>
                <input
                  type="text"
                  value={formData?.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Tahrir Square, Cairo, Egypt"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>
            </div>

            {/* Social Links Sub-section */}
            <div className="border-t border-line pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
                Official Social Media Channels
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-ink">Instagram Profile URL</span>
                  <input
                    type="url"
                    value={formData?.socialLinks?.instagram || ''}
                    onChange={(e) => handleChange('socialLinks.instagram', e.target.value)}
                    placeholder="https://instagram.com/echoegypt"
                    className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs outline-none focus:border-nile-blue"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-ink">Facebook Page URL</span>
                  <input
                    type="url"
                    value={formData?.socialLinks?.facebook || ''}
                    onChange={(e) => handleChange('socialLinks.facebook', e.target.value)}
                    placeholder="https://facebook.com/echoegypt"
                    className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs outline-none focus:border-nile-blue"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-ink">X (Twitter) Handle / URL</span>
                  <input
                    type="url"
                    value={formData?.socialLinks?.twitter || ''}
                    onChange={(e) => handleChange('socialLinks.twitter', e.target.value)}
                    placeholder="https://x.com/echoegypt"
                    className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs outline-none focus:border-nile-blue"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-ink">YouTube Channel URL</span>
                  <input
                    type="url"
                    value={formData?.socialLinks?.youtube || ''}
                    onChange={(e) => handleChange('socialLinks.youtube', e.target.value)}
                    placeholder="https://youtube.com/@echoegypt"
                    className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs outline-none focus:border-nile-blue"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ANNOUNCEMENT BANNER */}
        {/* ========================================================================= */}
        {activeTab === 'homepage' && (
          <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink">
                Homepage Announcement Banner
              </h2>
              <p className="mt-1 text-xs text-muted">
                Broadcast announcements, seasonal alerts, or discounts at the top of the public website.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-surface p-4">
              <div>
                <p className="text-xs font-bold text-ink">
                  Enable Public Announcement Banner
                </p>
                <p className="text-[11px] text-muted">
                  When enabled, this message displays prominently at the very top of the public site.
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={Boolean(formData?.announcementBanner?.enabled)}
                  onChange={(e) => handleChange('announcementBanner.enabled', e.target.checked)}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-nile-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Banner Text Message
                </label>
                <input
                  type="text"
                  value={formData?.announcementBanner?.text || ''}
                  onChange={(e) => handleChange('announcementBanner.text', e.target.value)}
                  placeholder="Experience the Grand Egyptian Museum: Special Autumn Tours now open!"
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Banner Color Theme
                </label>
                <select
                  value={formData?.announcementBanner?.type || 'info'}
                  onChange={(e) => handleChange('announcementBanner.type', e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                >
                  <option value="info">Informational (Nile Blue tone)</option>
                  <option value="warning">Seasonal Alert (Egyptian Gold / Amber tone)</option>
                  <option value="promotion">Promotional (Palm Green / Emerald tone)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Optional Click-through Link
                </label>
                <input
                  type="text"
                  value={formData?.announcementBanner?.link || ''}
                  onChange={(e) => handleChange('announcementBanner.link', e.target.value)}
                  placeholder="/explore or https://..."
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                />
              </div>
            </div>

            {/* Live Preview Box */}
            {formData?.announcementBanner?.text && (
              <div className="space-y-2 border-t border-line pt-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Live Banner Preview
                </span>
                <div
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-medium ${
                    formData.announcementBanner.type === 'warning'
                      ? 'bg-amber-100 text-amber-950'
                      : formData.announcementBanner.type === 'promotion'
                      ? 'bg-emerald-100 text-emerald-950'
                      : 'bg-nile-blue text-white'
                  }`}
                >
                  <span>{formData.announcementBanner.text}</span>
                  {formData.announcementBanner.link && (
                    <span className="underline font-bold text-[11px]">Learn more →</span>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: MODERATION POLICIES */}
        {/* ========================================================================= */}
        {activeTab === 'moderation' && (
          <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink">
                Content & Moderation Policies
              </h2>
              <p className="mt-1 text-xs text-muted">
                Govern community contributions and tourist memories workflows under agreed Hybrid Moderation standards.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-surface p-4">
                <div>
                  <p className="text-xs font-bold text-ink">
                    Enable Hybrid Moderation Workflow (Policy C)
                  </p>
                  <p className="text-[11px] text-muted">
                    New memories are published immediately. Reported memories enter the moderation queue without automated deletion.
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={Boolean(formData?.moderation?.hybridModerationEnabled)}
                    onChange={(e) => handleChange('moderation.hybridModerationEnabled', e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-nile-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-surface p-4">
                <div>
                  <p className="text-xs font-bold text-ink">
                    Auto-Approve Community Memories
                  </p>
                  <p className="text-[11px] text-muted">
                    When active, newly submitted memories bypass initial approval gate and go live immediately.
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={Boolean(formData?.moderation?.autoApproveMemories)}
                    onChange={(e) => handleChange('moderation.autoApproveMemories', e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-nile-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink">
                    Maximum Allowed Photos per Memory (1 – 10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData?.moderation?.maxMemoryImages ?? 5}
                    onChange={(e) => handleChange('moderation.maxMemoryImages', Number(e.target.value))}
                    className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink">
                    Community Reviews & Star Ratings
                  </label>
                  <select
                    value={formData?.moderation?.communityReviewsEnabled ? 'true' : 'false'}
                    onChange={(e) => handleChange('moderation.communityReviewsEnabled', e.target.value === 'true')}
                    className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                  >
                    <option value="true">Enabled (Allow star ratings & reviews)</option>
                    <option value="false">Disabled (Stories only, no ratings)</option>
                  </select>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: SYSTEM & MAINTENANCE */}
        {/* ========================================================================= */}
        {activeTab === 'platform' && (
          <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
            <div className="border-b border-line pb-4">
              <h2 className="text-base font-bold text-ink">
                Platform Availability & Maintenance Mode
              </h2>
              <p className="mt-1 text-xs text-muted">
                Control currency display, trip planning capabilities, and system maintenance.
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-rose-950 flex items-center gap-1.5">
                    <AlertTriangle className="size-4 text-rose-600" />
                    Zero-Bypass Maintenance Mode
                  </p>
                  <p className="mt-0.5 text-[11px] text-rose-800/80">
                    When active, public visitors and normal tourists are blocked at the API (HTTP 503) and frontend. <strong>Admin access (/admin) remains permanently accessible.</strong>
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={Boolean(formData?.platform?.maintenanceMode?.enabled)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setConfirmEnableModalOpen(true);
                      } else {
                        handleChange('platform.maintenanceMode.enabled', false);
                      }
                    }}
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-rose-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
                </label>
              </div>

              {formData?.platform?.maintenanceMode?.enabled && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-rose-950 bg-rose-100/90 px-3 py-2 rounded-xl border border-rose-200">
                  <span className="flex size-2 rounded-full bg-rose-600 animate-pulse" />
                  <span className="font-semibold">
                    Maintenance is currently ACTIVE
                    {formData.platform.maintenanceMode.enabledBy?.name
                      ? ` · Activated by ${formData.platform.maintenanceMode.enabledBy.name}`
                      : ''}
                    {formData.platform.maintenanceMode.enabledAt
                      ? ` on ${new Date(formData.platform.maintenanceMode.enabledAt).toLocaleString()}`
                      : ''}
                  </span>
                </div>
              )}

              {/* Maintenance Settings Form Fields */}
              <div className="space-y-4 pt-1">
                {/* Custom Message Field */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-rose-900">
                    <label>Public Maintenance Message</label>
                    <span className="font-normal text-rose-700">
                      {(formData?.platform?.maintenanceMode?.message || '').length} / 500 characters
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={formData?.platform?.maintenanceMode?.message || ''}
                    onChange={(e) => handleChange('platform.maintenanceMode.message', e.target.value)}
                    placeholder="ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!"
                    className="w-full rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-ink outline-none focus:border-rose-500"
                  />
                </div>

                {/* Allowed Roles Checklist */}
                <div className="space-y-1.5 rounded-xl bg-white/70 p-3.5 border border-rose-200">
                  <label className="text-xs font-bold text-rose-950">
                    Allowed Staff Bypass Roles
                  </label>
                  <p className="text-[11px] text-rose-800">
                    Normal users (tourists) can never be granted maintenance bypass.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1.5">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-950 cursor-not-allowed opacity-75">
                      <input
                        type="checkbox"
                        checked
                        disabled
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <span>Administrator (Always Allowed)</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-950 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formData?.platform?.maintenanceMode?.allowedRoles?.includes('reports_manager'))}
                        onChange={(e) => {
                          const currentRoles = formData?.platform?.maintenanceMode?.allowedRoles || ['admin'];
                          const nextRoles = e.target.checked
                            ? Array.from(new Set([...currentRoles, 'reports_manager', 'admin']))
                            : currentRoles.filter((r) => r !== 'reports_manager');
                          handleChange('platform.maintenanceMode.allowedRoles', nextRoles);
                        }}
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <span>Reports Manager (Trust & Safety)</span>
                    </label>
                  </div>
                </div>

                {/* Estimated End Time */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-rose-950">
                      Estimated Completion Time (Optional)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="datetime-local"
                        value={
                          formData?.platform?.maintenanceMode?.estimatedEndAt
                            ? new Date(formData.platform.maintenanceMode.estimatedEndAt)
                                .toISOString()
                                .slice(0, 16)
                            : ''
                        }
                        onChange={(e) => {
                          const val = e.target.value ? new Date(e.target.value).toISOString() : null;
                          handleChange('platform.maintenanceMode.estimatedEndAt', val);
                        }}
                        className="rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-rose-500 flex-1"
                      />
                      {formData?.platform?.maintenanceMode?.estimatedEndAt && (
                        <button
                          type="button"
                          onClick={() => handleChange('platform.maintenanceMode.estimatedEndAt', null)}
                          className="text-[11px] font-semibold text-rose-700 hover:underline shrink-0"
                        >
                          Clear Date
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Reserved IP Bypass Note */}
                  <div className="space-y-1.5 opacity-60">
                    <label className="text-xs font-bold text-rose-950">
                      IP Address Whitelist (Legacy Reserved)
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Reserved - not enforced. Access is role-based."
                      className="w-full rounded-xl border border-rose-200 bg-rose-100/40 px-3 py-2 text-xs text-muted cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Preview Button */}
                <div className="pt-1 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setPreviewModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-rose-300 text-xs font-bold text-rose-900 hover:bg-rose-100/50 transition shadow-2xs"
                  >
                    <Eye className="size-3.5" />
                    Preview Maintenance Screen
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 pt-2">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <DollarSign className="size-3.5 text-nile-blue" />
                  Primary Currency Code
                </label>
                <select
                  value={formData?.platform?.currency || 'EGP'}
                  onChange={(e) => handleChange('platform.currency', e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                >
                  <option value="EGP">Egyptian Pound (EGP)</option>
                  <option value="USD">United States Dollar (USD)</option>
                  <option value="EUR">Euro (EUR)</option>
                  <option value="GBP">British Pound (GBP)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">
                  Itinerary & Trip Planning System
                </label>
                <select
                  value={formData?.platform?.bookingEnabled ? 'true' : 'false'}
                  onChange={(e) => handleChange('platform.bookingEnabled', e.target.value === 'true')}
                  className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
                >
                  <option value="true">Active (Travelers can build and save itineraries)</option>
                  <option value="false">Paused (Browsing only)</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-surface p-4 text-xs text-muted">
              <p className="font-semibold text-ink">
                Infrastructure & Environment Protection Note
              </p>
              <p className="mt-1 leading-relaxed">
                Core server credentials (MongoDB URIs, JWT signing secrets, Cloudinary API keys, Google OAuth secrets) are securely managed through server environment configuration and cannot be modified or leaked through this browser interface.
              </p>
            </div>
          </section>
        )}

        {/* Sticky Action Bar on Unsaved Changes */}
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
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-papyrus-sand hover:bg-white/10"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-egyptian-gold px-4 py-2 text-xs font-bold text-nile-navy shadow-md hover:bg-amber-400"
              >
                <Save className="size-3.5" />
                {saving ? 'Applying…' : 'Save & Apply'}
              </button>
            </div>
          </aside>
        )}

        {/* Normal Form Submit Button */}
        <div className="flex justify-end gap-3 pt-2">
          <AdminButton disabled={!isDirty || saving} onClick={handleReset}>
            Cancel Changes
          </AdminButton>
          <AdminButton variant="primary" type="submit" disabled={!isDirty || saving}>
            <Save className="size-4" />
            {saving ? 'Saving Changes…' : 'Save Platform Settings'}
          </AdminButton>
        </div>
      </form>

      <AdminFooter />

      {/* Confirmation Modal when Enabling Maintenance Mode */}
      {confirmEnableModalOpen && (
        <AdminModal ariaLabel="Confirm Maintenance Mode" onClose={() => setConfirmEnableModalOpen(false)}>
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-w-md w-full">
            <div className="flex items-center gap-2.5 text-rose-600">
              <AlertTriangle className="size-6 shrink-0" />
              <h2 className="text-lg font-bold text-ink">Enable Maintenance Mode?</h2>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Enabling maintenance mode will activate the following platform rules immediately:
            </p>
            <ul className="rounded-xl bg-rose-50/70 p-3.5 text-xs text-rose-950 space-y-2 border border-rose-200">
              <li className="flex items-start gap-2">
                <span className="font-bold">•</span>
                <span>All public visitors and normal tourists are blocked on the site and API with HTTP 503.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold">•</span>
                <span>Only Administrator and selected staff roles in allowedRoles retain access.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold">•</span>
                <span>You will stay logged in, and the <strong>/admin</strong> portal remains accessible to turn it off.</span>
              </li>
            </ul>
            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <AdminButton onClick={() => setConfirmEnableModalOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton
                variant="danger"
                onClick={() => {
                  handleChange('platform.maintenanceMode.enabled', true);
                  setConfirmEnableModalOpen(false);
                }}
              >
                Confirm & Enable Maintenance
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Preview Maintenance Screen Modal */}
      {previewModalOpen && (
        <AdminModal ariaLabel="Maintenance Screen Preview" onClose={() => setPreviewModalOpen(false)}>
          <div className="space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-w-2xl w-full">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <Eye className="size-4 text-nile-blue" />
                Maintenance Screen Live Preview
              </h2>
              <span className="text-[11px] text-muted font-medium">Contained Preview</span>
            </div>
            <div className="max-h-[75vh] overflow-y-auto rounded-2xl">
              <MaintenanceScreen
                variant="preview"
                message={formData?.platform?.maintenanceMode?.message}
                estimatedEndAt={formData?.platform?.maintenanceMode?.estimatedEndAt}
              />
            </div>
            <div className="flex justify-end border-t border-line pt-3">
              <AdminButton onClick={() => setPreviewModalOpen(false)}>Close Preview</AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </main>
  );
}
