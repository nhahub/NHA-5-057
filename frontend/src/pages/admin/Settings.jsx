import { Settings2 } from 'lucide-react';
import { PageHeader, AdminFooter } from './Dashboard';

export default function SettingsPage() {
  return <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
    <PageHeader eyebrow="SYSTEM / CONFIGURATION" title="Platform settings" description="Platform-level settings require persistent backend storage and protected APIs." />
    <section className="rounded-2xl border border-line bg-white p-5 dark:border-white/10 dark:bg-[#0f3a48] sm:p-8">
      <div className="flex items-start gap-4"><span className="rounded-xl bg-accent-soft p-3 text-nile-blue"><Settings2 aria-hidden="true" className="size-5" /></span><div><h2 className="text-lg font-bold">Settings API not implemented</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">There is no platform settings model or backend endpoint in the current project. This page does not show editable sample values or claim changes were saved.</p><p className="mt-4 text-sm leading-6 text-muted">Runtime configuration such as database credentials, JWT secrets, and Cloudinary keys belongs in backend environment configuration and should not be editable from a browser dashboard.</p></div></div>
    </section>
    <AdminFooter />
  </main>;
}
