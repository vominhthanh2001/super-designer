import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'neutral' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

export interface ToastBarProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

/**
 * Reserved strictly for Undo/Rollback actions or critical out-of-focus system errors.
 * Never fired for routine copy, save, export, or ping actions.
 */
export function ToastBar({ toast, onDismiss }: ToastBarProps) {
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-40 flex justify-center sm:justify-end safe-bottom pointer-events-none"
    >
      <div
        className={[
          'pointer-events-auto inline-flex items-center gap-3 rounded-lg px-3.5 py-2.5 shadow-floatbar border',
          'bg-elevated max-w-[420px] reveal-from-bottom',
          toast.tone === 'error' ? 'border-bad/40' : 'border-line-strong',
        ].join(' ')}
      >
        <span className="text-[13px] text-ink leading-[1.4]">{toast.message}</span>
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-accent-bright hover:bg-accent/15 transition-colors duration-150 ease-micro shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{toast.undoLabel ?? 'Hoàn tác'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className="inline-flex items-center justify-center h-7 w-7 rounded text-ink-muted hover:text-ink hover:bg-surface transition-colors duration-150 ease-micro shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
