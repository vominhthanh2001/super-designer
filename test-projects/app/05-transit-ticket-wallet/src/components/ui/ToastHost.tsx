import React from 'react';
import { RotateCcw, X } from 'lucide-react';

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'neutral' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

interface ToastHostProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

/**
 * Reserved strictly for Undo/Rollback or out-of-focus critical alerts.
 * Routine Copy/Save feedback uses in-place button/icon morphs instead.
 */
export const ToastHost: React.FC<ToastHostProps> = ({ notice, onDismiss }) => {
  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute left-3.5 right-3.5 bottom-[76px] z-40 toast-enter pointer-events-auto"
    >
      <div
        className={[
          'rounded-[12px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 shadow-popover border',
          notice.tone === 'error'
            ? 'bg-[#9E2A2B] text-[#FCFBF8] border-[#7E1F20]'
            : 'bg-graphite text-graphite-ink border-white/12',
        ].join(' ')}
      >
        <p className="text-[13px] leading-[1.4] font-medium min-w-0">{notice.message}</p>
        <div className="flex items-center gap-1 shrink-0">
          {notice.onUndo && (
            <button
              type="button"
              onClick={() => {
                notice.onUndo?.();
                onDismiss();
              }}
              className="min-h-[44px] px-2.5 py-1 rounded-[8px] bg-accent text-[#14171C] text-[12.5px] font-semibold leading-[1.4] inline-flex items-center gap-1 active:scale-[0.98]"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              <span>{notice.undoLabel ?? 'Undo'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] text-graphite-muted hover:text-graphite-ink"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
