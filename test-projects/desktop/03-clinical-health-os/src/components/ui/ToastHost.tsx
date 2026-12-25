import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { ToastItem } from '../../types/clinical';

interface ToastHostProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastHost: React.FC<ToastHostProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-0 right-0 z-50 flex w-full max-w-[400px] flex-col gap-2 px-4 safe-pb"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-center justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 shadow-floatbar surface-enter ${
            toast.tone === 'error'
              ? 'border-status-badBorder bg-status-badBg text-status-badInk'
              : 'border-line-strong bg-ink-primary text-surface'
          }`}
        >
          <p className="text-xs sm:text-[13px] font-medium leading-[1.45]">{toast.message}</p>
          <div className="flex shrink-0 items-center gap-1.5">
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  onDismiss(toast.id);
                }}
                className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-[5px] px-2.5 py-1 text-xs font-semibold leading-[1.4] transition-colors ${
                  toast.tone === 'error'
                    ? 'bg-surface text-status-badInk hover:bg-subtle'
                    : 'bg-clinical text-surface hover:bg-clinical-hover'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{toast.undoLabel ?? 'Undo'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[5px] opacity-75 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
