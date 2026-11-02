import { PageHeader } from './Dashboard';
import ReportsSection from './ReportsSection';

export default function Reports() {
  return (
    <main className="space-y-6 p-5 md:p-8">
      <PageHeader
        eyebrow="GOVERNANCE / TRUST & SAFETY"
        title="Reports moderation"
        description="Review user flags, investigate community concerns and record clear moderation outcomes."
      />
      <ReportsSection />
    </main>
  );
}
