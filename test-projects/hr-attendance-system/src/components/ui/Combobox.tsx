import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface ComboboxProps<T extends string = string> {
  value: T;
  options: readonly ComboboxOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
  placeholder?: string;
  searchable?: boolean;
  compact?: boolean;
  menuPlacement?: 'bottom' | 'top';
  className?: string;
  triggerClassName?: string;
}

/**
 * Animated opaque dropdown menu (IDE webview safe) with 150ms mounted exit
 * transition, keyboard nav, search filter, and outside-click dismissal.
 */
export function Combobox<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = 'Chọn mục…',
  searchable = false,
  compact = false,
  menuPlacement = 'bottom',
  className = '',
  triggerClassName = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [options, query]);

  // Mount & animated enter / exit lifecycle
  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (open) {
      setMounted(true);
      setQuery('');
      const idx = Math.max(0, options.findIndex((o) => o.value === value));
      setActiveIdx(idx);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setEntered(true));
      });
      if (searchable) {
        window.setTimeout(() => searchRef.current?.focus(), 40);
      }
      return () => window.cancelAnimationFrame(raf);
    } else if (mounted) {
      setEntered(false);
      closeTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        closeTimerRef.current = null;
      }, 155);
    }
  }, [open]);

  // Outside click dismissal
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const selectOption = (opt: ComboboxOption<T>) => {
    onChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIdx];
      if (target) selectOption(target);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-input border border-line-strong bg-surface py-1 text-left leading-[1.4] text-ink transition-colors duration-150 hover:border-ink-muted focus:border-accent ${
          compact
            ? 'h-11 px-2.5 text-base sm:h-8 sm:text-xs'
            : 'h-11 px-3 text-base sm:h-9 sm:text-sm'
        } ${open ? 'border-accent' : ''} ${triggerClassName}`}
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180 text-ink' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          data-popover=""
          data-state={entered ? 'open' : 'closed'}
          className={`popover-panel absolute z-40 min-w-[200px] w-full overflow-hidden rounded-card border border-line-strong bg-surface shadow-popover ${
            menuPlacement === 'top' ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top'
          }`}
          style={menuPlacement === 'top' ? { transformOrigin: 'bottom center' } : undefined}
        >
          {searchable && (
            <div className="flex items-center gap-2 border-b border-line bg-subtle px-2.5 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                placeholder="Lọc nhanh…"
                className="w-full bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-xs"
              />
            </div>
          )}

          <ul
            role="listbox"
            className="overscroll-contain-y thin-scroll max-h-[260px] overflow-y-auto p-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-ink-muted">Không có kết quả</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIdx;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => selectOption(opt)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-sm transition-colors duration-100 sm:min-h-[34px] sm:text-xs ${
                        isSelected
                          ? 'bg-accent-soft font-medium text-accent'
                          : isActive
                          ? 'bg-subtle text-ink'
                          : 'text-ink hover:bg-subtle'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{opt.label}</span>
                        {opt.hint && (
                          <span className="block truncate font-mono text-[11px] text-ink-muted">
                            {opt.hint}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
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
