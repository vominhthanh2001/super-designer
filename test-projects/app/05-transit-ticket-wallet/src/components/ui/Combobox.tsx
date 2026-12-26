import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
  dotColor?: string;
}

interface ComboboxProps<T extends string = string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  prefixIcon?: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  menuMinWidth?: number;
}

interface MenuCoords {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
  flipUp: boolean;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Combobox<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  prefixIcon,
  align = 'left',
  className = '',
  menuMinWidth = 216,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<MenuCoords>({
    left: 12,
    top: 0,
    width: menuMinWidth,
    maxHeight: 240,
    flipUp: false,
  });
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, menuMinWidth), vw - pad * 2);
    let left = align === 'right' ? rect.right - width : rect.left;
    left = Math.max(pad, Math.min(vw - width - pad, left));

    const spaceBelow = vh - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const flipUp = spaceBelow < 210 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(132, Math.min(268, (flipUp ? spaceAbove : spaceBelow) - 8));

    setCoords(
      flipUp
        ? { left, bottom: vh - rect.top + 6, width, maxHeight, flipUp: true }
        : { left, top: rect.bottom + 6, width, maxHeight, flipUp: false }
    );
  }, [align, menuMinWidth]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (open) {
      computePosition();
      const idx = Math.max(
        0,
        options.findIndex((o) => o.value === value)
      );
      setActiveIndex(idx);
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
        return;
      }
      const timer = window.setTimeout(() => setMounted(false), 170);
      return () => window.clearTimeout(timer);
    }
  }, [open, options, value, computePosition]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !rootRef.current?.contains(target) &&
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
      }
    };
    const handleReposition = () => computePosition();

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKey, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKey, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, computePosition]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) =>
        e.key === 'ArrowDown'
          ? (prev + 1) % options.length
          : (prev - 1 + options.length) % options.length
      );
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open) {
        e.preventDefault();
        const pick = options[activeIndex];
        if (pick) onChange(pick.value);
        setOpen(false);
      }
    }
  };

  const panelNode = mounted && typeof document !== 'undefined'
    ? createPortal(
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          style={{
            position: 'fixed',
            left: `${coords.left}px`,
            top: coords.top !== undefined ? `${coords.top}px` : undefined,
            bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
            width: `${coords.width}px`,
            maxHeight: `${coords.maxHeight}px`,
          }}
          className={[
            'combobox-panel z-[90] rounded-[12px] bg-card border border-line-strong shadow-popover p-1.5 overflow-y-auto overscroll-contain',
            coords.flipUp ? 'origin-bottom' : 'origin-top',
            visible
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : coords.flipUp
              ? 'opacity-0 translate-y-1.5 scale-[0.98] pointer-events-none'
              : 'opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none',
          ].join(' ')}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === activeIndex;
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
                  'w-full min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-[8px] text-left',
                  'flex items-center justify-between gap-2.5 text-[13.5px] leading-[1.4]',
                  'transition-colors duration-100',
                  isSelected
                    ? 'bg-graphite text-graphite-ink font-medium'
                    : isHighlighted
                    ? 'bg-subtle text-ink'
                    : 'text-ink hover:bg-subtle',
                ].join(' ')}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {opt.dotColor && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate">{opt.label}</span>
                    {opt.meta && (
                      <span
                        className={`block text-[11.5px] leading-[1.4] truncate ${
                          isSelected ? 'text-graphite-muted' : 'text-ink-muted'
                        }`}
                      >
                        {opt.meta}
                      </span>
                    )}
                  </span>
                </span>
                {isSelected && (
                  <Check className="w-4 h-4 shrink-0 text-accent-bright" strokeWidth={1.7} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>,
        document.body
      )
    : null;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleTriggerKeyDown}
        className={[
          'w-full h-11 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-[10px]',
          'bg-card border text-ink text-[13.5px] font-medium leading-[1.4]',
          'inline-flex items-center justify-between gap-2',
          'transition-[border-color,background-color] duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-canvas',
          open ? 'border-ink bg-card' : 'border-line-strong hover:bg-subtle',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          {prefixIcon && <span className="shrink-0 text-ink-secondary">{prefixIcon}</span>}
          {selected?.dotColor && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          )}
          <span className="truncate whitespace-nowrap">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-ink-secondary transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {panelNode}
    </div>
  );
}
