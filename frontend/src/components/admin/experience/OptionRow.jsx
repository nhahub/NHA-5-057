import { Trash2, RotateCcw, Star } from 'lucide-react';

export default function OptionRow({
  option,
  index,
  onChange,
  onToggleActive,
  onSetDefault,
  disabled = false,
}) {
  const isHidden = option.isActive === false;

  const handleField = (field, value) => {
    if (disabled) return;
    onChange({
      ...option,
      [field]: value,
    });
  };

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 rounded-xl border text-xs transition-colors ${
        isHidden
          ? 'bg-zinc-50 border-zinc-200 opacity-60 dark:bg-black/20 dark:border-white/10'
          : 'bg-white border-line shadow-2xs dark:bg-nile-navy dark:border-white/10'
      }`}
    >
      <div className="flex items-center gap-2 shrink-0">
        <span className="w-5 text-center font-bold text-muted">#{index + 1}</span>
        <button
          type="button"
          disabled={disabled || isHidden}
          onClick={onSetDefault}
          title={option.isDefault ? 'Default option (selected)' : 'Set as default option'}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
            option.isDefault
              ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-900/40 dark:text-amber-200'
              : 'bg-surface text-muted hover:text-ink border border-line dark:bg-white/5 dark:border-white/10'
          }`}
        >
          <Star className={`size-3 ${option.isDefault ? 'fill-current text-amber-600' : ''}`} />
          {option.isDefault ? 'Default' : 'Make default'}
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <input
          type="text"
          disabled={disabled || isHidden}
          maxLength={80}
          placeholder="Option name (e.g. Round-trip, VIP, English guide)"
          value={option.name || ''}
          onChange={(e) => handleField('name', e.target.value)}
          className="h-8 w-full rounded-lg border border-line bg-cream px-2.5 text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream disabled:opacity-50"
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            step="1"
            disabled={disabled || isHidden}
            placeholder="Price"
            value={option.price ?? 0}
            onChange={(e) => handleField('price', Math.max(0, Number(e.target.value) || 0))}
            className="h-8 w-24 rounded-lg border border-line bg-cream px-2 text-right text-xs text-body dark:border-white/10 dark:bg-black/20 dark:text-warm-cream disabled:opacity-50"
          />
          <span className="font-semibold text-muted text-[11px]">EGP</span>
        </div>

        {isHidden ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onToggleActive}
            title="Restore option"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="size-3" />
            Restore
          </button>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={onToggleActive}
            title="Hide option"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2 text-[11px] font-semibold text-muted hover:text-danger hover:border-danger-bg cursor-pointer disabled:opacity-50 dark:bg-transparent dark:border-white/10"
          >
            <Trash2 className="size-3" />
            Hide
          </button>
        )}
      </div>
    </div>
  );
}
