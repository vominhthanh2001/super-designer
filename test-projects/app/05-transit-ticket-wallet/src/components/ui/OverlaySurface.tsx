import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement?: 'bottom-sheet' | 'modal-center';
  portalContainer?: HTMLElement | null;
  children: React.ReactNode;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  title,
  subtitle,
  placement = 'bottom-sheet',
  portalContainer,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      if (reduced) {
        setVisible(true);
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    } else {
      setVisible(false);
      if (reduced) {
        setMounted(false);
        previousFocusRef.current?.focus?.();
        return;
      }
      const timer = window.setTimeout(() => {
        setMounted(false);
        previousFocusRef.current?.focus?.();
      }, 230);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (visible && panelRef.current) {
      panelRef.current.focus({ preventScroll: true });
    }
  }, [visible]);

  if (!mounted) return null;

  const isSheet = placement === 'bottom-sheet';

  const content = (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Calibrated <= 4px scrim */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`overlay-scrim absolute inset-0 ${visible ? 'opacity-100' : 'opacity-0'}`}
      />

      {isSheet ? (
        <div
          ref={panelRef}
          tabIndex={-1}
          className={[
            'overlay-sheet relative z-10 w-full max-h-[90%] flex flex-col',
            'bg-card text-ink rounded-t-[22px] border-t border-line-strong shadow-sheet outline-none',
            visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
          ].join(' ')}
        >
          {/* Sheet mechanical grabber */}
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <span className="w-10 h-1 rounded-full bg-ink/20" aria-hidden="true" />
          </div>

          <div className="px-4 pb-3 pt-1 flex items-center justify-between gap-3 border-b border-line shrink-0">
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink leading-[1.4] truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[12.5px] text-ink-muted leading-[1.4] truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sheet"
              className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-[10px] inline-flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-sheet-safe phone-scroll">
            {children}
          </div>
        </div>
      ) : (
        <div className="relative z-10 my-auto px-4 w-full">
          <div
            ref={panelRef}
            tabIndex={-1}
            className={[
              'overlay-modal w-full max-h-[82dvh] flex flex-col',
              'bg-card text-ink rounded-[18px] border border-line-strong shadow-popover outline-none',
              visible ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-0',
            ].join(' ')}
          >
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-line shrink-0">
              <div className="min-w-0">
                <h2 className="text-[15.5px] font-bold text-ink leading-[1.4] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[12px] text-ink-muted leading-[1.4] truncate">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-[10px] inline-flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 shrink-0"
              >
                <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 phone-scroll">
              {children}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (portalContainer) {
    return createPortal(content, portalContainer);
  }
  return content;
};
