import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
}

export interface ComboboxProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: ComboboxOption<T>[];
  ariaLabel?: string;
  id?: string;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  align?: 'left' | 'right';
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  menuClassName?: string;
}

const EXIT_MS = 160;

export function Combobox<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  id,
  placeholder = 'Chọn...',
  searchable = false,
  searchPlaceholder = 'Tìm tùy chọn...',
  align = 'left',
  invalid = false,
  disabled = false,
  className = '',
  menuClassName = '',
}: ComboboxProps<T>) {
  const autoId = useId();
  const listboxId = `${id ?? autoId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const exitTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(
      (opt) => opt.label.toLowerCase().includes(q) || (opt.meta?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query, searchable]);

  const selectedOption = options.find((o) => o.value === value);

  const startOpen = () => {
    if (disabled) return;
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    setClosing(false);
    setRendered(true);
    setOpen(true);
    setQuery('');
    const selIdx = Math.max(0, options.findIndex((o) => o.value === value));
    setActiveIdx(selIdx);
    if (searchable) {
      window.setTimeout(() => searchRef.current?.focus(), 30);
    }
  };

  const startClose = (restoreFocus = false) => {
    if (!open) return;
    setOpen(false);
    setClosing(true);
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, EXIT_MS);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        startClose(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        startClose(true);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSelect = (val: T) => {
    onChange(val);
    startClose(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startOpen();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => Math.min(filteredOptions.length - 1, prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(Math.max(0, filteredOptions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = filteredOptions[activeIdx];
      if (hit) handleSelect(hit.value);
    } else if (e.key === 'Tab') {
      startClose(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? startClose(false) : startOpen())}
        onKeyDown={handleKeyDown}
        className={[
          'w-full inline-flex items-center justify-between gap-2 rounded-input border bg-surface px-3 py-1.5 text-left',
          'h-11 sm:h-9 text-base sm:text-sm leading-[1.4] text-ink select-none touch-manipulation',
          'transition-colors duration-150 focus-visible:border-forest focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-forest',
          'disabled:bg-sunken disabled:text-ink-muted disabled:cursor-not-allowed',
          invalid
            ? 'border-status-bad'
            : open
              ? 'border-forest ring-1 ring-forest'
              : 'border-hairline hover:border-hairline-strong',
        ].join(' ')}
      >
        <span className={`truncate ${selectedOption ? 'text-ink' : 'text-ink-muted'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={[
            'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150',
            open ? 'rotate-180 text-forest' : '',
          ].join(' ')}
          aria-hidden="true"
        />
      </button>

      {rendered ? (
        <div
          className={[
            'absolute top-[calc(100%+4px)] z-50 min-w-[200px] w-full rounded-card border border-hairline bg-surface shadow-popover overflow-hidden',
            align === 'right' ? 'right-0' : 'left-0',
            closing ? 'anim-popover-out pointer-events-none' : 'anim-popover-in',
            menuClassName,
          ].join(' ')}
        >
          {searchable ? (
            <div className="p-2 border-b border-hairline bg-canvas">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-[6px] border border-hairline bg-surface pl-8 pr-2.5 min-h-[40px] sm:min-h-[32px] text-base sm:text-xs text-ink placeholder:text-ink-muted focus:border-forest focus:outline-none"
                />
              </div>
            </div>
          ) : null}

          <ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel ?? placeholder}
            className="max-h-[264px] overflow-y-auto overscroll-contain-sheet p-1 bg-surface"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-ink-muted">Không có tùy chọn phù hợp</li>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === activeIdx;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={[
                        'w-full flex items-center justify-between gap-2 rounded-[6px] px-2.5 min-h-[44px] sm:min-h-[34px] text-left text-sm sm:text-[13px] transition-colors touch-manipulation',
                        isSelected
                          ? 'bg-forest-soft text-forest font-medium'
                          : isHighlighted
                            ? 'bg-sunken text-ink'
                            : 'text-ink hover:bg-sunken',
                      ].join(' ')}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <span className="block truncate">{opt.label}</span>
                        {opt.meta ? (
                          <span className="block text-[11px] font-mono text-ink-muted truncate tabular-nums">
                            {opt.meta}
                          </span>
                        ) : null}
                      </span>
                      {isSelected ? (
                        <Check className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
