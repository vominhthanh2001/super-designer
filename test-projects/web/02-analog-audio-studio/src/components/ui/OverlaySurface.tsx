import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { prefersReducedMotion } from './tactileFeedback';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: 'modal-center' | 'bottom-sheet';
  maxWidthClass?: string;
  footer?: ReactNode;
  children: ReactNode;
}

const EXIT_DURATION_MS = 220;

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  placement = 'modal-center',
  maxWidthClass = 'max-w-2xl',
  footer,
  children,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      if (prefersReducedMotion()) {
        setVisible(true);
        return;
      }
      let raf2: number | null = null;
      const raf = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf);
        if (raf2 !== null) window.cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const delay = prefersReducedMotion() ? 0 : EXIT_DURATION_MS;
    const timer = window.setTimeout(() => {
      setMounted(false);
      previousFocusRef.current?.focus();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.dataset.scrollLocked = 'true';

    const focusTimer = window.setTimeout(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelector<HTMLElement>(
        'button, [href], input, textarea, [tabindex]:not([tabindex="-1"])',
      );
      (focusable ?? dialog).focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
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
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.scrollLocked;
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const isBottomSheet = placement === 'bottom-sheet';

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex justify-center ${
        isBottomSheet
          ? 'items-end'
          : 'items-end sm:items-center sm:p-6'
      }`}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 overlay-scrim transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] flex flex-col surface-card shadow-[0_24px_64px_rgba(0,0,0,0.7)] mech-surface-transition ${
          isBottomSheet
            ? 'rounded-t-[10px]'
            : 'rounded-t-[10px] sm:rounded-[6px]'
        } ${
          visible
            ? 'opacity-100 transform-none'
            : isBottomSheet
              ? 'opacity-0 translate-y-6 scale-100'
              : 'opacity-0 translate-y-4 sm:translate-y-0 sm:scale-[0.98]'
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[rgba(255,255,255,0.08)] shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold leading-[1.28] text-ink-primary">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 font-mono text-xs text-ink-muted leading-[1.45]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] w-11 h-11 sm:min-w-0 sm:min-h-0 sm:w-9 sm:h-9 -mt-1 -mr-1.5 shrink-0 inline-flex items-center justify-center rounded-[4px] text-ink-secondary hover:text-ink-primary hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
          >
            <X className="w-4 h-4" strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5"
        >
          {children}
        </div>

        {footer && (
          <div
            className="shrink-0 px-5 sm:px-6 pt-4 border-t border-[rgba(255,255,255,0.08)] bg-surface-primary/80"
            style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
