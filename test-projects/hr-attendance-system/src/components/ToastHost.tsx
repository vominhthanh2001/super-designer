import React from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import type { ToastMessage } from '../types';
import { Button } from './ui';

interface ToastHostProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  offsetForDrawer?: boolean;
}

export const ToastHost: React.FC<ToastHostProps> = ({
  toasts,
  onDismiss,
  offsetForDrawer = false,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className={`pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-32px)] max-w-[380px] flex-col gap-2 sm:bottom-5 ${
        offsetForDrawer ? 'sm:right-[512px]' : 'sm:right-5'
      }`}
      aria-live="polite"
    >
      {toasts.map((t) => {
        const icon =
          t.tone === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-ok-dot" aria-hidden="true" />
          ) : t.tone === 'warn' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-warn-dot" aria-hidden="true" />
          ) : t.tone === 'bad' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-bad-dot" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
          );

        return (
          <div
            key={t.id}
            className="animate-toast-in pointer-events-auto relative overflow-hidden rounded-card border border-line-strong bg-surface px-3.5 py-3 shadow-popover"
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5">{icon}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-[1.35] text-ink">{t.title}</p>
                {t.detail && (
                  <p className="mt-0.5 text-xs leading-[1.4] text-ink-muted tabular-nums">
                    {t.detail}
                  </p>
                )}
              </div>
              {t.onUndo && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    t.onUndo?.();
                    onDismiss(t.id);
                  }}
                  className="shrink-0 text-accent hover:bg-accent-soft"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {t.undoLabel ?? 'Hoàn tác'}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDismiss(t.id)}
                className="text-ink-muted"
                aria-label="Đóng thông báo"
              >
                <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              </Button>
            </div>
            <div
              className={`animate-toast-timer absolute bottom-0 left-0 right-0 h-[2px] ${
                t.tone === 'ok'
                  ? 'bg-ok-dot'
                  : t.tone === 'warn'
                  ? 'bg-warn-dot'
                  : t.tone === 'bad'
                  ? 'bg-bad-dot'
                  : 'bg-accent'
              }`}
              aria-hidden="true"
            />
          </div>
        );
      })}
    </div>
  );
};
