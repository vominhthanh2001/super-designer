import { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

export interface ToastPayload {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastHostProps {
  toast: ToastPayload | null;
  onDismiss: () => void;
}

export function ToastHost({ toast, onDismiss }: ToastHostProps) {
  const [rendered, setRendered] = useState<ToastPayload | null>(toast);
  const [visible, setVisible] = useState(Boolean(toast));

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (toast) {
      setRendered(toast);
      let raf1 = 0;
      let raf2 = 0;
      if (reduced) {
        setVisible(true);
      } else {
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => setVisible(true));
        });
      }
      const autoHide = window.setTimeout(() => onDismiss(), 4800);
      return () => {
        if (raf1) cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
        window.clearTimeout(autoHide);
      };
    }
    setVisible(false);
    const cleanup = window.setTimeout(() => setRendered(null), reduced ? 0 : 200);
    return () => window.clearTimeout(cleanup);
  }, [toast, onDismiss]);

  if (!rendered) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute bottom-[78px] left-3.5 right-3.5 z-40 flex justify-center"
    >
      <div
        className={[
          'optical-sheet-panel pointer-events-auto flex w-full items-center justify-between gap-2.5 rounded-2xl',
          'bg-elevated border border-line-strong shadow-popover specular-top px-3.5 py-2',
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3',
        ].join(' ')}
      >
        <span className="text-[13px] leading-[1.4] text-ink">{rendered.message}</span>
        <div className="flex items-center gap-1 shrink-0">
          {rendered.actionLabel && rendered.onAction && (
            <button
              type="button"
              onClick={() => {
                rendered.onAction?.();
                onDismiss();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold leading-[1.4] text-accent hover:bg-hover active:scale-[0.97] transition-colors touch-manipulation"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.55} aria-hidden="true" />
              <span>{rendered.actionLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-3 hover:text-ink transition-colors touch-manipulation"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
