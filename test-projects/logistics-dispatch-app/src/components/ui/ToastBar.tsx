import { AlertCircle, RotateCcw, X } from 'lucide-react';
import { ToastNotice } from '../../types';

interface ToastBarProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

/**
 * Reserved strictly for Undo/Rollback actions or critical errors.
 * Routine Copy/Save/Sync actions NEVER spawn corner toasts.
 */
export function ToastBar({ notice, onDismiss }: ToastBarProps) {
  if (!notice) return null;
  const isError = notice.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      data-floating="true"
      className="fixed bottom-4 right-4 z-[60] max-w-[calc(100vw-2rem)] safe-bottom"
    >
      <div
        className={[
          'toast-enter flex items-center gap-3 px-3.5 py-2.5 rounded-md border shadow-floatbar text-[13px] leading-[1.45]',
          isError ? 'bg-bad-bg border-bad-line text-bad-ink' : 'bg-ink border-ink text-white',
        ].join(' ')}
      >
        {isError && <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
        <span className="font-medium">{notice.message}</span>
        {notice.onUndo && (
          <button
            type="button"
            onClick={() => {
              notice.onUndo?.();
              onDismiss();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-semibold text-[12px] leading-[1.4] shrink-0 transition-colors"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            {notice.undoLabel ?? 'Hoàn tác'}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className={`p-1 rounded shrink-0 transition-colors ${isError ? 'hover:bg-red-100' : 'hover:bg-white/15'}`}
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
