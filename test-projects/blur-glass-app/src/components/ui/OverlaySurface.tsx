import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export type OverlayPlacement = 'modal-center' | 'bottom-sheet' | 'drawer-left' | 'drawer-right';

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  context?: string;
  placement?: OverlayPlacement;
  headerSlot?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
  /** Disable backdrop blur (used for nested sub-modals so visibleBlurs stays <= 1). */
  disableBlur?: boolean;
  zIndexClass?: string;
  opticalName?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const EXIT_MS = 165;
const OPEN_OVERLAY_STACK: symbol[] = [];

export function OverlaySurface({
  open,
  onClose,
  title,
  context,
  placement = 'modal-center',
  headerSlot,
  footer,
  children,
  maxWidthClass = 'md:max-w-[680px]',
  disableBlur = false,
  zIndexClass = 'z-50',
  opticalName = 'Overlay Modal',
}: OverlaySurfaceProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (rendered) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, EXIT_MS);
      return () => window.clearTimeout(timer);
    }
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;

    const token = Symbol('overlay');
    OPEN_OVERLAY_STACK.push(token);
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    if (OPEN_OVERLAY_STACK.length === 1) {
      document.body.style.overflow = 'hidden';
    }

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (first ?? panel).focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (OPEN_OVERLAY_STACK[OPEN_OVERLAY_STACK.length - 1] !== token) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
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
      const idx = OPEN_OVERLAY_STACK.indexOf(token);
      if (idx >= 0) OPEN_OVERLAY_STACK.splice(idx, 1);
      if (OPEN_OVERLAY_STACK.length === 0) {
        document.body.style.overflow = prevOverflow;
      }
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!rendered) return null;

  const isDrawerRight = placement === 'drawer-right';
  const isDrawerLeft = placement === 'drawer-left';
  const isBottomSheet = placement === 'bottom-sheet';

  const containerClass = isDrawerRight
    ? 'items-end md:items-stretch md:justify-end'
    : isDrawerLeft
      ? 'items-end md:items-stretch md:justify-start'
      : isBottomSheet
        ? 'items-end justify-center'
        : 'items-end md:items-center justify-center md:p-5';

  // #33 Floating Detached Bottom Action Sheet on mobile (< md) + #30 macOS Optical Scale on desktop
  const panelSizeClass = isDrawerRight
    ? `mx-3 mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-h-[86dvh] rounded-dialog md:m-0 md:w-full md:max-h-none md:h-[100dvh] md:rounded-none md:rounded-l-dialog ${maxWidthClass}`
    : isDrawerLeft
      ? `mx-3 mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-h-[86dvh] rounded-dialog md:m-0 md:w-full md:max-h-none md:h-[100dvh] md:rounded-none md:rounded-r-dialog ${maxWidthClass}`
      : isBottomSheet
        ? `mx-3 mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-h-[86dvh] rounded-dialog ${maxWidthClass}`
        : `mx-3 mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-h-[86dvh] rounded-dialog md:m-0 md:w-full md:max-h-[86dvh] ${maxWidthClass}`;

  const motionClass = closing
    ? isDrawerRight
      ? 'anim-sheet-out md:anim-drawer-right-out'
      : isBottomSheet
        ? 'anim-sheet-out'
        : 'anim-sheet-out md:anim-modal-out'
    : isDrawerRight
      ? 'anim-sheet-in md:anim-drawer-right-in'
      : isBottomSheet
        ? 'anim-sheet-in'
        : 'anim-sheet-in md:anim-modal-in';

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex ${containerClass}`}
      role="presentation"
    >
      {/* Solid translucent scrim — zero blur to prevent stacked blur-on-blur */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-[var(--scrim-bg)] ${closing ? 'anim-scrim-out' : 'anim-scrim-in'}`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`luma-overlay-${opticalName.replace(/\s+/g, '-').toLowerCase()}`}
        data-optical-name={disableBlur ? undefined : opticalName}
        tabIndex={-1}
        className={[
          disableBlur
            ? 'bg-[var(--surface-solid-chrome)] border border-[var(--border-strong)]'
            : 'optical-sheet',
          'relative z-10 flex w-full flex-col outline-none shadow-drawer',
          panelSizeClass,
          motionClass,
        ].join(' ')}
      >
        <div className="shrink-0 px-4 pt-2.5 pb-3 sm:px-5 sm:pt-4 border-b border-[var(--border-hairline)]">
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--border-strong)] md:hidden"
          />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id={`luma-overlay-${opticalName.replace(/\s+/g, '-').toLowerCase()}`}
                className="text-base font-semibold leading-[1.3] text-[var(--ink-primary)]"
              >
                {title}
              </h2>
              {context && (
                <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">{context}</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Đóng bảng"
              title="Đóng (Esc)"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {headerSlot && (
          <div className="px-4 py-2.5 sm:px-5 border-b border-[var(--border-hairline)] shrink-0">
            {headerSlot}
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain-sheet px-4 py-4 sm:px-5">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--surface-solid)] rounded-b-dialog px-4 pt-3 safe-bottom-pad sm:px-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
