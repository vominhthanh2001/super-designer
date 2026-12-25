import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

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
  const [openAbove, setOpenAbove] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      setMounted(true);
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) {
        const spaceBelow = window.innerHeight - rect.bottom;
        setOpenAbove(spaceBelow < 220 && rect.top > 220);
      }
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 180);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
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
      className={`relative inline-flex ${fullWidth ? 'w-full' : ''} ${className}`}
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
        className={`h-11 sm:h-9 px-3 rounded-[4px] inline-flex items-center justify-between gap-2.5 text-sm leading-[1.4] py-1.5 bg-surface-elevated text-ink-primary border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)] hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
          fullWidth ? 'w-full' : 'min-w-[184px]'
        }`}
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

      {mounted && (
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          data-lenis-prevent
          className={`absolute left-0 z-40 min-w-full w-max max-w-[300px] surface-card rounded-[4px] py-1 shadow-[0_18px_40px_rgba(0,0,0,0.55)] mech-surface-transition ${
            openAbove ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top'
          } ${
            visible
              ? 'opacity-100 translate-y-0 scale-100'
              : openAbove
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
        </div>
      )}
    </div>
  );
}
