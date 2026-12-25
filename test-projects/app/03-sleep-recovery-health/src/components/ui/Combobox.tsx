import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  dotColor?: string;
  hint?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  align?: 'left' | 'right';
  className?: string;
}

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'left',
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const estimatedHeight = options.length * 46 + 16;
        setOpenUp(window.innerHeight - rect.bottom < estimatedHeight && rect.top > estimatedHeight);
      }
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 170);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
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
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) {
          onChange(opt.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, options, activeIndex, onChange]);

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
        onClick={() => setOpen((prev) => !prev)}
        className={[
          'flex w-full h-11 items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5',
          'bg-elevated border border-line-strong specular-top text-left',
          'text-[12.5px] font-medium leading-[1.4] text-ink',
          'hover:bg-hover active:scale-[0.99] transition-[transform,background-color,border-color] duration-150',
          'touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
        ].join(' ')}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {selected?.dotColor && (
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          )}
          <span className="whitespace-nowrap truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform duration-150 ${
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
          className={[
            'absolute z-40 min-w-[186px] w-full rounded-xl p-1',
            'bg-surface border border-line-strong shadow-popover specular-top',
            align === 'right' ? 'right-0' : 'left-0',
            openUp ? 'bottom-full mb-1.5 optical-menu-panel-up' : 'top-full mt-1.5 optical-menu-panel',
            visible
              ? 'opacity-100 scale-100 translate-y-0'
              : openUp
                ? 'opacity-0 scale-[0.97] translate-y-1 pointer-events-none'
                : 'opacity-0 scale-[0.97] -translate-y-1 pointer-events-none',
          ].join(' ')}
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
                }}
                className={[
                  'flex w-full min-h-[44px] items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left',
                  'text-[13px] leading-[1.4] transition-colors duration-100 touch-manipulation',
                  isSelected
                    ? 'bg-elevated text-ink font-medium'
                    : isFocused
                      ? 'bg-hover text-ink'
                      : 'text-ink-2 hover:bg-hover hover:text-ink',
                ].join(' ')}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {opt.dotColor && (
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.7} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
