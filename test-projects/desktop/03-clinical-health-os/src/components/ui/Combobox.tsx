import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  mobileLabel?: string;
  meta?: string;
  dotClass?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  leadingIcon?: React.ReactNode;
  className?: string;
  menuAlign?: 'left' | 'right';
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
  maxWidth: number;
  maxHeight: number;
  openUpward: boolean;
}

const VIEWPORT_MARGIN = 8;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  leadingIcon,
  className = '',
  menuAlign = 'left',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [coords, setCoords] = useState<MenuCoords>({
    top: 0,
    left: VIEWPORT_MARGIN,
    minWidth: 160,
    maxWidth: 280,
    maxHeight: 280,
    openUpward: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availableW = Math.max(140, vw - VIEWPORT_MARGIN * 2);
    const maxW = Math.min(280, availableW);
    const minW = Math.min(rect.width, maxW);
    const measuredW = menuRef.current?.offsetWidth ?? 0;
    const effectiveW = Math.min(maxW, Math.max(minW, measuredW));

    const desiredLeft = menuAlign === 'right' ? rect.right - effectiveW : rect.left;
    const clampedLeft = Math.max(
      VIEWPORT_MARGIN,
      Math.min(desiredLeft, vw - effectiveW - VIEWPORT_MARGIN)
    );

    const spaceBelow = vh - rect.bottom - VIEWPORT_MARGIN - 6;
    const spaceAbove = rect.top - VIEWPORT_MARGIN - 6;
    const estimatedH = Math.min(280, options.length * 44 + 12);
    const openUpward = spaceBelow < Math.min(estimatedH, 210) && spaceAbove > spaceBelow;

    if (openUpward) {
      setCoords({
        bottom: vh - rect.top + 6,
        left: clampedLeft,
        minWidth: minW,
        maxWidth: maxW,
        maxHeight: Math.max(120, Math.min(300, spaceAbove)),
        openUpward: true,
      });
    } else {
      setCoords({
        top: rect.bottom + 6,
        left: clampedLeft,
        minWidth: minW,
        maxWidth: maxW,
        maxHeight: Math.max(120, Math.min(300, spaceBelow)),
        openUpward: false,
      });
    }
  }, [menuAlign, options.length]);

  useEffect(() => {
    if (open) {
      const idx = Math.max(
        0,
        options.findIndex((opt) => opt.value === value)
      );
      setActiveIndex(idx);
      setMounted(true);
      computePosition();
      if (prefersReducedMotion()) {
        setVisible(true);
        return;
      }
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        computePosition();
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const exitDelay = prefersReducedMotion() ? 0 : 150;
    const timer = window.setTimeout(() => setMounted(false), exitDelay);
    return () => window.clearTimeout(timer);
  }, [open, options, value, computePosition]);

  useLayoutEffect(() => {
    if (!mounted || !open) return;
    computePosition();
    const onReposition = () => computePosition();
    window.addEventListener('resize', onReposition, { passive: true });
    window.addEventListener('scroll', onReposition, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [mounted, open, computePosition]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (
          document.activeElement === triggerRef.current ||
          menuRef.current?.contains(document.activeElement)
        ) {
          e.preventDefault();
          e.stopPropagation();
          const picked = options[activeIndex];
          if (picked) {
            onChange(picked.value);
            setOpen(false);
            triggerRef.current?.focus();
          }
        }
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [open, options, activeIndex, onChange]);

  const portalMenu =
    mounted && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              minWidth: coords.minWidth,
              maxWidth: coords.maxWidth,
              maxHeight: coords.maxHeight,
            }}
            className={`combobox-menu-panel z-[70] overflow-y-auto overscroll-contain rounded-[8px] border border-line-strong bg-surface p-1 shadow-popover ${
              coords.openUpward ? 'origin-bottom' : 'origin-top'
            } ${
              visible
                ? 'opacity-100 translate-y-0 scale-100'
                : coords.openUpward
                  ? 'opacity-0 translate-y-1 scale-[0.98] pointer-events-none'
                  : 'opacity-0 -translate-y-1 scale-[0.98] pointer-events-none'
            }`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between gap-3 rounded-[5px] px-2.5 py-1.5 text-left text-sm leading-[1.4] transition-colors duration-100 ${
                    isSelected
                      ? 'bg-clinical-soft text-clinical-ink font-medium'
                      : isFocused
                        ? 'bg-subtle text-ink-primary'
                        : 'text-ink-primary'
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    {opt.dotClass && (
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">
                      {opt.label}
                      {opt.meta && (
                        <span className="ml-1.5 text-xs text-ink-muted font-normal">
                          {opt.meta}
                        </span>
                      )}
                    </span>
                  </span>
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 text-clinical ${
                      isSelected ? 'opacity-100' : 'opacity-0'
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 sm:h-9 min-w-[44px] w-full items-center justify-between gap-2 rounded-[6px] border border-line bg-surface px-2.5 text-xs sm:text-sm font-medium leading-[1.4] text-ink-primary transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/30"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          {leadingIcon && (
            <span className="shrink-0 text-ink-muted" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          {selectedOption?.dotClass && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotClass}`}
              aria-hidden="true"
            />
          )}
          {selectedOption?.mobileLabel ? (
            <>
              <span className="truncate sm:hidden">{selectedOption.mobileLabel}</span>
              <span className="truncate hidden sm:inline">{selectedOption.label}</span>
            </>
          ) : (
            <span className="truncate">{selectedOption?.label}</span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>
      {portalMenu}
    </div>
  );
}
