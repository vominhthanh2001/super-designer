import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  subtitle?: string;
  trailing?: string;
  dotColor?: string;
}

interface ComboboxProps<T extends string> {
  options: ComboboxOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  eyebrow?: string;
  prefixIcon?: React.ReactNode;
  triggerVariant?: 'default' | 'brand-header';
  align?: 'left' | 'right';
  fullWidth?: boolean;
  minMenuWidth?: number;
  largeText?: boolean;
  className?: string;
}

interface PortalPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  flipUp: boolean;
}

const VIEWPORT_MARGIN = 12;
const MENU_GAP = 6;

export function Combobox<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  eyebrow,
  prefixIcon,
  triggerVariant = 'default',
  align = 'left',
  fullWidth = false,
  minMenuWidth = 248,
  largeText = false,
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [portalPos, setPortalPos] = useState<PortalPosition>({
    top: 0,
    left: VIEWPORT_MARGIN,
    width: minMenuWidth,
    maxHeight: 280,
    flipUp: false,
  });
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxViewportWidth = Math.max(180, vw - VIEWPORT_MARGIN * 2);
    const desiredWidth = fullWidth
      ? rect.width
      : Math.max(rect.width, minMenuWidth);
    const width = Math.min(desiredWidth, maxViewportWidth);

    const rawLeft = align === 'right' ? rect.right - width : rect.left;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rawLeft, vw - width - VIEWPORT_MARGIN)
    );

    const estimatedHeight = Math.min(300, options.length * 64 + 16);
    const spaceBelow = vh - rect.bottom - VIEWPORT_MARGIN - MENU_GAP;
    const spaceAbove = rect.top - VIEWPORT_MARGIN - MENU_GAP;
    const flipUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      140,
      Math.min(320, flipUp ? spaceAbove : spaceBelow)
    );
    const top = flipUp
      ? Math.max(VIEWPORT_MARGIN, rect.top - MENU_GAP)
      : Math.min(vh - VIEWPORT_MARGIN - 80, rect.bottom + MENU_GAP);

    setPortalPos({ top, left, width, maxHeight, flipUp });
  }, [align, fullWidth, minMenuWidth, options.length]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      computePosition();
      setMounted(true);
      if (prefersReduced) {
        setVisible(true);
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else {
      setVisible(false);
      if (prefersReduced) {
        setMounted(false);
        return;
      }
      const timer = window.setTimeout(() => setMounted(false), 170);
      return () => window.clearTimeout(timer);
    }
  }, [open, options, value, computePosition]);

  useEffect(() => {
    if (!open) return;

    const handleReposition = () => computePosition();
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    // Capture-phase Escape guard so nested Combobox menus never dismiss parent sheets/modals
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setActiveIndex(Math.max(0, options.length - 1));
      } else if (e.key === 'Tab') {
        setOpen(false);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const active = document.activeElement;
        if (
          active === triggerRef.current ||
          rootRef.current?.contains(active) ||
          menuRef.current?.contains(active)
        ) {
          e.preventDefault();
          const chosen = options[activeIndex];
          if (chosen) {
            onChange(chosen.value);
            setOpen(false);
            triggerRef.current?.focus();
          }
        }
      }
    };

    window.addEventListener('resize', handleReposition, { passive: true });
    window.addEventListener('scroll', handleReposition, {
      passive: true,
      capture: true,
    });
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, activeIndex, options, onChange, computePosition]);

  const activeOptionId =
    open && options[activeIndex] ? `${listId}-opt-${activeIndex}` : undefined;

  const isBrandHeader = triggerVariant === 'brand-header';

  return (
    <div
      ref={rootRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block'} min-w-0 ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (open && e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          } else if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={
          isBrandHeader
            ? 'inline-flex min-h-[48px] max-w-full min-w-0 items-center gap-2.5 rounded-xl pr-2 text-left transition-colors duration-150 hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]'
            : `flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-left text-[13px] font-medium leading-[1.4] text-ink transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] ${
                fullWidth ? 'w-full' : ''
              }`
        }
      >
        {isBrandHeader ? (
          <>
            {prefixIcon && <span className="shrink-0">{prefixIcon}</span>}
            <div className="min-w-0">
              {eyebrow && (
                <p className="text-[11px] font-medium leading-[1.3] tracking-[0.01em] text-ink-3">
                  {eyebrow}
                </p>
              )}
              <div className="flex items-center gap-1">
                <span className="truncate text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                  {selectedOption?.label}
                </span>
                <ChevronDown
                  strokeWidth={1.65}
                  className={`h-4 w-4 shrink-0 text-ink-2 transition-transform duration-150 ${
                    open ? 'rotate-180 text-accent' : 'rotate-0'
                  }`}
                  aria-hidden="true"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <span className="flex min-w-0 items-center gap-2">
              {prefixIcon && <span className="shrink-0 text-ink-2">{prefixIcon}</span>}
              {selectedOption?.dotColor && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedOption.dotColor }}
                  aria-hidden="true"
                />
              )}
              <span className="truncate whitespace-nowrap text-ink">
                {selectedOption?.label}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {selectedOption?.trailing && (
                <span className="font-mono text-[12px] font-semibold tabular-nums text-accent">
                  {selectedOption.trailing}
                </span>
              )}
              <ChevronDown
                strokeWidth={1.5}
                className={`h-4 w-4 shrink-0 text-ink-2 transition-transform duration-150 ${
                  open ? 'rotate-180' : 'rotate-0'
                }`}
                aria-hidden="true"
              />
            </span>
          </>
        )}
      </button>

      {mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            data-text-scale={largeText ? 'large' : 'default'}
            style={{
              position: 'fixed',
              top: portalPos.top,
              left: portalPos.left,
              width: portalPos.width,
              maxHeight: portalPos.maxHeight,
              transform: portalPos.flipUp
                ? visible
                  ? 'translate3d(0, -100%, 0) scale(1)'
                  : 'translate3d(0, calc(-100% + 4px), 0) scale(0.97)'
                : visible
                  ? 'translate3d(0, 0, 0) scale(1)'
                  : 'translate3d(0, -4px, 0) scale(0.97)',
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                triggerRef.current?.focus();
              }
            }}
            className={`combobox-menu combobox-portal z-[70] overflow-y-auto overscroll-contain rounded-2xl border border-line-strong bg-elevated p-1.5 shadow-popover ${
              portalPos.flipUp ? 'origin-bottom' : 'origin-top'
            } ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  id={`${listId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left leading-[1.35] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isSelected
                      ? 'bg-accent-soft text-accent-ink'
                      : isActive
                        ? 'bg-surface text-ink'
                        : 'bg-transparent text-ink hover:bg-surface/80'
                  }`}
                >
                  <span className="flex min-w-0 items-start gap-2.5">
                    {opt.dotColor && (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: opt.dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="min-w-0">
                      <span
                        className={`t-card-title block truncate text-[14px] ${
                          isSelected ? 'font-semibold text-accent-ink' : 'font-semibold text-ink'
                        }`}
                      >
                        {opt.label}
                      </span>
                      {opt.subtitle && (
                        <span className="t-meta mt-0.5 block truncate text-[12px] font-normal text-ink-2">
                          {opt.subtitle}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {opt.trailing && (
                      <span className="whitespace-nowrap font-mono text-[12px] font-semibold tabular-nums text-ink-2">
                        {opt.trailing}
                      </span>
                    )}
                    <Check
                      strokeWidth={1.85}
                      className={`h-4 w-4 shrink-0 text-accent ${
                        isSelected ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
