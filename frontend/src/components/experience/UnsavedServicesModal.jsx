import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

// Styled confirmation dialog for leaving with unsaved service selections.
export default function UnsavedServicesModal({ isOpen, message, onConfirmLeave, onCancel }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-services-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1D1C15]/50 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E7E2D7] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-[#765400] flex items-center justify-center shrink-0">
            <AlertTriangle size={20} />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-[#888577] hover:text-[#1D1C15] hover:bg-[#F5EFE6] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 id="unsaved-services-title" className="text-xl font-serif font-bold text-[#1D1C15]">Unsaved Selections</h3>
          <p className="text-xs sm:text-sm text-[#3E484C] leading-relaxed">
            {message || 'You have selected additional services that are not yet added to a trip. Leave without saving?'}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl bg-[#F5EFE6] hover:bg-[#EDE4D5] border border-[#E7E2D7] text-[#1D1C15] text-xs font-semibold transition-colors cursor-pointer"
          >
            Stay Here
          </button>
          <button
            type="button"
            onClick={onConfirmLeave}
            className="px-5 py-2.5 rounded-xl bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Leave Page
          </button>
        </div>
      </div>
    </div>
  );
}
