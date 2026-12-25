import { CheckCircle2, RotateCcw, AlertCircle, X } from 'lucide-react';
import { Button } from './Button';

export interface ToastData {
  id: number;
  message: string;
  tone?: 'info' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

export interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-4 right-4 sm:left-auto sm:right-6 top-[calc(64px+env(safe-area-inset-top))] sm:top-[76px] z-[60] flex justify-center sm:justify-end pointer-events-none"
    >
      <div
        className={[
          'pointer-events-auto anim-toast-in flex items-center gap-3 rounded-card px-4 py-2.5 shadow-floatbar max-w-[460px] w-full sm:w-auto',
          isError ? 'bg-status-bad text-white' : 'bg-ink text-white',
        ].join(' ')}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86C9A6]" aria-hidden="true" />
        )}
        <span className="text-sm leading-[1.4] flex-1">{toast.message}</span>
        {toast.onUndo ? (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            className="inline-flex items-center gap-1 min-h-[36px] px-2 rounded-[6px] text-xs font-semibold text-[#F4D6C8] hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {toast.undoLabel ?? 'Hoàn tác'}
          </button>
        ) : null}
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className="text-white/80 hover:text-white hover:bg-white/10 min-w-[32px] min-h-[32px] sm:min-w-[30px] sm:min-h-[30px]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
