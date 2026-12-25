import { X } from 'lucide-react';
import type { ToastItem } from '../../types/luma';
import { Button } from './Button';

export interface ToastStackProps {
  toast: ToastItem | null;
  onDismiss: () => void;
  /** Reposition to top edge while an overlay modal/sheet is open so footers stay unobstructed. */
  overlayOpen?: boolean;
}

/** Solid opaque elevated toast — intentionally zero backdrop-filter to stay within blur layer cap. */
export function Toast({ toast, onDismiss, overlayOpen = false }: ToastStackProps) {
  if (!toast) return null;

  const dotColor =
    toast.tone === 'ok'
      ? 'var(--status-ok-dot)'
      : toast.tone === 'bad'
        ? 'var(--status-bad-dot)'
        : 'var(--accent)';

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-[70] flex justify-center px-3"
      style={
        overlayOpen
          ? { top: 'max(14px, env(safe-area-inset-top))' }
          : { bottom: 'calc(84px + env(safe-area-inset-bottom))' }
      }
    >
      <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 rounded-input border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2.5 shadow-popover anim-toast-in">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
          <span className="truncate text-xs font-medium text-[var(--ink-primary)]">
            {toast.message}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {toast.actionLabel && toast.onAction && (
            <Button
              variant="ghost"
              size="sm"
              className="!text-[var(--accent)]"
              onClick={() => {
                toast.onAction?.();
                onDismiss();
              }}
            >
              {toast.actionLabel}
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={onDismiss} aria-label="Đóng thông báo">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
