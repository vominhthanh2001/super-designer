import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface ComboboxProps<T extends string = string> {
  options: ComboboxOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  id?: string;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  menuAlign?: 'left' | 'right';
}

export function Combobox<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  id,
  placeholder = 'Chọn mục…',
  searchable = false,
  disabled = false,
  className = '',
  menuAlign = 'left',
}: ComboboxProps<T>) {
  const autoId = useId();
  const listboxId = `${id ?? autoId}-listbox`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [mounted, setMounted] = useState(false);
  const [visualState, setVisualState] = useState<'closed' | 'open'>('closed');
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.hint && opt.hint.toLowerCase().includes(q))
    );
  }, [options, query, searchable]);

  const openMenu = () => {
    if (disabled) return;
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const currentIdx = options.findIndex((o) => o.value === value);
    setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
    setQuery('');
    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVisualState('open');
        if (searchable) searchRef.current?.focus();
      });
    });
  };

  const closeMenu = (restoreFocus = false) => {
    setVisualState('closed');
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      closeTimerRef.current = null;
    }, 165);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const toggleMenu = () => {
    if (visualState === 'open') closeMenu(false);
    else openMenu();
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    const onDocKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeMenu(true);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onDocKey, true);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onDocKey, true);
    };
  }, [mounted]);

  const selectOption = (opt: ComboboxOption<T>) => {
    onChange(opt.value);
    closeMenu(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!mounted) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      selectOption(filtered[activeIndex]);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={visualState === 'open'}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={toggleMenu}
        className={[
          'flex w-full items-center justify-between gap-2 h-11 sm:h-9 px-3 rounded-input box-border',
          'text-base sm:text-sm leading-[1.4] text-left bg-[var(--surface-solid)] border border-[var(--border-hairline)]',
          'transition-colors duration-100 hover:border-[var(--border-strong)] focus-ring touch-manipulation',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          visualState === 'open' ? 'border-[var(--accent)]' : '',
        ].join(' ')}
      >
        <span className="truncate text-[var(--ink-primary)]">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150"
          style={{ transform: visualState === 'open' ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {mounted && (
        <div
          data-state={visualState}
          className={[
            'luma-combo-menu absolute z-50 mt-1.5 min-w-full w-max max-w-[min(320px,calc(100vw-24px))] rounded-input',
            'border border-[var(--border-strong)] bg-[var(--surface-solid-chrome)] shadow-popover overflow-hidden',
            menuAlign === 'right' ? 'right-0' : 'left-0',
          ].join(' ')}
        >
          {searchable && (
            <div className="relative p-2 border-b border-[var(--border-hairline)] bg-[var(--surface-solid)]">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
              />
              <input
                ref={searchRef}
                type="text"
                aria-label="Lọc danh sách"
                placeholder="Tìm nhanh…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                className="w-full min-h-[38px] sm:min-h-[32px] pl-8 pr-2.5 rounded-[6px] text-base sm:text-xs bg-[var(--surface-solid-subtle)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] border border-[var(--border-hairline)] focus-ring"
              />
            </div>
          )}

          <ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="max-h-60 overflow-y-auto overscroll-contain-sheet py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-xs text-[var(--ink-muted)] text-center">
                Không có kết quả
              </li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectOption(opt)}
                    className={[
                      'flex items-center justify-between gap-3 px-3 min-h-[44px] sm:min-h-[36px] cursor-pointer',
                      'text-sm sm:text-xs transition-colors duration-75',
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-solid-hover)]',
                    ].join(' ')}
                  >
                    <div className="min-w-0 py-1">
                      <span className={`block truncate ${isSelected ? 'font-semibold text-[var(--ink-primary)]' : 'font-medium'}`}>
                        {opt.label}
                      </span>
                      {opt.hint && (
                        <span className="block truncate font-mono text-[11px] text-[var(--ink-muted)]">
                          {opt.hint}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                      />
                    )}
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
