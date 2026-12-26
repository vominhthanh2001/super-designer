import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: OverlaySurfaceProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      if (reduced) {
        setVisible(true);
        closeBtnRef.current?.focus();
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
          closeBtnRef.current?.focus();
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }
    setVisible(false);
    const timer = window.setTimeout(
      () => {
        setMounted(false);
        previousFocusRef.current?.focus?.();
      },
      reduced ? 0 : 240
    );
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={onClose}
        className={`overlay-scrim absolute inset-0 ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      <div
        className={[
          'optical-sheet-panel relative z-10 flex max-h-[84%] flex-col rounded-t-[24px]',
          'bg-surface border-t border-x border-line-strong shadow-sheet specular-top',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-7 opacity-0 pointer-events-none',
        ].join(' ')}
      >
        <div className="flex justify-center pt-2.5 pb-1" aria-hidden="true">
          <span className="h-1 w-9 rounded-full bg-white/20" />
        </div>

        <div className="flex items-start justify-between gap-3 px-4 pt-1 pb-3 border-b border-line">
          <div className="min-w-0">
            <h2 className="font-display text-[17px] font-semibold leading-[1.32] tracking-[-0.015em] text-ink">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] leading-[1.45] text-ink-3">{subtitle}</p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="inline-flex h-11 w-11 -mr-1.5 -mt-1 shrink-0 items-center justify-center rounded-xl text-ink-3 hover:bg-hover hover:text-ink active:scale-[0.96] transition-[transform,background-color,color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 phone-feed-scroll">
          {children}
        </div>

        {footer && (
          <div className="flex-none border-t border-line px-4 pt-3 safe-bottom-sheet bg-surface">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
