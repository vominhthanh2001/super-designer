import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { useRetainedValue } from './useRetainedValue';

export type OverlayPlacement = 'modal-center' | 'bottom-sheet' | 'drawer-left';

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: OverlayPlacement;
  maxWidthClass?: string;
  footer?: React.ReactNode;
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
  maxWidthClass = 'max-w-[560px]',
  footer,
  children,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<'closed' | 'open'>('closed');
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useRef(`surface-title-${Math.random().toString(36).slice(2, 8)}`).current;

  // Keep last intact content visible throughout the entire exit transition
  const displayTitle = useRetainedValue(title, open) ?? title;
  const displaySubtitle = useRetainedValue(subtitle, open);
  const displayChildren = useRetainedValue(children, open);
  const displayFooter = useRetainedValue(footer, open);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        setState('open');
        const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
        first?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
    if (!mounted) return;
    setState('closed');
    const t = window.setTimeout(() => {
      setMounted(false);
      prevFocusRef.current?.focus();
    }, EXIT_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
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
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const wrapperCls =
    placement === 'bottom-sheet'
      ? 'items-end justify-center'
      : placement === 'drawer-left'
        ? 'items-stretch justify-start'
        : 'items-center justify-center p-4';

  const panelCls =
    placement === 'bottom-sheet'
      ? 'overlay-sheet-panel flex max-h-[86dvh] w-full flex-col rounded-t-dialog border-t border-studio-border bg-studio-panel shadow-sheet'
      : placement === 'drawer-left'
        ? `overlay-left-panel flex h-[100dvh] w-full ${maxWidthClass} flex-col border-r border-studio-border bg-studio-panel shadow-popover`
        : `overlay-modal-panel flex max-h-[86dvh] w-full ${maxWidthClass} flex-col rounded-dialog border border-studio-border-strong bg-studio-panel shadow-popover`;

  return (
    <div className={`fixed inset-0 z-50 flex ${wrapperCls}`} role="presentation">
      <div
        data-state={state}
        className="overlay-scrim overlay-backdrop fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-state={state}
        className={`relative z-10 ${panelCls}`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-studio-border px-5 py-4 safe-top">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold leading-[1.3] text-ink-primary">
              {displayTitle}
            </h2>
            {displaySubtitle && (
              <p className="mt-0.5 text-xs text-ink-muted tabular-nums">{displaySubtitle}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="overscroll-contain-sheet min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {displayChildren}
        </div>

        {displayFooter && (
          <div className="shrink-0 border-t border-studio-border bg-studio-panel px-5 py-3 safe-bottom">
            {displayFooter}
          </div>
        )}
      </div>
    </div>
  );
}
