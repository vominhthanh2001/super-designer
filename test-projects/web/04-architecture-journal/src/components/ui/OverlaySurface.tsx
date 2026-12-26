import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  maxWidthClass?: string;
  placement?: 'center' | 'bottom-sheet';
  children: React.ReactNode;
}

const EXIT_MS = 240;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  ariaLabel,
  maxWidthClass = 'max-w-4xl',
  placement = 'center',
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer: number | null = null;

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      if (prefersReducedMotion()) {
        setVisible(true);
      } else {
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            setVisible(true);
          });
        });
      }
    } else if (mounted) {
      setVisible(false);
      const exitDelay = prefersReducedMotion() ? 0 : EXIT_MS;
      if (exitDelay === 0) {
        setMounted(false);
        previousFocusRef.current?.focus();
      } else {
        timer = window.setTimeout(() => {
          setMounted(false);
          previousFocusRef.current?.focus();
        }, exitDelay);
      }
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mounted, onClose]);

  if (!mounted || typeof document === 'undefined') return null;

  const containerAlign =
    placement === 'bottom-sheet'
      ? 'items-end justify-center'
      : 'items-end sm:items-center justify-center sm:p-6';

  const panelRadius =
    placement === 'bottom-sheet'
      ? 'rounded-t-[10px]'
      : 'rounded-t-[8px] sm:rounded-[6px]';

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex ${containerAlign}`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div
        data-state={visible ? 'open' : 'closed'}
        onClick={onClose}
        className="overlay-scrim fixed inset-0"
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        data-state={visible ? 'open' : 'closed'}
        data-lenis-prevent
        className={`overlay-panel relative z-10 w-full ${maxWidthClass} max-h-[90dvh] overflow-y-auto overscroll-contain ${panelRadius} border border-strong bg-paper-mount shadow-modal focus:outline-none safe-modal-bottom`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
};
