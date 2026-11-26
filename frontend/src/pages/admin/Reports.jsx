import { Flag, ShieldAlert } from 'lucide-react';
import AdminSearch from '../../components/admin/AdminSearch';
import { AdminError, AdminLoading } from '../../components/admin/AdminDataState';
import AdminStats from '../../components/admin/AdminStats';
import AdminReportsTable from '../../components/admin/reports/AdminReportsTable';
import AdminReportReviewModal from '../../components/admin/reports/AdminReportReviewModal';
import { REPORT_STATUS_TABS, useAdminReports } from '../../hooks/admin/useAdminReports';
import { PageHeader } from './Dashboard';

/**
 * Admin Reports Moderation Queue: triage traveler reports, assign staff, and enforce policies.
 */
export default function Reports() {
  const r = useAdminReports();

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-5 lg:p-8">
      <PageHeader
        eyebrow="GOVERNANCE / TRUST & SAFETY"
        title="Reports Moderation Queue"
        description="Review community reports submitted by travelers and platform members. Triage place coordinates, enforce content policies, and assign tickets to Trust & Safety responders."
      />

      {r.feedback.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          ✓ {r.feedback.success}
        </div>
      )}
      {r.feedback.error && <AdminError message={r.feedback.error} />}
      {r.error && <AdminError message={r.error} onRetry={r.reload} />}

      <AdminStats
        items={[
          { label: 'Total Matching Reports', value: String(r.response?.total ?? 0), description: 'Filtered records in database', icon: Flag },
          { label: 'Pending / Received', value: String(r.pendingCount), description: 'Requires moderator evaluation', icon: ShieldAlert },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {REPORT_STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { r.setStatusFilter(tab.id); r.setPage(1); }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                r.statusFilter === tab.id ? 'bg-nile-blue text-white shadow-xs' : 'bg-surface text-muted hover:bg-line'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select value={r.targetTypeFilter} aria-label="Filter reports by target type" onChange={(e) => { r.setTargetTypeFilter(e.target.value); r.setPage(1); }} className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none">
            <option value="all">All Targets</option>
            <option value="place">Places</option>
            <option value="memory">Memories</option>
            <option value="user">Users</option>
            <option value="experience">Experiences</option>
          </select>

          <select value={r.priorityFilter} aria-label="Filter reports by priority" onChange={(e) => { r.setPriorityFilter(e.target.value); r.setPage(1); }} className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none">
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select value={r.assignedFilter} aria-label="Filter reports by assignee" onChange={(e) => { r.setAssignedFilter(e.target.value); r.setPage(1); }} className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none">
            <option value="all">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            <option value="me">Assigned to Me</option>
            {r.assignees.map((staff) => <option key={staff._id} value={staff._id}>{staff.name}</option>)}
          </select>

          <div className="w-full sm:w-56">
            <AdminSearch value={r.searchInput} onChange={r.setSearchInput} placeholder="Search ticket code, notes, reasons…" />
          </div>
        </div>
      </div>

      {r.loading && !r.response ? (
        <AdminLoading label="Loading reports queue…" />
      ) : (
        <AdminReportsTable
          reports={r.reports}
          isReportsManager={r.isReportsManager}
          page={r.response?.page || r.page}
          totalPages={r.response?.totalPages || 1}
          total={r.response?.total || 0}
          onPageChange={r.setPage}
          onSelectReport={r.openReviewModal}
        />
      )}

      <AdminReportReviewModal
        selectedReport={r.selectedReport}
        deletingReport={r.deletingReport}
        isReportsManager={r.isReportsManager}
        isAdmin={r.isAdmin}
        assignees={r.assignees}
        formState={r.formState}
        busy={r.busy}
        onCloseReview={() => r.setSelectedReport(null)}
        onUpdateField={r.updateFormField}
        onSubmitUpdate={r.handleUpdateReport}
        onRequestDelete={r.setDeletingReport}
        onCancelDelete={() => r.setDeletingReport(null)}
        onConfirmDelete={r.handleDeleteReport}
      />
    </main>
  );
}
