import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from './cn';
import { Button } from './Button';

export type OverlayPlacement = 'modal-center' | 'drawer-right' | 'drawer-left' | 'bottom-sheet';

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: OverlayPlacement;
  widthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [role="combobox"]:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EXIT_MS = 180;

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  placement = 'modal-center',
  widthClass = 'sm:max-w-[540px]',
  footer,
  children,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const snapshotRef = useRef({ title, subtitle, footer, children });
  if (open) {
    snapshotRef.current = { title, subtitle, footer, children };
  }
  const view = open ? { title, subtitle, footer, children } : snapshotRef.current;
  const titleId = React.useId();

  useEffect(() => {
    if (open) {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      setMounted(true);
      setClosing(false);
      return;
    }
    if (mounted) {
      setClosing(true);
      exitTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, EXIT_MS);
    }
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open || !mounted) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const panel = panelRef.current;
    const firstFocusable = panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    if (firstFocusable) {
      requestAnimationFrame(() => firstFocusable.focus());
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && panel) {
        const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null,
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
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, mounted, onClose]);

  if (!mounted) return null;

  const wrapperAlign: Record<OverlayPlacement, string> = {
    'modal-center': 'items-end sm:items-center sm:justify-center sm:p-6',
    'drawer-right': 'items-end sm:items-stretch sm:justify-end',
    'drawer-left': 'items-end sm:items-stretch sm:justify-start',
    'bottom-sheet': 'items-end justify-center',
  };

  const panelShape: Record<OverlayPlacement, string> = {
    'modal-center': 'max-h-[92dvh] sm:max-h-[88dvh] rounded-t-dialog sm:rounded-dialog border-t sm:border border-line',
    'drawer-right': 'max-h-[92dvh] sm:max-h-[100dvh] sm:h-[100dvh] rounded-t-dialog sm:rounded-none sm:rounded-l-dialog border-t sm:border-t-0 sm:border-l border-line',
    'drawer-left': 'max-h-[92dvh] sm:max-h-[100dvh] sm:h-[100dvh] rounded-t-dialog sm:rounded-none sm:rounded-r-dialog border-t sm:border-t-0 sm:border-r border-line',
    'bottom-sheet': 'max-h-[88dvh] rounded-t-dialog border-t border-line',
  };

  const panelAnim: Record<OverlayPlacement, string> = {
    'modal-center': closing ? 'modal-exit' : 'modal-enter',
    'drawer-right': closing ? 'drawer-right-exit' : 'drawer-right-enter',
    'drawer-left': closing ? 'drawer-left-exit' : 'drawer-left-enter',
    'bottom-sheet': closing ? 'sheet-exit' : 'sheet-enter',
  };

  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex', wrapperAlign[placement])} role="presentation">
      <div
        className={cn('overlay-scrim fixed inset-0', closing ? 'scrim-exit' : 'scrim-enter')}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-placement={placement}
        className={cn(
          'relative z-10 flex w-full flex-col bg-canvas text-ink shadow-drawer',
          panelShape[placement],
          panelAnim[placement],
          widthClass,
        )}
      >
        <div
          className={cn(
            'mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-strong shrink-0',
            placement !== 'bottom-sheet' && 'sm:hidden',
          )}
          aria-hidden="true"
        />
        <header className="shrink-0 flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
              {view.title}
            </h2>
            {view.subtitle && <p className="mt-0.5 text-sm text-ink-secondary leading-snug">{view.subtitle}</p>}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Đóng hộp thoại">
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{view.children}</div>

        {view.footer && (
          <footer
            className={cn(
              'shrink-0 safe-bottom-sheet border-t border-line bg-surface px-5 pt-4 sm:px-6',
              placement === 'modal-center' && 'sm:rounded-b-dialog sm:pb-4',
            )}
          >
            {view.footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
