/**
 * Homepage Announcement Banner configuration tab with live preview.
 */
export default function SettingsBannerTab({ formData, onChange }) {
  const banner = formData?.announcementBanner || {};

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
      <div className="border-b border-line pb-4">
        <h2 className="text-base font-bold text-ink">Homepage Announcement Banner</h2>
        <p className="mt-1 text-xs text-muted">
          Broadcast announcements, seasonal alerts, or discounts at the top of the public website.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-surface p-4">
        <div>
          <p className="text-xs font-bold text-ink">Enable Public Announcement Banner</p>
          <p className="text-[11px] text-muted">
            When enabled, this message displays prominently at the very top of the public site.
          </p>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={Boolean(banner.enabled)}
            onChange={(e) => onChange('announcementBanner.enabled', e.target.checked)}
            className="peer sr-only"
          />
          <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-nile-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2 space-y-1.5">
          <label className="text-xs font-semibold text-ink">Banner Text Message</label>
          <input
            type="text"
            value={banner.text || ''}
            onChange={(e) => onChange('announcementBanner.text', e.target.value)}
            placeholder="Experience the Grand Egyptian Museum: Special Autumn Tours now open!"
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Banner Color Theme</label>
          <select
            value={banner.type || 'info'}
            onChange={(e) => onChange('announcementBanner.type', e.target.value)}
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          >
            <option value="info">Informational (Nile Blue tone)</option>
            <option value="warning">Seasonal Alert (Egyptian Gold / Amber tone)</option>
            <option value="promotion">Promotional (Palm Green / Emerald tone)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Optional Click-through Link</label>
          <input
            type="text"
            value={banner.link || ''}
            onChange={(e) => onChange('announcementBanner.link', e.target.value)}
            placeholder="/explore or https://..."
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          />
        </div>
      </div>

      {banner.text && (
        <div className="space-y-2 border-t border-line pt-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Live Banner Preview
          </span>
          <div
            className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-medium ${
              banner.type === 'warning'
                ? 'bg-amber-100 text-amber-950'
                : banner.type === 'promotion'
                ? 'bg-emerald-100 text-emerald-950'
                : 'bg-nile-blue text-white'
            }`}
          >
            <span>{banner.text}</span>
            {banner.link && <span className="underline font-bold text-[11px]">Learn more →</span>}
          </div>
        </div>
      )}
    </section>
  );
}
