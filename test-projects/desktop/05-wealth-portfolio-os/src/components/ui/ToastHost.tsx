import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';

export interface ToastNotice {
  id: string;
  tone: 'undo' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ToastHostProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

/**
 * Strictly reserved for Undo/Rollback mutations or critical out-of-focus errors.
 * Portaled above open drawers/modals (z-[60]) so Undo stays visible and clickable.
 */
export const ToastHost: React.FC<ToastHostProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return createPortal(
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-[380px] w-[calc(100vw-2rem)] safe-pb pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={[
            'pointer-events-auto flex items-center justify-between gap-3 rounded-[8px] px-3.5 py-2.5',
            'bg-elevated border shadow-floatbar specular-top reveal-toast',
            t.tone === 'error' ? 'border-status-bad-border' : 'border-line-strong',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {t.tone === 'error' ? (
              <AlertTriangle className="h-4 w-4 text-status-bad shrink-0" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.5} aria-hidden="true" />
            )}
            <p className="text-xs sm:text-[13px] leading-[1.45] text-ink-primary">{t.message}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {t.onAction && t.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  t.onAction?.();
                  onDismiss(t.id);
                }}
                className="min-h-[44px] sm:min-h-0 rounded-[5px] px-2.5 py-1 text-xs font-semibold leading-[1.4] text-brass hover:bg-hover transition-colors duration-150"
              >
                {t.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-[5px] text-ink-muted hover:bg-hover hover:text-ink-primary transition-colors duration-150"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>,
    document.body
  );
};
