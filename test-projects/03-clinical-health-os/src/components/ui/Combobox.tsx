import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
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
  const [openUpward, setOpenUpward] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) {
        const spaceBelow = window.innerHeight - rect.bottom;
        setOpenUpward(spaceBelow < 220 && rect.top > 220);
      }
      const idx = Math.max(
        0,
        options.findIndex((opt) => opt.value === value)
      );
      setActiveIndex(idx);
      setMounted(true);
      const raf = window.requestAnimationFrame(() => {
        setVisible(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 160);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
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
        if (document.activeElement === triggerRef.current) {
          e.preventDefault();
          const picked = options[activeIndex];
          if (picked) {
            onChange(picked.value);
            setOpen(false);
            triggerRef.current?.focus();
          }
        }
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, options, activeIndex, onChange]);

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
        className="inline-flex h-11 sm:h-9 w-full items-center justify-between gap-2 rounded-[6px] border border-line bg-surface px-2.5 text-base sm:text-sm font-medium leading-[1.4] text-ink-primary transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/30"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          {leadingIcon && (
            <span className="shrink-0 text-ink-muted" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`combobox-menu-panel absolute z-40 min-w-full w-max max-w-[280px] rounded-[8px] border border-line-strong bg-surface p-1 shadow-popover ${
            menuAlign === 'right' ? 'right-0' : 'left-0'
          } ${openUpward ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'} ${
            visible
              ? 'opacity-100 translate-y-0 scale-100'
              : openUpward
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
                <span className="min-w-0 truncate">
                  {opt.label}
                  {opt.meta && (
                    <span className="ml-1.5 text-xs text-ink-muted font-normal">{opt.meta}</span>
                  )}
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
        </div>
      )}
    </div>
  );
}
