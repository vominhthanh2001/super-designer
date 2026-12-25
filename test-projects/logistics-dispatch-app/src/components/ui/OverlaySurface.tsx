import React, { useEffect, useRef, useState } from 'react';

export function useRetainedValue<T>(value: T | null): T | null {
  const ref = useRef<T | null>(value);
  if (value !== null) {
    ref.current = value;
  }
  return value ?? ref.current;
}

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  placement?: 'drawer-right' | 'modal-center';
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function OverlaySurface({
  open,
  onClose,
  ariaLabel,
  placement = 'modal-center',
  maxWidthClass = 'max-w-lg',
  children,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const t = window.setTimeout(() => {
        setMounted(false);
        lastFocusedRef.current?.focus?.();
      }, 240);
      return () => window.clearTimeout(t);
    }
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
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  if (placement === 'drawer-right') {
    return (
      <div className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch">
        <div
          className="overlay-scrim fixed inset-0"
          data-open={visible}
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          data-open={visible}
          className={[
            'responsive-drawer-panel relative z-10 w-full bg-surface border-line flex flex-col overflow-hidden',
            'max-h-[92dvh] rounded-t-xl border-t sm:rounded-none sm:max-h-none sm:h-[100dvh] sm:border-t-0 sm:border-l',
            maxWidthClass,
            'shadow-drawer',
          ].join(' ')}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="overlay-scrim fixed inset-0"
        data-open={visible}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        data-open={visible}
        className={[
          'responsive-modal-panel relative z-10 w-full bg-surface border border-line flex flex-col overflow-hidden shadow-drawer',
          'max-h-[92dvh] rounded-t-xl sm:rounded-lg',
          maxWidthClass,
        ].join(' ')}
      >
        {children}
      </div>
    </div>
  );
}
