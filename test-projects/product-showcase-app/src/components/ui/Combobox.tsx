import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from './cn';

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
}

export interface ComboboxProps {
  id?: string;
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  hasError?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function Combobox({
  id,
  options,
  value,
  onChange,
  placeholder = 'Chọn mục…',
  searchable = false,
  hasError = false,
  disabled = false,
  ariaLabel,
  className,
}: ComboboxProps) {
  const autoId = useId();
  const listboxId = `${id ?? autoId}-listbox`;
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [filter, setFilter] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const selected = options.find((opt) => opt.value === value);
  const filtered = searchable && filter.trim()
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(filter.trim().toLowerCase()) ||
          opt.meta?.toLowerCase().includes(filter.trim().toLowerCase()),
      )
    : options;

  const openMenu = () => {
    if (disabled) return;
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    const triggerEl = triggerRef.current;
    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      let boundBottom = window.innerHeight;
      let boundTop = 0;
      let parent = triggerEl.parentElement;
      while (parent) {
        const oy = getComputedStyle(parent).overflowY;
        if (oy === 'auto' || oy === 'scroll') {
          const pr = parent.getBoundingClientRect();
          boundBottom = Math.min(boundBottom, pr.bottom);
          boundTop = Math.max(boundTop, pr.top);
          break;
        }
        parent = parent.parentElement;
      }
      const spaceBelow = boundBottom - rect.bottom;
      const spaceAbove = rect.top - boundTop;
      setOpenUp(spaceBelow < 220 && spaceAbove > spaceBelow);
    }
    const idx = Math.max(0, options.findIndex((o) => o.value === value));
    setActiveIndex(idx);
    setFilter('');
    setMounted(true);
    setOpen(true);
  };

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => setMounted(false), 145);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open, searchable]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const selectOption = (opt: ComboboxOption) => {
    onChange(opt.value);
    closeMenu(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) selectOption(target);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative', className)} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-invalid={hasError || undefined}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        className={cn(
          'w-full h-11 sm:h-9 rounded-input border bg-surface px-3.5 py-1.5 leading-[1.4] text-left flex items-center justify-between gap-2',
          'text-base sm:text-sm text-ink transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:border-signal',
          'disabled:opacity-55 disabled:bg-[#ECEAE4] disabled:cursor-not-allowed',
          hasError ? 'border-[#991B1B]' : open ? 'border-ink' : 'border-line-strong hover:border-ink/40',
        )}
      >
        <span className={cn('truncate', !selected && 'text-[#6B685F]')}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-ink-secondary shrink-0 transition-transform duration-150 ease-out',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          id={listboxId}
          role="listbox"
          style={{ transformOrigin: openUp ? 'bottom center' : 'top center' }}
          className={cn(
            open ? 'combobox-enter' : 'combobox-exit pointer-events-none',
            openUp ? 'bottom-[calc(100%+4px)]' : 'top-[calc(100%+4px)]',
            'absolute left-0 right-0 z-50 rounded-[8px] border border-line-strong bg-surface text-ink shadow-popover overflow-hidden',
          )}
        >
          {searchable && (
            <div className="border-b border-line p-2 bg-[#FAF9F6]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-secondary"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="text"
                  value={filter}
                  onChange={(e) => {
                    setFilter(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Lọc lựa chọn…"
                  className="w-full h-11 sm:h-8 rounded-[5px] border border-line-strong bg-surface pl-8 pr-2.5 text-base sm:text-xs text-ink placeholder:text-[#6B685F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                />
              </div>
            </div>
          )}

          <ul className="max-h-[248px] overflow-y-auto overscroll-contain py-1 bg-surface">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-ink-secondary text-center">Không có mục phù hợp</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectOption(opt)}
                      className={cn(
                        'w-full min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-left flex items-center justify-between gap-3 transition-colors duration-100',
                        'text-sm leading-snug',
                        isSelected
                          ? 'bg-signal-tint text-signal-text font-medium'
                          : isActive
                            ? 'bg-[#ECEAE4] text-ink'
                            : 'bg-surface text-ink hover:bg-[#ECEAE4]',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block">{opt.label}</span>
                        {opt.meta && (
                          <span className="block font-mono text-[11px] text-ink-secondary tabular-nums mt-0.5">
                            {opt.meta}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-signal-text" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
