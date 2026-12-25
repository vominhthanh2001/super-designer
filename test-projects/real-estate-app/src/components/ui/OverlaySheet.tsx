import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export type OverlayPlacement = 'modal-center' | 'drawer-right' | 'bottom-sheet';
type SheetDetent = 'mid' | 'full';

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: OverlayPlacement;
  widthClass?: string;
  footer?: React.ReactNode;
  bodyClassName?: string;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EXIT_MS = 190;

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  placement = 'modal-center',
  widthClass,
  footer,
  bodyClassName = 'px-4 sm:px-6 py-4',
  children,
}: OverlaySurfaceProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dragStateRef = useRef<{ startY: number; startTime: number; lastY: number } | null>(null);

  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [detent, setDetent] = useState<SheetDetent>('full');

  // Stay mounted during exit animation for smooth close transition
  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      setDetent('full');
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const t = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, EXIT_MS);
    return () => window.clearTimeout(t);
  }, [open, rendered]);

  // Focus trap + Escape + body scroll lock
  useEffect(() => {
    if (!open) return;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const panel = panelRef.current;
    const focusTimer = window.setTimeout(() => {
      const first = panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      first?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null,
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lastFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  // #31 / Scroll #4: Mobile multi-detent velocity-snap bottom sheet drag (zero per-frame setState)
  const beginDrag = (clientY: number) => {
    if (window.innerWidth >= 640) return;
    dragStateRef.current = { startY: clientY, startTime: performance.now(), lastY: clientY };
    const panel = panelRef.current;
    if (panel) panel.style.transition = 'none';
  };

  const moveDrag = (clientY: number) => {
    const drag = dragStateRef.current;
    const panel = panelRef.current;
    if (!drag || !panel) return;
    const dy = clientY - drag.startY;
    drag.lastY = clientY;
    // Rubber-band slightly upward past max detent, 1:1 downward
    const offset = dy < 0 ? dy * 0.22 : dy;
    panel.style.transform = `translate3d(0, ${offset}px, 0)`;
  };

  const endDrag = () => {
    const drag = dragStateRef.current;
    const panel = panelRef.current;
    dragStateRef.current = null;
    if (!drag || !panel) return;

    const dy = drag.lastY - drag.startY;
    const elapsed = Math.max(16, performance.now() - drag.startTime);
    const velocity = dy / elapsed; // px/ms

    panel.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
    panel.style.transform = '';

    if (dy > 140 || (velocity > 0.55 && dy > 45)) {
      if (detent === 'full' && velocity < 0.85 && dy < 220) {
        setDetent('mid');
      } else {
        onClose();
      }
    } else if (dy < -55 || velocity < -0.5) {
      setDetent('full');
    }
  };

  const handleHeaderTouchStart = (e: React.TouchEvent) => beginDrag(e.touches[0].clientY);
  const handleHeaderTouchMove = (e: React.TouchEvent) => moveDrag(e.touches[0].clientY);

  const handleBodyTouchMove = (e: React.TouchEvent) => {
    const scroller = bodyRef.current;
    if (!scroller || window.innerWidth >= 640) return;
    const y = e.touches[0].clientY;
    if (!dragStateRef.current && scroller.scrollTop <= 0) {
      beginDrag(y);
      return;
    }
    const drag = dragStateRef.current;
    if (drag) {
      if (scroller.scrollTop <= 0 && y > drag.startY) {
        moveDrag(y);
      } else if (y < drag.startY && scroller.scrollTop <= 0) {
        dragStateRef.current = null;
        if (panelRef.current) panelRef.current.style.transform = '';
      }
    }
  };

  if (!rendered) return null;

  const isModal = placement === 'modal-center';
  const isSheet = placement === 'bottom-sheet';

  const containerAlign = isModal
    ? 'items-end sm:items-center justify-center sm:p-4 lg:p-6'
    : isSheet
      ? 'items-end justify-center'
      : 'items-end sm:items-stretch sm:justify-end';

  const mobileHeightClass = detent === 'mid' ? 'max-h-[62dvh]' : 'max-h-[92dvh]';

  const panelGeometry = isModal
    ? [
        `w-full ${mobileHeightClass} sm:max-h-[90dvh] rounded-t-dialog sm:rounded-dialog border border-hairline shadow-floatbar`,
        widthClass ?? 'sm:max-w-4xl',
        closing ? 'anim-sheet-down-out sm:anim-modal-out' : 'anim-sheet-up sm:anim-modal-in',
      ].join(' ')
    : isSheet
      ? [
          `w-full ${mobileHeightClass} rounded-t-dialog border-t border-hairline shadow-floatbar`,
          widthClass ?? 'sm:max-w-3xl',
          closing ? 'anim-sheet-down-out' : 'anim-sheet-up',
        ].join(' ')
      : [
          'w-full max-h-[92dvh] sm:max-h-none sm:h-[100dvh] rounded-t-dialog sm:rounded-none border-t sm:border-t-0 sm:border-l border-hairline shadow-drawer',
          widthClass ?? 'sm:max-w-[540px]',
          closing ? 'anim-sheet-down-out sm:anim-drawer-right-out' : 'anim-sheet-up sm:anim-drawer-right',
        ].join(' ');

  return (
    <div
      className={`fixed inset-0 z-50 flex ${containerAlign}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`overlay-scrim fixed inset-0 ${closing ? 'anim-scrim-out' : 'anim-scrim-in'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className={`relative z-10 flex flex-col bg-surface overflow-hidden ${panelGeometry}`}
      >
        <div
          className="sm:hidden flex justify-center pt-2.5 pb-1.5 shrink-0 touch-none cursor-grab active:cursor-grabbing"
          onTouchStart={handleHeaderTouchStart}
          onTouchMove={handleHeaderTouchMove}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
          onClick={() => setDetent((prev) => (prev === 'full' ? 'mid' : 'full'))}
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-hairline-strong" />
        </div>
        <header
          className="flex items-start justify-between gap-3 px-4 sm:px-6 pt-1.5 sm:pt-4 pb-3 border-b border-hairline shrink-0 safe-top"
          onTouchStart={handleHeaderTouchStart}
          onTouchMove={handleHeaderTouchMove}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
        >
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-ink leading-[1.3] truncate">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-xs font-mono text-ink-muted mt-0.5 truncate">{subtitle}</p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="shrink-0 -mr-1.5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </header>

        <div
          ref={bodyRef}
          onTouchMove={handleBodyTouchMove}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
          className={`flex-1 overflow-y-auto overscroll-contain-sheet ${bodyClassName}`}
        >
          {children}
        </div>

        {footer ? (
          <footer className="border-t border-hairline bg-surface px-4 sm:px-6 pt-3 safe-bottom shrink-0">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}

/** Freezes the last non-null payload so exit animations keep full intact content. */
export function useRetainedValue<T>(value: T | null): T | null {
  const lastRef = useRef<T | null>(value);
  if (value !== null) lastRef.current = value;
  return value ?? lastRef.current;
}

/** Backwards-compatible alias for OverlaySurface */
export const OverlaySheet = OverlaySurface;
export type OverlaySheetProps = OverlaySurfaceProps;
