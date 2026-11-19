import { PageHeader } from './Dashboard';
import ReportsSection from './ReportsSection';

export default function Reports() {
  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="GOVERNANCE / TRUST & SAFETY"
        title="Reports moderation"
        description="Report moderation needs a backend data model and protected endpoints before real cases can appear here."
      />
      <ReportsSection />
    </main>
  );
}
