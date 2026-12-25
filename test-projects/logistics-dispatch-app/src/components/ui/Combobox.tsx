import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
}

interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  menuMinWidth?: number;
  disabled?: boolean;
  size?: 'md' | 'sm';
}

export function Combobox({
  value,
  onChange,
  options,
  placeholder = 'Chọn...',
  ariaLabel,
  className = '',
  menuMinWidth = 180,
  disabled = false,
  size = 'md',
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [flipUp, setFlipUp] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const exitTimerRef = useRef<number | null>(null);

  const selected = options.find((o) => o.value === value);

  const closeMenu = () => {
    setOpen(false);
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => setMounted(false), 180);
  };

  const openMenu = () => {
    if (disabled) return;
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      setFlipUp(window.innerHeight - rect.bottom < 250 && rect.top > 250);
    }
    const idx = options.findIndex((o) => o.value === value);
    setHighlightIdx(idx >= 0 ? idx : 0);
    setMounted(true);
    requestAnimationFrame(() => setOpen(true));
  };

  useEffect(() => {
    if (!mounted) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mounted]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openMenu();
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => Math.min(options.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const opt = options[highlightIdx];
      if (opt) {
        onChange(opt.value);
        closeMenu();
        buttonRef.current?.focus();
      }
    }
  };

  const heightCls = size === 'sm' ? 'h-11 sm:h-8 text-[12px]' : 'h-11 sm:h-9 text-[13px]';

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={[
          'w-full inline-flex items-center justify-between gap-2 px-2.5 rounded-md border border-line bg-surface text-ink leading-[1.45] py-1',
          'hover:border-line-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
          'disabled:bg-subtle disabled:text-ink-3 disabled:cursor-not-allowed',
          heightCls,
        ].join(' ')}
      >
        <span className="truncate font-medium">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-ink-3 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          role="listbox"
          data-open={open}
          data-popover="true"
          style={{ minWidth: menuMinWidth }}
          className={[
            'popover-surface absolute left-0 z-[60] w-full max-w-[320px] rounded-md border border-line bg-surface shadow-popover py-1 max-h-80 overflow-y-auto',
            flipUp ? 'bottom-[calc(100%+4px)] popover-surface-up' : 'top-[calc(100%+4px)]',
          ].join(' ')}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === highlightIdx;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightIdx(idx)}
                onClick={() => {
                  onChange(opt.value);
                  closeMenu();
                  buttonRef.current?.focus();
                }}
                className={[
                  'w-full min-h-[44px] sm:min-h-[34px] px-2.5 py-1.5 text-left flex items-center justify-between gap-2 text-[13px] leading-[1.45]',
                  isActive ? 'bg-subtle text-ink' : 'text-ink-2',
                  isSelected ? 'font-semibold text-ink' : 'font-normal',
                ].join(' ')}
              >
                <span className="truncate">{opt.label}</span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {opt.meta && (
                    <span className="font-mono text-[11px] tabular-nums text-ink-3">{opt.meta}</span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
