import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { prefersReducedMotion } from './tactileFeedback';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  prefixLabel?: string;
  className?: string;
  fullWidth?: boolean;
}

interface PortalPosition {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
  openAbove: boolean;
}

const VIEWPORT_EDGE_PX = 8;
const MENU_GAP_PX = 6;
const MAX_MENU_WIDTH_PX = 312;

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  prefixLabel,
  className = '',
  fullWidth = false,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [portalPos, setPortalPos] = useState<PortalPosition>({
    left: VIEWPORT_EDGE_PX,
    top: 0,
    width: 220,
    maxHeight: 260,
    openAbove: false,
  });
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  const syncPortalPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxAvailWidth = Math.max(160, vw - VIEWPORT_EDGE_PX * 2);
    const desiredWidth = fullWidth
      ? Math.min(rect.width, maxAvailWidth)
      : Math.min(MAX_MENU_WIDTH_PX, Math.max(rect.width, 224), maxAvailWidth);

    const clampedLeft = Math.max(
      VIEWPORT_EDGE_PX,
      Math.min(rect.left, vw - desiredWidth - VIEWPORT_EDGE_PX),
    );

    const estimatedH = Math.min(280, options.length * 56 + 12);
    const spaceBelow = vh - rect.bottom - VIEWPORT_EDGE_PX - MENU_GAP_PX;
    const spaceAbove = rect.top - VIEWPORT_EDGE_PX - MENU_GAP_PX;
    const openAbove = spaceBelow < Math.min(220, estimatedH) && spaceAbove > spaceBelow;

    if (openAbove) {
      setPortalPos({
        left: clampedLeft,
        bottom: vh - rect.top + MENU_GAP_PX,
        width: desiredWidth,
        maxHeight: Math.max(120, Math.min(280, spaceAbove)),
        openAbove: true,
      });
    } else {
      setPortalPos({
        left: clampedLeft,
        top: rect.bottom + MENU_GAP_PX,
        width: desiredWidth,
        maxHeight: Math.max(120, Math.min(280, spaceBelow)),
        openAbove: false,
      });
    }
  }, [fullWidth, options.length]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      syncPortalPosition();
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));

      if (prefersReducedMotion()) {
        setVisible(true);
        return;
      }

      let raf2: number | null = null;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2 !== null) window.cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const delay = prefersReducedMotion() ? 0 : 180;
    const timer = window.setTimeout(() => setMounted(false), delay);
    return () => window.clearTimeout(timer);
  }, [open, options, syncPortalPosition, value]);

  useLayoutEffect(() => {
    if (!open) return;
    syncPortalPosition();
    const handleReposition = () => syncPortalPosition();
    window.addEventListener('resize', handleReposition, { passive: true });
    window.addEventListener('scroll', handleReposition, { passive: true, capture: true });
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, syncPortalPosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        listboxRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex(options.length - 1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        const chosen = options[activeIndex];
        if (chosen) {
          onChange(chosen.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, activeIndex, options, onChange]);

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex ${fullWidth ? 'w-full' : 'min-w-[184px]'} ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 px-3 rounded-[4px] inline-flex items-center justify-between gap-2.5 text-sm leading-[1.4] py-1.5 bg-surface-elevated text-ink-primary border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)] hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          {prefixLabel && (
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted shrink-0">
              {prefixLabel}
            </span>
          )}
          <span className="truncate font-medium text-ink-primary">
            {selectedOption?.label}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180 text-tube-bright' : ''
          }`}
          strokeWidth={1.4}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </button>

      {mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={listboxRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            data-lenis-prevent
            style={{
              left: `${portalPos.left}px`,
              top: portalPos.top !== undefined ? `${portalPos.top}px` : undefined,
              bottom: portalPos.bottom !== undefined ? `${portalPos.bottom}px` : undefined,
              width: `${portalPos.width}px`,
              maxHeight: `${portalPos.maxHeight}px`,
            }}
            className={`fixed z-[60] overflow-y-auto overscroll-contain surface-card rounded-[4px] py-1 shadow-[0_18px_40px_rgba(0,0,0,0.58)] mech-surface-transition ${
              portalPos.openAbove ? 'origin-bottom' : 'origin-top'
            } ${
              visible
                ? 'opacity-100 transform-none'
                : portalPos.openAbove
                  ? 'opacity-0 translate-y-1.5 scale-[0.98] pointer-events-none'
                  : 'opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none'
            }`}
          >
            {options.map((option, idx) => {
              const isSelected = option.value === value;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`w-full text-left px-3 py-2 min-h-[44px] sm:min-h-[38px] flex items-center justify-between gap-3 leading-[1.4] transition-colors duration-100 ${
                    isActive ? 'bg-surface-hover text-ink-primary' : 'text-ink-secondary'
                  }`}
                >
                  <span className="min-w-0">
                    <span
                      className={`block text-sm truncate ${
                        isSelected ? 'text-ink-primary font-medium' : 'text-ink-secondary'
                      }`}
                    >
                      {option.label}
                    </span>
                    {option.hint && (
                      <span className="block font-mono text-[11px] text-ink-muted truncate mt-0.5">
                        {option.hint}
                      </span>
                    )}
                  </span>
                  <Check
                    className={`w-3.5 h-3.5 shrink-0 text-tube-bright transition-opacity duration-100 ${
                      isSelected ? 'opacity-100' : 'opacity-0'
                    }`}
                    strokeWidth={1.6}
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
