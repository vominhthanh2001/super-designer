import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  title,
  subtitle,
  footer,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
          closeButtonRef.current?.focus();
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    if (!mounted) return;
    setVisible(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
      previousFocusRef.current?.focus?.();
    }, reducedMotion ? 0 : 290);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="absolute inset-0 z-40 flex flex-col justify-end"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`ed-overlay-scrim absolute inset-0 ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      <div
        ref={panelRef}
        className={[
          'ed-sheet-panel relative z-10 w-full max-h-[88%] flex flex-col',
          'rounded-t-sheet bg-canvas border-t border-line-strong shadow-sheet overflow-hidden',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none',
        ].join(' ')}
      >
        <div className="shrink-0 pt-2.5 pb-3 px-4 border-b border-line bg-canvas">
          <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-ink/15" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 pt-0.5">
              <h2 className="font-display-editorial text-[19px] font-semibold text-ink">{title}</h2>
              {subtitle && (
                <p className="text-[13px] text-ink-secondary leading-[1.45] mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close sheet"
              className="h-11 w-11 min-h-[44px] min-w-[44px] -mt-1 -mr-1.5 shrink-0 inline-flex items-center justify-center rounded-xl text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain phone-scroll px-4 py-4">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 px-4 pt-3 pb-safe-sheet border-t border-line bg-surface-elevated">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
