import { Mail, MapPin, Phone } from 'lucide-react';

const SOCIAL_FIELDS = [
  { key: 'instagram', label: 'Instagram Profile URL', placeholder: 'https://instagram.com/echoegypt' },
  { key: 'facebook', label: 'Facebook Page URL', placeholder: 'https://facebook.com/echoegypt' },
  { key: 'twitter', label: 'X (Twitter) Handle / URL', placeholder: 'https://x.com/echoegypt' },
  { key: 'youtube', label: 'YouTube Channel URL', placeholder: 'https://youtube.com/@echoegypt' },
];

/**
 * General & Contact settings tab: platform identity, support contact, and social links.
 */
export default function SettingsGeneralTab({ formData, onChange }) {
  return (
    <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-2xs sm:p-7">
      <div className="border-b border-line pb-4">
        <h2 className="text-base font-bold text-ink">Platform Identity & Public Contact</h2>
        <p className="mt-1 text-xs text-muted">
          These details are shown in the public footer, contact modals, and metadata.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Platform Display Name</label>
          <input
            type="text"
            value={formData?.platformName || ''}
            onChange={(e) => onChange('platformName', e.target.value)}
            placeholder="ECHO Egypt"
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink">Platform Tagline</label>
          <input
            type="text"
            value={formData?.platformTagline || ''}
            onChange={(e) => onChange('platformTagline', e.target.value)}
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
            onChange={(e) => onChange('supportEmail', e.target.value)}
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
            onChange={(e) => onChange('contactPhone', e.target.value)}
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
            onChange={(e) => onChange('address', e.target.value)}
            placeholder="Tahrir Square, Cairo, Egypt"
            className="w-full rounded-xl border border-line bg-surface p-3 text-xs outline-none focus:border-nile-blue"
          />
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
          Official Social Media Channels
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((field) => (
            <div key={field.key} className="space-y-1">
              <span className="text-[11px] font-semibold text-ink">{field.label}</span>
              <input
                type="url"
                value={formData?.socialLinks?.[field.key] || ''}
                onChange={(e) => onChange(`socialLinks.${field.key}`, e.target.value)}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-line bg-surface p-2.5 text-xs outline-none focus:border-nile-blue"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
