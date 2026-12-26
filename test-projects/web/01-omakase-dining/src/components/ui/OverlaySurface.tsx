import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-[740px]',
  footer,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setMounted(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      setMounted(false);
      previousFocusRef.current?.focus();
    }, reduced ? 0 : 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 60);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (event.defaultPrevented) return;
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        data-state={visible ? 'open' : 'closed'}
        onClick={onClose}
        aria-hidden="true"
        className="overlay-scrim fixed inset-0"
      />

      <div
        ref={panelRef}
        data-state={visible ? 'open' : 'closed'}
        data-lenis-prevent
        className={[
          'overlay-panel-center relative z-10 w-full flex flex-col',
          'max-h-[90dvh] rounded-t-[14px] sm:rounded-[12px] border border-hairline-strong',
          'bg-paper-elevated shadow-[0_14px_32px_rgba(26,24,22,0.14)] overflow-hidden',
          maxWidthClass,
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-hairline shrink-0">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-[22px] sm:text-[24px] font-medium tracking-[-0.02em] leading-[1.24] text-ink-primary"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs font-mono text-ink-muted tabular-nums leading-[1.42]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-11 w-11 sm:h-9 sm:w-9 shrink-0 inline-flex items-center justify-center rounded-[6px] border border-hairline text-ink-secondary hover:text-ink-primary hover:border-hairline-strong focus-editorial transition-colors duration-150"
          >
            <X className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="overflow-y-auto overscroll-contain px-5 sm:px-7 py-5 sm:py-6 flex-1"
        >
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-hairline bg-paper-canvas/80 px-5 sm:px-7 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
