import { AlertTriangle, DollarSign, Eye } from 'lucide-react';

/**
 * System & Maintenance settings tab: maintenance mode, bypass roles, currency, and booking toggle.
 */
export default function SettingsPlatformTab({
  formData,
  onChange,
  onRequestEnableMaintenance,
  onOpenPreview,
}) {
  const maintenance = formData?.platform?.maintenanceMode || {};
  const platform = formData?.platform || {};

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
      <div className="border-b border-line pb-4">
        <h2 className="text-base font-bold text-ink">Platform Availability & Maintenance Mode</h2>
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
              When active, public visitors and normal tourists are blocked at the API (HTTP 503) and frontend.{' '}
              <strong>Admin access (/admin) remains permanently accessible.</strong>
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={Boolean(maintenance.enabled)}
              onChange={(e) => {
                if (e.target.checked) {
                  onRequestEnableMaintenance();
                } else {
                  onChange('platform.maintenanceMode.enabled', false);
                }
              }}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-rose-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
          </label>
        </div>

        {maintenance.enabled && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-rose-950 bg-rose-100/90 px-3 py-2 rounded-xl border border-rose-200">
            <span className="flex size-2 rounded-full bg-rose-600 animate-pulse" />
            <span className="font-semibold">
              Maintenance is currently ACTIVE
              {maintenance.enabledBy?.name ? ` · Activated by ${maintenance.enabledBy.name}` : ''}
              {maintenance.enabledAt
                ? ` on ${new Date(maintenance.enabledAt).toLocaleString()}`
                : ''}
            </span>
          </div>
        )}

        <div className="space-y-4 pt-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-rose-900">
              <label>Public Maintenance Message</label>
              <span className="font-normal text-rose-700">
                {(maintenance.message || '').length} / 500 characters
              </span>
            </div>
            <textarea
              rows={2}
              maxLength={500}
              value={maintenance.message || ''}
              onChange={(e) => onChange('platform.maintenanceMode.message', e.target.value)}
              placeholder="ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!"
              className="w-full rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-ink outline-none focus:border-rose-500"
            />
          </div>

          <div className="space-y-1.5 rounded-xl bg-white/70 p-3.5 border border-rose-200">
            <label className="text-xs font-bold text-rose-950">Allowed Staff Bypass Roles</label>
            <p className="text-[11px] text-rose-800">
              Normal users (tourists) can never be granted maintenance bypass.
            </p>
            <div className="flex flex-wrap gap-4 pt-1.5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-950 cursor-not-allowed opacity-75">
                <input type="checkbox" checked disabled className="rounded text-rose-600 focus:ring-rose-500" />
                <span>Administrator (Always Allowed)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(maintenance.allowedRoles?.includes('reports_manager'))}
                  onChange={(e) => {
                    const currentRoles = maintenance.allowedRoles || ['admin'];
                    const nextRoles = e.target.checked
                      ? Array.from(new Set([...currentRoles, 'reports_manager', 'admin']))
                      : currentRoles.filter((r) => r !== 'reports_manager');
                    onChange('platform.maintenanceMode.allowedRoles', nextRoles);
                  }}
                  className="rounded text-rose-600 focus:ring-rose-500"
                />
                <span>Reports Manager (Trust & Safety)</span>
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-rose-950">
                Estimated Completion Time (Optional)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  value={
                    maintenance.estimatedEndAt
                      ? new Date(maintenance.estimatedEndAt).toISOString().slice(0, 16)
                      : ''
                  }
                  onChange={(e) => {
                    const val = e.target.value ? new Date(e.target.value).toISOString() : null;
                    onChange('platform.maintenanceMode.estimatedEndAt', val);
                  }}
                  className="rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-rose-500 flex-1"
                />
                {maintenance.estimatedEndAt && (
                  <button
                    type="button"
                    onClick={() => onChange('platform.maintenanceMode.estimatedEndAt', null)}
                    className="text-[11px] font-semibold text-rose-700 hover:underline shrink-0"
                  >
                    Clear Date
                  </button>
                )}
              </div>
            </div>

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

          <div className="pt-1 flex justify-start">
            <button
              type="button"
              onClick={onOpenPreview}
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
            value={platform.currency || 'EGP'}
            onChange={(e) => onChange('platform.currency', e.target.value)}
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
            value={platform.bookingEnabled ? 'true' : 'false'}
            onChange={(e) => onChange('platform.bookingEnabled', e.target.value === 'true')}
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          >
            <option value="true">Active (Travelers can build and save itineraries)</option>
            <option value="false">Paused (Browsing only)</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl bg-surface p-4 text-xs text-muted">
        <p className="font-semibold text-ink">Infrastructure & Environment Protection Note</p>
        <p className="mt-1 leading-relaxed">
          Core server credentials (MongoDB URIs, JWT signing secrets, Cloudinary API keys, Google OAuth secrets) are securely managed through server environment configuration and cannot be modified or leaked through this browser interface.
        </p>
      </div>
    </section>
  );
}
