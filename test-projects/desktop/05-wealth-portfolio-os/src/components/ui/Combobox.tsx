import React, { useEffect, useId, useRef, useState } from 'react';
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
  const [openUpward, setOpenUpward] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      setMounted(true);
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const estimatedHeight = Math.min(options.length * 42 + 12, 280);
        setOpenUpward(window.innerHeight - rect.bottom < estimatedHeight && rect.top > estimatedHeight);
      }
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), 160);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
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
          'inline-flex h-11 sm:h-9 w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5',
          'bg-elevated border border-line specular-top text-base sm:text-sm leading-[1.4] text-ink-primary',
          'hover:bg-hover hover:border-line-strong transition-colors duration-150',
          'disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 min-w-0 truncate">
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

      {mounted && (
        <div
          id={listboxId}
          role="listbox"
          data-popover="combobox"
          aria-label={ariaLabel}
          className={[
            'absolute z-40 rounded-[8px] bg-elevated border border-line-strong shadow-popover p-1',
            menuMinWidth,
            align === 'right' ? 'right-0' : 'left-0',
            openUpward ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top',
            'popover-transition',
            open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-[0.98] -translate-y-1 pointer-events-none',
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
                }}
                className={[
                  'flex w-full min-h-[44px] sm:min-h-[34px] items-center justify-between gap-3 rounded-[5px] px-2.5 py-1.5 text-left',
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
        </div>
      )}
    </div>
  );
}
