import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
  dotColor?: string;
}

export interface ComboboxProps<T extends string = string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  prefixIcon?: React.ReactNode;
  disabled?: boolean;
  align?: 'left' | 'right';
  className?: string;
  menuMinWidth?: string;
}

interface MenuCoords {
  top: number;
  left: number;
  minWidth: number;
  maxHeight: number;
  openUpward: boolean;
}

function parseMinWidthPx(token: string): number {
  const match = token.match(/min-w-\[(\d+)px\]/);
  return match ? Number(match[1]) : 180;
}

export function Combobox<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  prefixIcon,
  disabled = false,
  align = 'left',
  className = '',
  menuMinWidth = 'min-w-[180px]',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  const computeCoords = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const pad = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const desiredMinW = Math.min(vw - pad * 2, Math.max(rect.width, parseMinWidthPx(menuMinWidth)));
    const actualW = menuRef.current ? Math.max(desiredMinW, menuRef.current.offsetWidth) : desiredMinW;
    const clampedW = Math.min(actualW, vw - pad * 2);

    const isMobile = vw < 640;
    const rowH = isMobile ? 46 : 36;
    const estimatedHeight = Math.min(options.length * rowH + 10, 280);
    const spaceBelow = vh - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, (openUpward ? spaceAbove : spaceBelow) - 6));

    let left = align === 'right' ? rect.right - clampedW : rect.left;
    left = Math.max(pad, Math.min(left, vw - clampedW - pad));

    const menuHeight = Math.min(estimatedHeight, maxHeight);
    const top = openUpward
      ? Math.max(pad, rect.top - menuHeight - 6)
      : Math.min(vh - pad - 44, rect.bottom + 6);

    setCoords({
      top: Math.round(top),
      left: Math.round(left),
      minWidth: Math.round(clampedW),
      maxHeight: Math.round(maxHeight),
      openUpward,
    });
  }, [align, menuMinWidth, options.length]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      computeCoords();
      const raf1 = window.requestAnimationFrame(() => {
        computeCoords();
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(raf1);
    }
    setVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setMounted(false), reduced ? 0 : 160);
    return () => window.clearTimeout(timer);
  }, [open, options, value, computeCoords]);

  useLayoutEffect(() => {
    if (!open) return;
    computeCoords();
    window.addEventListener('resize', computeCoords);
    window.addEventListener('scroll', computeCoords, true);
    return () => {
      window.removeEventListener('resize', computeCoords);
      window.removeEventListener('scroll', computeCoords, true);
    };
  }, [open, computeCoords]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    // Capture phase + stopPropagation guarantees Escape closes ONLY this listbox, never parent modals/drawers
    const onKeyDown = (e: KeyboardEvent) => {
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
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) {
          onChange(opt.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, activeIndex, options, onChange]);

  return (
    <div ref={rootRef} className={`relative inline-flex items-center ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={[
          'inline-flex min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 w-full items-center justify-between gap-1.5 sm:gap-2 rounded-[6px] px-2 sm:px-2.5 py-1.5',
          'bg-elevated border border-line specular-top text-[13px] sm:text-sm leading-[1.4] text-ink-primary',
          'hover:bg-hover hover:border-line-strong transition-colors duration-150',
          'disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0 truncate">
          {prefixIcon && <span className="text-ink-muted shrink-0">{prefixIcon}</span>}
          {selected?.dotColor && (
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          )}
          <span className="truncate font-medium">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-muted shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.4}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            data-popover="combobox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              minWidth: coords.minWidth,
              maxWidth: 'calc(100vw - 16px)',
              maxHeight: coords.maxHeight,
            }}
            className={[
              'z-[70] overflow-y-auto ledger-scroll rounded-[8px] bg-elevated border border-line-strong shadow-popover p-1',
              coords.openUpward ? 'origin-bottom' : 'origin-top',
              'popover-transition',
              visible
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-[0.98] -translate-y-1 pointer-events-none',
            ].join(' ')}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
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
                  className={[
                    'flex w-full min-h-[44px] min-w-[44px] sm:min-h-[34px] items-center justify-between gap-3 rounded-[5px] px-2.5 py-1.5 text-left',
                    'text-sm leading-[1.4] transition-colors duration-100',
                    isActive ? 'bg-hover text-ink-primary' : 'text-ink-secondary',
                    isSelected ? 'text-ink-primary font-medium' : '',
                  ].join(' ')}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {opt.dotColor && (
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: opt.dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-2 shrink-0">
                    {opt.hint && <span className="font-mono text-[11px] text-ink-muted">{opt.hint}</span>}
                    {isSelected && <Check className="h-3.5 w-3.5 text-brass" strokeWidth={1.6} aria-hidden="true" />}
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
