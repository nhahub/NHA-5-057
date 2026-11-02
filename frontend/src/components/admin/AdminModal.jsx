import { useEffect } from 'react';

export default function AdminModal({ children, onClose }) {
  useEffect(() => {
    const close = (event) => event.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-scrim p-5 md:p-10"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[700px]"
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
      className={`inline-flex h-[38px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border px-3.5 text-xs font-bold ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
