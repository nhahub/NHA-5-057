import { useEffect, useState } from 'react';
import { Compass, RefreshCw, LogIn, Clock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMaintenance } from './maintenanceContext';

function formatCountdown(rawEndAt) {
  if (!rawEndAt) return '';
  const endMs = new Date(rawEndAt).getTime();
  const diffSec = Math.floor((endMs - Date.now()) / 1000);
  if (diffSec <= 0) return 'Finalizing upgrades…';
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s remaining`;
  if (minutes > 0) return `${minutes}m ${seconds}s remaining`;
  return `${seconds}s remaining`;
}

export default function MaintenanceScreen({
  variant = 'fullscreen',
  message: overrideMessage,
  estimatedEndAt: overrideEstimatedEndAt,
}) {
  const context = useMaintenance();
  const message =
    overrideMessage || context.message || 'ECHO Egypt is currently undergoing scheduled platform upgrades. We will be right back!';
  const rawEndAt = overrideEstimatedEndAt !== undefined ? overrideEstimatedEndAt : context.estimatedEndAt;

  const [timeLeft, setTimeLeft] = useState(() => formatCountdown(rawEndAt));
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!rawEndAt) return;
    const interval = setInterval(() => {
      setTimeLeft(formatCountdown(rawEndAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [rawEndAt]);

  const handleManualRefresh = async () => {
    setChecking(true);
    try {
      await context.checkMaintenance?.(true);
    } finally {
      setTimeout(() => setChecking(false), 500);
    }
  };

  const formattedDate = rawEndAt
    ? new Date(rawEndAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  const content = (
    <div className="max-w-lg w-full text-center space-y-6">
      {/* Brand Emblem */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D6A84F] to-amber-600 text-[#071822] shadow-md">
          <Compass size={32} strokeWidth={2.2} />
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1D1C15]">
          ECHO <span className="text-[#D6A84F] font-normal italic">Egypt</span>
        </h1>
        <span className="text-[11px] font-bold tracking-widest uppercase text-[#8A857C]">
          Platform Maintenance
        </span>
      </div>

      {/* Main Message Card */}
      <div className="p-6 bg-white rounded-3xl border border-[#E7E2D7] shadow-xs space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">
          <ShieldAlert className="size-3.5" />
          Scheduled Upgrade in Progress
        </div>

        <p className="text-sm text-[#1D1C15] leading-relaxed whitespace-pre-line font-medium">
          {message}
        </p>

        {formattedDate && (
          <div className="pt-2 border-t border-[#E7E2D7] text-xs text-[#8A857C] space-y-1">
            <div className="flex items-center justify-center gap-1.5 font-medium text-[#1D1C15]">
              <Clock className="size-3.5 text-[#006375]" />
              <span>Estimated Completion: {formattedDate}</span>
            </div>
            {timeLeft && (
              <p className="text-xs font-bold text-[#006375] font-mono">
                {timeLeft}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Automatic Recovery & Controls */}
      <div className="space-y-3">
        <p className="text-xs text-[#8A857C]">
          This page automatically checks for service restoration every 10 seconds.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={checking}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E7E2D7] bg-white text-xs font-semibold text-[#1D1C15] hover:bg-[#F9F3E8] transition shadow-2xs"
          >
            <RefreshCw className={`size-3.5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking Status…' : 'Check Status Now'}
          </button>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#006375] text-xs font-semibold text-white hover:bg-[#004f5e] transition shadow-2xs"
          >
            <LogIn className="size-3.5" />
            Staff Sign In
          </Link>
        </div>
      </div>
    </div>
  );

  if (variant === 'preview') {
    return (
      <div className="w-full bg-[#FFF9EE] rounded-3xl p-8 border border-[#E7E2D7] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-[#FFF9EE] flex flex-col items-center justify-center p-6 text-center select-none overflow-y-auto">
      {content}
    </div>
  );
}
