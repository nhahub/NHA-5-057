import { AlertTriangle } from 'lucide-react';

export default function ReportsSection() {
  return <section className="rounded-2xl border border-amber-200 bg-alert-bg p-5 dark:border-egyptian-gold/40 dark:bg-[#3a2f18]">
    <div className="flex items-start gap-3"><AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold" /><div><h2 className="font-bold">Reports are not connected</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">The current backend has no Report model, reports route, or moderation controller. No report records or moderation actions are shown here. Add the data model and protected API before enabling this workspace.</p></div></div>
  </section>;
}
