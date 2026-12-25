import { createPortal } from 'react-dom';
import { AlertCircle, RotateCcw, X } from 'lucide-react';
import { usePhonePortal } from './OverlaySurface';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'undo' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

interface ToastHostProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

/**
 * Reserved strictly for Undo/Rollback notices or critical out-of-focus errors.
 * Never used for routine copy/save confirmations.
 */
export function ToastHost({ toast, onDismiss }: ToastHostProps) {
  const portalTarget = usePhonePortal();
  if (!toast) return null;

  const positioning = portalTarget
    ? 'absolute inset-x-3 bottom-[calc(max(10px,env(safe-area-inset-bottom))+68px)]'
    : 'fixed inset-x-3 bottom-[calc(max(10px,env(safe-area-inset-bottom))+68px)]';

  const node = (
    <div
      role="status"
      aria-live="polite"
      className={`${positioning} z-40 pointer-events-none flex justify-center`}
    >
      <div className="toast-enter pointer-events-auto w-full max-w-[404px] rounded-2xl bg-ink text-surface border border-line-strong shadow-popover px-3.5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {toast.tone === 'error' && (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#FCA5A5]" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span className="text-[13px] font-medium leading-[1.4] text-surface">
            {toast.message}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className="min-h-[44px] px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 text-[13px] font-semibold leading-[1.4] text-[#86EFAC] hover:bg-surface/10 active:scale-[0.98] transition-[transform,background-color] duration-150"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              {toast.undoLabel ?? 'Undo'}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="w-11 h-11 min-h-[44px] -mr-1.5 rounded-xl inline-flex items-center justify-center text-surface/80 hover:bg-surface/10 transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(node, portalTarget ?? document.body);
}
