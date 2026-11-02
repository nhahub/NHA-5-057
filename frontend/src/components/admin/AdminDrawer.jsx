import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AdminButton } from './AdminModal';

export default function AdminDrawer({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => event.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-scrim"
        aria-label="Close drawer overlay"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        className="relative flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl dark:bg-nile-navy"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink dark:text-warm-cream">
            {title}
          </h2>
          <AdminButton onClick={onClose}>
            <X className="size-4" />
            Close
          </AdminButton>
        </div>
        <div className="overflow-y-auto text-sm">{children}</div>
      </aside>
    </div>
  );
}
