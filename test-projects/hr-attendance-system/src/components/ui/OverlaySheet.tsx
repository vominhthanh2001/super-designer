import React, { useEffect, useRef, useState } from 'react';

interface OverlaySheetProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  variant: 'drawer' | 'modal';
  maxWidthClass?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

/**
 * Shared accessible overlay shell with real 170ms mounted exit transition,
 * Esc dismissal, body scroll lock, Tab focus trap, and focus restoration.
 */
export const OverlaySheet: React.FC<OverlaySheetProps> = ({
  open,
  onClose,
  ariaLabel,
  variant,
  maxWidthClass,
  initialFocusRef,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (open) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        setClosing(false);
        closeTimerRef.current = null;
      }, 150);
    }
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
      } else {
        panelRef.current
          ?.querySelector<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled])')
          ?.focus();
      }
    }, 20);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.();
    };
  }, [open, onClose, initialFocusRef]);

  // Mobile bottom-sheet drag-down-to-dismiss scroll handoff (direct DOM transform, zero per-frame setState)
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || variant !== 'drawer' || !panel) return;
    let startY = 0;
    let startTime = 0;
    let dragY = 0;
    let dragging = false;
    let scrollEl: HTMLElement | null = null;
    let resetTimer: number | null = null;

    const clearInline = () => {
      panel.style.transition = '';
      panel.style.transform = '';
    };

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 640 || e.touches.length !== 1) return;
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
      startY = e.touches[0].clientY;
      startTime = Date.now();
      dragY = 0;
      dragging = false;
      const target = e.target instanceof HTMLElement ? e.target : null;
      scrollEl = target?.closest('.overscroll-contain-y') ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (window.innerWidth >= 640 || e.touches.length !== 1) return;
      const deltaY = e.touches[0].clientY - startY;
      const atTop = !scrollEl || scrollEl.scrollTop <= 0;
      if (!dragging) {
        if (!atTop || deltaY <= 4) return;
        dragging = true;
      }
      if (deltaY < 0) {
        dragY = 0;
        panel.style.transform = 'translate3d(0, 0, 0)';
        return;
      }
      e.preventDefault();
      dragY = deltaY;
      panel.style.transition = 'none';
      panel.style.transform = `translate3d(0, ${dragY}px, 0)`;
    };

    const onTouchEnd = () => {
      if (!dragging) return;
      dragging = false;
      const vel = dragY / Math.max(1, Date.now() - startTime);
      if (dragY > 110 || (dragY > 48 && vel > 0.5)) {
        clearInline();
        onClose();
        return;
      }
      panel.style.transition = 'transform 190ms var(--ease-style)';
      panel.style.transform = 'translate3d(0, 0, 0)';
      resetTimer = window.setTimeout(() => {
        clearInline();
        resetTimer = null;
      }, 200);
    };

    panel.addEventListener('touchstart', onTouchStart, { passive: true });
    panel.addEventListener('touchmove', onTouchMove, { passive: false });
    panel.addEventListener('touchend', onTouchEnd, { passive: true });
    panel.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      if (resetTimer !== null) window.clearTimeout(resetTimer);
      panel.removeEventListener('touchstart', onTouchStart);
      panel.removeEventListener('touchmove', onTouchMove);
      panel.removeEventListener('touchend', onTouchEnd);
      panel.removeEventListener('touchcancel', onTouchEnd);
      clearInline();
    };
  }, [open, variant, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={
        variant === 'drawer'
          ? 'fixed inset-0 z-50 flex items-end justify-end sm:items-stretch'
          : 'fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10svh]'
      }
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        className={`overlay-scrim absolute inset-0 ${closing ? 'animate-fade-out' : 'animate-fade-in'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        data-lenis-prevent=""
        className={
          variant === 'drawer'
            ? `relative z-10 flex h-[92dvh] w-full flex-col rounded-t-dialog border-t border-line bg-surface shadow-drawer sm:h-[100dvh] sm:rounded-none sm:border-l sm:border-t-0 ${
                maxWidthClass ?? 'sm:max-w-[496px]'
              } ${closing ? 'animate-sheet-out sm:animate-drawer-out' : 'animate-sheet-in sm:animate-drawer-in'}`
            : `relative z-10 w-full overflow-hidden rounded-dialog border border-line-strong bg-surface shadow-popover ${
                maxWidthClass ?? 'max-w-[560px]'
              } ${closing ? 'animate-fade-out' : 'animate-fade-in'}`
        }
      >
        {children}
      </div>
    </div>
  );
};
