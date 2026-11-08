import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { AdminButton } from './AdminModal';

export default function AdminDrawer({ open, title, onClose, children }) {
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const drawer = drawerRef.current;
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusable = () =>
      [...(drawer?.querySelectorAll(focusableSelector) || [])].filter(
        (element) => element.getClientRects().length > 0
      );
    const focusable = getFocusable();
    (focusable?.[0] || drawer)?.focus();
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
      if (event.key !== 'Tab' || !drawer) return;
      const elements = getFocusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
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
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Details'}
        tabIndex={-1}
        className="relative flex h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-white p-4 shadow-2xl dark:bg-nile-navy sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="admin-drawer-title" className="min-w-0 break-words text-lg font-bold text-ink dark:text-warm-cream">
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
