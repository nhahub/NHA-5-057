import { Plus } from 'lucide-react';
import OptionRow from './OptionRow';
import { MAX_OPTIONS_PER_SERVICE } from './experienceFormUtils';

/**
 * Renders the options/upgrades list inside a ServiceEditor.
 */
export default function ServiceOptionsSection({
  options,
  disabled,
  onAddOption,
  onUpdateOption,
  onToggleOptionActive,
  onSetDefaultOption,
}) {
  return (
    <div className="space-y-2.5 pt-2 border-t border-line/50 dark:border-white/10">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-bold text-ink dark:text-warm-cream">Service Options & Upgrades</span>
          <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted border border-line">
            {options.length} / {MAX_OPTIONS_PER_SERVICE}
          </span>
        </div>
        <button
          type="button"
          disabled={disabled || options.length >= MAX_OPTIONS_PER_SERVICE}
          onClick={onAddOption}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line bg-white hover:bg-surface text-nile-blue text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed dark:bg-transparent dark:border-white/10"
        >
          <Plus className="size-3.5" />
          Add option
        </button>
      </div>

      {options.length === 0 ? (
        <p className="text-[11px] text-muted italic p-2 rounded-lg border border-dashed border-line bg-surface/50 text-center">
          No options added. The service will use standard flat pricing.
        </p>
      ) : (
        <div className="space-y-1.5">
          {options.map((opt, optIndex) => (
            <OptionRow
              key={opt.clientId || opt._id || `opt-${optIndex}`}
              option={opt}
              index={optIndex}
              totalOptions={options.length}
              onChange={(updated) => onUpdateOption(optIndex, updated)}
              onToggleActive={() => onToggleOptionActive(optIndex)}
              onSetDefault={() => onSetDefaultOption(optIndex)}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </div>
  );
}
