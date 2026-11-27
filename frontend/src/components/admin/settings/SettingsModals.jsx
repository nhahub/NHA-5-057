import { AlertTriangle, Eye } from 'lucide-react';
import AdminModal, { AdminButton } from '../AdminModal';
import MaintenanceScreen from '../../../maintenance/MaintenanceScreen';

/**
 * Confirmation & live preview modals for maintenance mode in admin settings.
 */
export default function SettingsModals({
  confirmEnableModalOpen,
  onCloseConfirm,
  onConfirmEnable,
  previewModalOpen,
  onClosePreview,
  maintenanceMessage,
  estimatedEndAt,
}) {
  return (
    <>
      {confirmEnableModalOpen && (
        <AdminModal ariaLabel="Confirm Maintenance Mode" onClose={onCloseConfirm}>
          <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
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
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-line">
              <AdminButton onClick={onCloseConfirm}>Cancel</AdminButton>
              <AdminButton variant="danger" onClick={onConfirmEnable}>
                Confirm & Enable Maintenance
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      {previewModalOpen && (
        <AdminModal ariaLabel="Maintenance Screen Preview" onClose={onClosePreview}>
          <div className="w-full max-w-2xl space-y-4 rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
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
                message={maintenanceMessage}
                estimatedEndAt={estimatedEndAt}
              />
            </div>
            <div className="flex justify-end border-t border-line pt-3">
              <AdminButton onClick={onClosePreview}>Close Preview</AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
