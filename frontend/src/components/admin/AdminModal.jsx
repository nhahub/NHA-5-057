import { useEffect, useRef } from 'react';

export default function AdminModal({ children, onClose, ariaLabel = 'Dialog' }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusable = () =>
      [...(dialog?.querySelectorAll(focusableSelector) || [])].filter(
        (element) => element.getClientRects().length > 0
      );
    const focusable = getFocusable();
    const initialFocus = dialog?.querySelector('[data-autofocus]');
    (initialFocus || focusable?.[0] || dialog)?.focus();
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current?.();
      if (event.key !== 'Tab' || !dialog) return;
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
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-scrim p-3 sm:p-5 md:items-center md:p-8"
      onMouseDown={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabIndex={-1}
        className="my-2 max-h-[calc(100dvh-1.5rem)] w-full max-w-[700px] overflow-y-auto overscroll-contain sm:my-5 md:my-0 md:max-h-[calc(100dvh-4rem)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function AdminButton({
  children,
  variant = 'secondary',
  className = '',
  type = 'button',
  ...props
}) {
  const styles = {
    primary:
      'border-nile-blue bg-nile-blue text-white hover:bg-sidebar-active',
    secondary:
      'border-line bg-white text-ink hover:bg-surface dark:border-white/10 dark:bg-nile-navy dark:text-papyrus-sand dark:hover:bg-sidebar-active',
    danger: 'border-danger-bg bg-danger-bg text-danger hover:bg-warning-bg',
    ghost:
      'border-transparent bg-transparent text-nile-blue hover:bg-accent-soft dark:hover:bg-white/10',
  };

  return (
    <button
      type={type}
      className={`inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border px-3.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nile-blue disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
