import { X, RotateCcw, AlertTriangle } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  kind: 'undo' | 'error';
  onUndo?: () => void;
}

interface ToastHostProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

/**
 * Strict anti-spam ToastHost reserved ONLY for Undo/Rollback actions or critical errors.
 * Never used for copy/save/sync confirmations.
 */
export function ToastHost({ toasts, onDismiss }: ToastHostProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed left-4 right-4 sm:right-auto sm:left-6 z-[60] flex flex-col gap-2 pointer-events-none"
      style={{ bottom: 'max(16px, env(safe-area-inset-bottom))' }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className="toast-enter pointer-events-auto flex items-center justify-between gap-3 rounded-control border border-line-strong bg-ink text-canvas px-4 py-3 shadow-floatbar sm:min-w-[300px] sm:max-w-[400px]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {t.kind === 'error' && (
              <AlertTriangle className="w-4 h-4 text-[#F3B1A7] shrink-0" aria-hidden="true" />
            )}
            <span className="text-sm leading-[1.4] truncate">{t.message}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {t.onUndo && (
              <button
                type="button"
                onClick={() => {
                  t.onUndo?.();
                  onDismiss(t.id);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-canvas/15 px-2.5 text-xs font-medium text-canvas hover:bg-canvas/25 transition-colors leading-[1.4] touch-manipulation"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Hoàn tác
              </button>
            )}
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Đóng thông báo"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-canvas/75 hover:text-canvas hover:bg-canvas/10 transition-colors touch-manipulation"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
