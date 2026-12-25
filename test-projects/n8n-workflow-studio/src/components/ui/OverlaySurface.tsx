import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: 'modal-center' | 'bottom-sheet' | 'command-palette';
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Freeze the last non-null payload so closing modals/drawers exit intact in 1 rigid motion. */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const ref = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) {
    ref.current = value;
  }
  return value ?? ref.current;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  placement = 'modal-center',
  maxWidthClass = 'max-w-[740px]',
  children,
  footer,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      document.body.dataset.scrollLock = 'true';
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => {
        window.cancelAnimationFrame(raf);
        document.body.style.overflow = prevOverflow;
        delete document.body.dataset.scrollLock;
      };
    } else if (mounted) {
      setVisible(false);
      const t = window.setTimeout(() => {
        setMounted(false);
        prevFocusRef.current?.focus();
      }, 180);
      return () => window.clearTimeout(t);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!open || !mounted) return;
    const focusTimer = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const list = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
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
    };
  }, [open, mounted, onClose]);

  if (!mounted) return null;

  const isSheet = placement === 'bottom-sheet';
  const isCommand = placement === 'command-palette';

  return createPortal(
    <div
      className={[
        'fixed inset-0 z-50 flex',
        isCommand
          ? 'items-start justify-center px-3 pt-[10svh] sm:pt-[14svh]'
          : isSheet
            ? 'items-end justify-center sm:items-center sm:p-4'
            : 'items-end sm:items-center justify-center p-0 sm:p-6',
      ].join(' ')}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={[
          'absolute inset-0 overlay-scrim transition-opacity',
          isCommand ? 'duration-150' : 'duration-200',
          visible ? 'opacity-100 ease-enter' : 'opacity-0 ease-exit',
        ].join(' ')}
      />

      <div
        ref={panelRef}
        className={[
          'relative z-10 flex flex-col w-full bg-surface border border-line-strong shadow-modal',
          isCommand
            ? 'max-h-[72dvh] rounded-xl'
            : 'max-h-[92dvh] rounded-t-2xl sm:rounded-xl',
          maxWidthClass,
          'transition-[transform,opacity]',
          isCommand
            ? visible
              ? 'duration-[160ms] opacity-100 translate-y-0 scale-100 ease-enter'
              : 'duration-[120ms] opacity-0 -translate-y-2 scale-[0.98] ease-exit'
            : visible
              ? 'duration-[180ms] opacity-100 translate-y-0 scale-100 ease-enter'
              : 'duration-[120ms] opacity-0 translate-y-2 sm:translate-y-0 sm:scale-[0.98] ease-exit',
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-3.5 border-b border-line shrink-0">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-ink leading-[1.35] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-ink-muted leading-[1.45] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 -mr-1.5 -mt-1 rounded-md text-ink-muted hover:text-ink hover:bg-elevated transition-colors duration-150 ease-micro shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-y-contain ff-scroll px-5 py-4">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3 border-t border-line bg-inset/80 shrink-0 safe-bottom sm:pb-3 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
