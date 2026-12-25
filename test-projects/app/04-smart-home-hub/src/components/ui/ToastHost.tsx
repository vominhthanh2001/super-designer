import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import type { ToastItem } from '../../types';

interface ToastHostProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastHost: React.FC<ToastHostProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute bottom-[74px] left-3 right-3 z-40 flex flex-col gap-2"
    >
      {toasts.map((toast) => {
        const isError = toast.tone === 'error';
        return (
          <div
            key={toast.id}
            role="status"
            className={`reveal-from-bottom pointer-events-auto flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 shadow-popover ${
              isError
                ? 'border-status-bad-dot/30 bg-status-bad-bg text-status-bad-ink'
                : 'border-white/10 bg-[#1E1C1A] text-[#FDFCF9]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              {isError && (
                <AlertTriangle
                  strokeWidth={1.5}
                  className="h-4 w-4 shrink-0 text-status-bad-dot"
                  aria-hidden="true"
                />
              )}
              <p className="text-[13px] font-medium leading-[1.4]">{toast.message}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className={`inline-flex min-h-[48px] items-center gap-1 rounded-xl px-2.5 text-[13px] font-semibold leading-[1.4] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isError ? 'text-status-bad-ink underline underline-offset-2' : 'text-[#9ADDD0]'
                  }`}
                >
                  <RotateCcw strokeWidth={1.6} className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{toast.actionLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="-mr-2 inline-flex h-[48px] w-[48px] items-center justify-center rounded-xl opacity-75 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
