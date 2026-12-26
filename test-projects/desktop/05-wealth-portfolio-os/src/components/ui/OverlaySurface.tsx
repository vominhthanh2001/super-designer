import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Freezes the last non-null payload while an overlay finishes its exit animation,
 * preventing jarring empty-shell two-stage collapses.
 */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const ref = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) {
    ref.current = value;
  }
  return value ?? ref.current;
}

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  placement?: 'drawer-right' | 'modal-center' | 'bottom-sheet';
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}

const SIZE_MAP = {
  md: { drawer: 'sm:max-w-[460px]', modal: 'max-w-[520px]' },
  lg: { drawer: 'sm:max-w-[540px]', modal: 'max-w-[680px]' },
  xl: { drawer: 'sm:max-w-[620px]', modal: 'max-w-[820px]' },
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  placement = 'drawer-right',
  title,
  subtitle,
  footer,
  size = 'md',
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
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
    }, reduced ? 0 : 210);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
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
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mounted, onClose]);

  useEffect(() => {
    if (visible && panelRef.current) {
      panelRef.current.focus();
    }
  }, [visible]);

  if (!mounted) return null;

  const isDrawer = placement === 'drawer-right';
  const isSheet = placement === 'bottom-sheet';

  const containerClasses = isDrawer
    ? 'items-end sm:items-stretch justify-end'
    : isSheet
      ? 'items-end justify-center'
      : 'items-end sm:items-center justify-center sm:p-4';

  const panelGeometry = isDrawer
    ? `w-full ${SIZE_MAP[size].drawer} h-[88dvh] sm:h-full rounded-t-[14px] sm:rounded-none sm:border-l border-t sm:border-t-0`
    : isSheet
      ? `w-full ${SIZE_MAP[size].modal} max-h-[88dvh] rounded-t-[14px] border-t border-x`
      : `w-full ${SIZE_MAP[size].modal} max-h-[90dvh] rounded-t-[14px] sm:rounded-[12px] border`;

  const panelMotion = isDrawer
    ? visible
      ? 'opacity-100 translate-y-0 sm:translate-x-0'
      : 'opacity-0 translate-y-6 sm:translate-y-0 sm:translate-x-8'
    : isSheet
      ? visible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-8'
      : visible
        ? 'opacity-100 scale-100 translate-y-0'
        : 'opacity-0 scale-[0.98] translate-y-2';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-50 flex ${containerClasses}`}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 overlay-scrim overlay-scrim-transition ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          'relative z-10 flex flex-col bg-surface border-line-strong shadow-drawer specular-top outline-none',
          panelGeometry,
          'overlay-panel-transition',
          panelMotion,
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold leading-[1.35] text-ink-primary truncate">
              {title}
            </h2>
            {subtitle && (
              <div className="mt-0.5 text-xs leading-[1.45] text-ink-muted truncate">{subtitle}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-[6px] text-ink-muted hover:bg-hover hover:text-ink-primary transition-colors duration-150 shrink-0 -mr-1.5 -mt-1.5 sm:mr-0 sm:mt-0"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto ledger-scroll px-5 py-4">{children}</div>

        {footer && (
          <div className="border-t border-line bg-elevated px-5 py-3.5 safe-pb shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
