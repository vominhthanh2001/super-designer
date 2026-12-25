import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
}

export interface ComboboxProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: ComboboxOption<T>[];
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
  className?: string;
}

const EXIT_MS = 160;

export function Combobox<T extends string = string>({
  id,
  value,
  onChange,
  options,
  placeholder = 'Chọn mục…',
  searchPlaceholder = 'Lọc nhanh…',
  searchable = false,
  disabled = false,
  invalid = false,
  ariaLabel,
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuState, setMenuState] = useState<'closed' | 'open'>('closed');
  const [dropUp, setDropUp] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const exitTimerRef = useRef<number | null>(null);
  const listId = useRef(`cb-list-${Math.random().toString(36).slice(2, 8)}`).current;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.meta && opt.meta.toLowerCase().includes(q))
    );
  }, [options, query]);

  const selected = options.find((o) => o.value === value);

  // Manage mounted enter + exit transition so dropdown never vanishes abruptly
  useEffect(() => {
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (open) {
      // Auto-flip upward when near bottom edge of modal/viewport so menu is never clipped
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) {
        const scrollParent = triggerRef.current?.closest('.overscroll-contain-sheet');
        const containerBottom = scrollParent
          ? scrollParent.getBoundingClientRect().bottom
          : window.innerHeight;
        const containerTop = scrollParent
          ? scrollParent.getBoundingClientRect().top
          : 0;
        const spaceBelow = containerBottom - rect.bottom;
        const spaceAbove = rect.top - containerTop;
        setDropUp(spaceBelow < 220 && spaceAbove > spaceBelow);
      }
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        setMenuState('open');
        if (searchable) searchRef.current?.focus();
      });
      const selIdx = filtered.findIndex((o) => o.value === value);
      setActiveIndex(selIdx >= 0 ? selIdx : 0);
      return () => cancelAnimationFrame(raf);
    } else if (mounted) {
      setMenuState('closed');
      exitTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        setQuery('');
      }, EXIT_MS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const commit = (val: T) => {
    onChange(val);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      commit(filtered[activeIndex].value);
    }
  };

  return (
    <div ref={rootRef} className={`relative w-full ${className}`} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full h-11 sm:h-9 items-center justify-between gap-2 rounded-input border bg-studio-base px-3 py-1 text-left text-base sm:text-sm leading-[1.4] text-ink-primary transition-colors duration-150 ease-micro disabled:cursor-not-allowed disabled:opacity-50 ${
          invalid
            ? 'border-[#EF4444]'
            : open
              ? 'border-accent'
              : 'border-studio-border hover:border-studio-border-strong'
        }`}
      >
        <span className={`min-w-0 truncate ${selected ? 'text-ink-primary' : 'text-ink-muted'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ease-micro ${
            open ? 'rotate-180 text-accent' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          data-state={menuState}
          className={`combobox-menu absolute left-0 right-0 z-50 overflow-hidden rounded-input border border-studio-border-strong bg-[#181D22] shadow-popover ${
            dropUp ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'
          }`}
        >
          {searchable && (
            <div className="flex items-center gap-2 border-b border-studio-border bg-studio-base px-2.5 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-base sm:text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
            </div>
          )}

          <ul
            id={listId}
            role="listbox"
            className="overscroll-contain-sheet max-h-60 overflow-y-auto p-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-ink-muted">
                Không có mục phù hợp
              </li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => commit(opt.value)}
                      className={`flex w-full min-h-[44px] sm:min-h-[36px] items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-sm transition-colors duration-100 ease-micro ${
                        isSelected
                          ? 'bg-accent/15 text-ink-primary'
                          : isActive
                            ? 'bg-studio-hover text-ink-primary'
                            : 'text-ink-secondary hover:bg-studio-hover hover:text-ink-primary'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium leading-[1.35]">
                          {opt.label}
                        </span>
                        {opt.meta && (
                          <span className="block font-mono text-[11px] text-ink-muted leading-[1.3]">
                            {opt.meta}
                          </span>
                        )}
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      )}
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
