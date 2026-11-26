/**
 * Content & Moderation Policies configuration tab.
 */
export default function SettingsModerationTab({ formData, onChange }) {
  const moderation = formData?.moderation || {};

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
      <div className="border-b border-line pb-4">
        <h2 className="text-base font-bold text-ink">Content & Moderation Policies</h2>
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
              checked={Boolean(moderation.hybridModerationEnabled)}
              onChange={(e) => onChange('moderation.hybridModerationEnabled', e.target.checked)}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-zinc-300 peer-checked:bg-nile-blue peer-checked:after:translate-x-full peer-checked:after:border-white after:absolute after:top-0.5 after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all" />
          </label>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-surface p-4">
          <div>
            <p className="text-xs font-bold text-ink">Auto-Approve Community Memories</p>
            <p className="text-[11px] text-muted">
              When active, newly submitted memories bypass initial approval gate and go live immediately.
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={Boolean(moderation.autoApproveMemories)}
              onChange={(e) => onChange('moderation.autoApproveMemories', e.target.checked)}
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
              value={moderation.maxMemoryImages ?? 5}
              onChange={(e) => onChange('moderation.maxMemoryImages', Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Community Reviews & Star Ratings</label>
            <select
              value={moderation.communityReviewsEnabled ? 'true' : 'false'}
              onChange={(e) =>
                onChange('moderation.communityReviewsEnabled', e.target.value === 'true')
              }
              className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
            >
              <option value="true">Enabled (Allow star ratings & reviews)</option>
              <option value="false">Disabled (Stories only, no ratings)</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
