import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
  disabled?: boolean;
}

interface ComboboxProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: ComboboxOption<T>[];
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  menuAlign?: 'left' | 'right';
}

export function Combobox<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = 'Select an option',
  className = '',
  menuAlign = 'left',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [side, setSide] = useState<'bottom' | 'top'>('bottom');
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  const openMenu = () => {
    if (rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setSide(spaceBelow < 220 && rect.top > 220 ? 'top' : 'bottom');
    }
    const idx = Math.max(0, options.findIndex((o) => o.value === value && !o.disabled));
    setActiveIndex(idx);
    setMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setOpen(true));
    });
  };

  const closeMenu = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!open && mounted) {
      const timer = window.setTimeout(() => setMounted(false), 185);
      return () => window.clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [mounted]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!mounted && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (!mounted) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => {
        for (let step = 1; step <= options.length; step++) {
          const next = (prev + step) % options.length;
          if (!options[next].disabled) return next;
        }
        return prev;
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => {
        for (let step = 1; step <= options.length; step++) {
          const next = (prev - step + options.length) % options.length;
          if (!options[next].disabled) return next;
        }
        return prev;
      });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const opt = options[activeIndex];
      if (opt && !opt.disabled) {
        onChange(opt.value);
        closeMenu();
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={[
          'h-11 sm:h-9 w-full inline-flex items-center justify-between gap-2.5 px-3 py-1.5',
          'rounded-[6px] border border-hairline-strong bg-paper-elevated text-ink-primary',
          'text-base sm:text-sm font-medium leading-[1.42] whitespace-nowrap',
          'hover:border-[#1A1816]/35 focus-editorial transition-colors duration-150',
        ].join(' ')}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.35}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          id={listboxId}
          role="listbox"
          data-state={open ? 'open' : 'closed'}
          data-side={side}
          data-lenis-prevent
          className={[
            'combobox-menu absolute z-40 min-w-[230px] w-full rounded-[8px] border border-hairline-strong',
            'bg-[#FCFBF8] p-1.5 shadow-[0_14px_32px_rgba(26,24,22,0.12)]',
            side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
            menuAlign === 'right' ? 'right-0' : 'left-0',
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
                disabled={opt.disabled}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  if (opt.disabled) return;
                  onChange(opt.value);
                  closeMenu();
                  buttonRef.current?.focus();
                }}
                className={[
                  'w-full min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-[5px]',
                  'flex items-center justify-between gap-3 text-left text-sm leading-[1.42]',
                  'transition-colors duration-100',
                  opt.disabled
                    ? 'opacity-45 cursor-not-allowed text-ink-muted'
                    : isActive
                    ? 'bg-[#EFECE4] text-ink-primary'
                    : 'text-ink-primary hover:bg-[#EFECE4]',
                ].join(' ')}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{opt.label}</span>
                  {opt.meta && (
                    <span className="block truncate text-xs text-ink-muted leading-[1.4]">
                      {opt.meta}
                    </span>
                  )}
                </span>
                <span className="w-4 h-4 shrink-0 inline-flex items-center justify-center text-lacquer">
                  {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
