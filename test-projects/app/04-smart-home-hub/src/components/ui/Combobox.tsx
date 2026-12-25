import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  trailing?: string;
  dotColor?: string;
}

interface ComboboxProps<T extends string> {
  options: ComboboxOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  prefixIcon?: React.ReactNode;
  align?: 'left' | 'right';
  fullWidth?: boolean;
  menuMinWidthClass?: string;
  className?: string;
}

export function Combobox<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  prefixIcon,
  align = 'left',
  fullWidth = false,
  menuMinWidthClass = 'min-w-[196px]',
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [flipUp, setFlipUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        setFlipUp(spaceBelow < 220 && rect.top > spaceBelow);
      }
      setMounted(true);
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
      const timer = window.setTimeout(() => setMounted(false), 170);
      return () => window.clearTimeout(timer);
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement === triggerRef.current || rootRef.current?.contains(document.activeElement)) {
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
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, activeIndex, options, onChange]);

  return (
    <div
      ref={rootRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-left text-[13px] font-medium leading-[1.4] text-ink transition-colors duration-150 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] ${
          fullWidth ? 'w-full' : ''
        }`}
      >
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
      </button>

      {mounted && (
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={`combobox-menu absolute z-40 rounded-2xl border border-line-strong bg-elevated p-1.5 shadow-popover ${
            fullWidth ? 'left-0 right-0 w-full' : `${menuMinWidthClass} ${align === 'right' ? 'right-0' : 'left-0'}`
          } ${flipUp ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'} ${
            visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
          }`}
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
                className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] leading-[1.4] transition-colors duration-100 ${
                  isSelected
                    ? 'bg-accent-soft text-accent-ink font-semibold'
                    : isActive
                      ? 'bg-surface text-ink font-medium'
                      : 'bg-transparent text-ink font-medium hover:bg-surface/80'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {opt.dotColor && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {opt.trailing && (
                    <span className="font-mono text-[12px] font-medium tabular-nums text-ink-2">
                      {opt.trailing}
                    </span>
                  )}
                  <Check
                    strokeWidth={1.75}
                    className={`h-4 w-4 text-accent ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
