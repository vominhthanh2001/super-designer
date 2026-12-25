import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export type OverlayPlacement = 'modal-center' | 'drawer-right' | 'bottom-sheet';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  placement?: OverlayPlacement;
  maxWidthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Mounted-exit accessible OverlaySurface (modal-center, drawer-right, or mobile bottom-sheet).
 * Supports Escape close, body scroll lock, focus restore, overscroll containment, and safe-area footer.
 * Note: callers displaying dynamic records MUST freeze payloads via useRetainedValue(item).
 */
export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  placement = 'modal-center',
  maxWidthClass = 'max-w-[720px]',
  footer,
  children,
}: OverlaySurfaceProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setRendered(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    } else if (rendered) {
      setVisible(false);
      closeTimerRef.current = window.setTimeout(() => {
        setRendered(false);
        prevFocusRef.current?.focus?.();
      }, 240);
    }
    return undefined;
  }, [open, rendered]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 30);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  if (!rendered) return null;

  const isDrawer = placement === 'drawer-right';
  const isSheet = placement === 'bottom-sheet';

  const containerAlign = isDrawer
    ? 'items-stretch justify-end p-0'
    : isSheet
      ? 'items-end justify-center p-0 sm:p-4'
      : 'items-end sm:items-center justify-center p-0 sm:p-6';

  const panelClasses = isDrawer
    ? `h-[100dvh] w-full max-w-[460px] rounded-none border-l border-line ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-95'
      }`
    : isSheet
      ? `w-full max-w-[640px] max-h-[90dvh] rounded-t-dialog sm:rounded-dialog border border-line ${
          visible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-[0.985]'
        }`
      : `w-full ${maxWidthClass} max-h-[92dvh] sm:max-h-[88dvh] rounded-t-dialog sm:rounded-dialog border border-line ${
          visible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-6 sm:translate-y-2 opacity-0 sm:scale-[0.98]'
        }`;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex ${containerAlign}`}
      role="presentation"
      data-lenis-prevent=""
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 scrim-overlay transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={[
          'relative z-10 flex flex-col bg-surface shadow-drawer outline-none overflow-hidden',
          'transition-[transform,opacity] duration-[240ms] ease-[var(--ease-style)]',
          panelClasses,
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 sm:px-6 py-4 shrink-0 bg-surface">
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-semibold text-ink leading-[1.32]">
              {title}
            </h3>
            {subtitle && <div className="mt-1 text-xs sm:text-sm text-ink-muted">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-control text-ink-secondary hover:bg-band hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 touch-manipulation"
          >
            <X className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>

        <div
          data-lenis-prevent=""
          className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5"
        >
          {children}
        </div>

        {footer && (
          <div
            className="border-t border-line bg-surface px-5 sm:px-6 pt-3.5 shrink-0"
            style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
