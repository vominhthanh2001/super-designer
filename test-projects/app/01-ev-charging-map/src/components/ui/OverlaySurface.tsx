import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export const PhonePortalContext = createContext<HTMLDivElement | null>(null);

export function usePhonePortal(): HTMLDivElement | null {
  return useContext(PhonePortalContext);
}

interface OverlaySurfaceProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  variant?: 'bottom-sheet' | 'modal-center';
  children: ReactNode;
  footer?: ReactNode;
}

export function OverlaySurface({
  open,
  onClose,
  title,
  subtitle,
  variant = 'bottom-sheet',
  children,
  footer,
}: OverlaySurfaceProps) {
  const portalTarget = usePhonePortal();
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let raf = 0;
    let timer = 0;
    if (open) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      setMounted(true);
      raf = window.requestAnimationFrame(() => {
        raf = window.requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      timer = window.setTimeout(() => {
        setMounted(false);
        lastFocusedRef.current?.focus({ preventScroll: true });
      }, reduced ? 0 : 260);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (e.defaultPrevented) return;
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey && (!active || active === first || active === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (visible && panelRef.current) {
      panelRef.current.focus({ preventScroll: true });
    }
  }, [visible]);

  if (!mounted) return null;

  const isSheet = variant === 'bottom-sheet';
  const positioning = portalTarget ? 'absolute inset-0' : 'fixed inset-0';

  const content = (
    <div
      className={[
        positioning,
        'z-50 flex pointer-events-auto',
        isSheet ? 'items-end justify-center' : 'items-center justify-center p-4',
      ].join(' ')}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={onClose}
        className={[
          'optical-scrim absolute inset-0',
          visible ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          'optical-sheet relative z-10 w-full bg-surface border-line-strong shadow-sheet flex flex-col focus:outline-none',
          isSheet
            ? 'max-h-[min(86%,calc(100dvh-24px))] rounded-t-[24px] border-t'
            : 'max-w-[min(360px,calc(100vw-32px))] max-h-[min(82%,calc(100dvh-32px))] rounded-[22px] border',
          visible
            ? 'opacity-100 translate-y-0 scale-100'
            : isSheet
              ? 'opacity-0 translate-y-full scale-100'
              : 'opacity-0 translate-y-2 scale-[0.96]',
        ].join(' ')}
      >
        {isSheet && (
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <span className="w-9 h-[4px] rounded-full bg-ink/20" aria-hidden="true" />
          </div>
        )}

        <div className="px-4 pt-2 pb-3 border-b border-line flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-ink leading-[1.35]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12.5px] text-ink-muted leading-[1.4] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 min-w-[44px] min-h-[44px] -mr-2 -mt-1.5 rounded-xl inline-flex items-center justify-center text-ink-muted hover:bg-surface-sub hover:text-ink transition-colors duration-150 shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-4 py-3.5">
          {children}
        </div>

        {footer && (
          <div className="px-4 pt-3 safe-sheet-pad border-t border-line bg-surface shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, portalTarget ?? document.body);
}
