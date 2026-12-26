import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { IconButton } from './Button';

export function useRetainedValue<T>(value: T | null): T | null {
  const lastRef = useRef<T | null>(value);
  if (value !== null) {
    lastRef.current = value;
  }
  return value ?? lastRef.current;
}

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  placement?: 'drawer-right' | 'modal-center';
  title: string;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const OverlaySurface: React.FC<OverlaySurfaceProps> = ({
  open,
  onClose,
  placement = 'drawer-right',
  title,
  subtitle,
  headerActions,
  footer,
  maxWidthClass,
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
      document.documentElement.setAttribute('data-overlay-open', 'true');
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setVisible(true);
          panelRef.current?.focus();
        });
      });

      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        document.body.style.overflow = prevOverflow;
      };
    }

    setVisible(false);
    document.documentElement.removeAttribute('data-overlay-open');
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => {
      setMounted(false);
      previousFocusRef.current?.focus();
    }, reduced ? 0 : 230);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  const isDrawer = placement === 'drawer-right';
  const widthClass =
    maxWidthClass ?? (isDrawer ? 'w-full sm:w-[480px] lg:w-[540px]' : 'w-full max-w-[660px]');

  const content = (
    <div
      className={`fixed inset-0 z-50 flex ${
        isDrawer ? 'justify-end' : 'items-end sm:items-center justify-center sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`overlay-scrim fixed inset-0 ${visible ? 'opacity-100' : 'opacity-0'}`}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 flex flex-col bg-surface text-ink-primary focus:outline-none ${widthClass} ${
          isDrawer
            ? `overlay-drawer-panel h-[100dvh] border-l border-line shadow-drawer ${
                visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-95'
              }`
            : `overlay-modal-panel max-h-[90dvh] rounded-t-[14px] sm:rounded-[12px] border border-line-strong shadow-modal ${
                visible
                  ? 'translate-y-0 scale-100 opacity-100'
                  : 'translate-y-3 sm:translate-y-0 sm:scale-[0.97] opacity-0'
              }`
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line bg-surface px-4 sm:px-5 py-3.5 safe-pt">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold leading-[1.35] text-ink-primary truncate">
              {title}
            </h2>
            {subtitle && (
              <div className="mt-0.5 text-xs leading-[1.45] text-ink-muted">{subtitle}</div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerActions}
            <IconButton
              label="Close panel"
              variant="ghost"
              size="sm"
              onClick={onClose}
              icon={<X className="h-4 w-4" strokeWidth={1.5} />}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-line bg-band/70 px-4 sm:px-5 pt-3 safe-pb">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
