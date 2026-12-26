import React, { useEffect, useRef, useState } from 'react';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  placement?: 'bottom-sheet' | 'modal-center';
  contained?: boolean;
  children: React.ReactNode;
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  ariaLabel,
  placement = 'bottom-sheet',
  contained = true,
  children,
}) => {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      if (prefersReduced) {
        setVisible(true);
        panelRef.current?.focus();
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
          panelRef.current?.focus();
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else {
      setVisible(false);
      if (prefersReduced) {
        setMounted(false);
        prevFocusRef.current?.focus();
        return;
      }
      const timer = window.setTimeout(() => {
        setMounted(false);
        prevFocusRef.current?.focus();
      }, 230);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mounted, onClose]);

  if (!mounted) return null;

  const isSheet = placement === 'bottom-sheet';

  return (
    <div
      className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex ${
        isSheet ? 'items-end justify-center' : 'items-center justify-center p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      {/* Warm charcoal scrim (zero heavy blur for crisp 60fps mobile performance) */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`overlay-scrim absolute inset-0 bg-[#1B1917]/45 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={`overlay-sheet relative z-10 w-full max-h-[88%] overflow-y-auto overscroll-contain bg-elevated border-line-strong text-ink focus:outline-none ${
          isSheet
            ? 'rounded-t-[26px] border-t border-x shadow-sheet safe-sheet-pb'
            : 'max-w-[380px] rounded-2xl border shadow-popover'
        } ${
          visible
            ? 'opacity-100 translate-y-0 scale-100'
            : isSheet
              ? 'opacity-100 translate-y-full'
              : 'opacity-0 scale-95'
        }`}
      >
        {isSheet && (
          <div className="flex justify-center pt-2.5 pb-1" aria-hidden="true">
            <div className="h-1 w-9 rounded-full bg-line-strong" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
