import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ComboboxOption<T>[];
  label: string;
  className?: string;
  prefix?: string;
  align?: 'left' | 'right';
}

/**
 * Custom animated Combobox avoiding native dropdown snap & webview text bugs.
 * Matches exact toolbar height parity (h-11 sm:h-9) and retains mounted exit animation.
 */
export function Combobox<T extends string>({
  value,
  onChange,
  options,
  label,
  className = '',
  prefix,
  align = 'left',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [flipUp, setFlipUp] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const exitTimer = useRef<number | null>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  const openMenu = () => {
    if (exitTimer.current) window.clearTimeout(exitTimer.current);
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setFlipUp(spaceBelow < 230 && rect.top > 240);
    }
    const idx = options.findIndex((o) => o.value === value);
    setActiveIdx(idx >= 0 ? idx : 0);
    setMounted(true);
    requestAnimationFrame(() => setOpen(true));
  };

  const closeMenu = () => {
    setOpen(false);
    if (exitTimer.current) window.clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(() => setMounted(false), 170);
  };

  useEffect(() => {
    return () => {
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      setActiveIdx((prev) => {
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        return (prev + delta + options.length) % options.length;
      });
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else {
        onChange(options[activeIdx].value);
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
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={onButtonKeyDown}
        className="flex h-11 sm:h-9 w-full items-center justify-between gap-2.5 rounded-control border border-line-strong bg-surface px-3 text-sm text-ink leading-[1.4] transition-colors duration-150 hover:border-ink/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 touch-manipulation"
      >
        <span className="truncate flex items-center gap-1.5 min-w-0">
          {prefix && <span className="text-ink-muted shrink-0">{prefix}</span>}
          <span className="truncate font-medium">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-150 ease-[var(--ease-style)] ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <ul
          id={listId}
          role="listbox"
          data-popover="combobox"
          aria-label={label}
          className={[
            'absolute z-40 min-w-full w-max max-w-[280px] rounded-control bg-surface border border-line-strong p-1 shadow-popover',
            'max-h-[260px] overflow-y-auto overscroll-contain',
            align === 'right' ? 'right-0' : 'left-0',
            flipUp ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top',
            'transition-[transform,opacity] duration-150 ease-[var(--ease-style)]',
            open
              ? 'opacity-100 scale-y-100 translate-y-0'
              : flipUp
                ? 'opacity-0 scale-y-95 translate-y-1 pointer-events-none'
                : 'opacity-0 scale-y-95 -translate-y-1 pointer-events-none',
          ].join(' ')}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIdx;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  onChange(opt.value);
                  closeMenu();
                  buttonRef.current?.focus();
                }}
                className={[
                  'flex min-h-[44px] sm:min-h-[34px] items-center justify-between gap-3 rounded-[4px] px-2.5 py-1.5 text-sm leading-[1.4] cursor-pointer select-none transition-colors duration-100',
                  isSelected
                    ? 'bg-kiln-soft text-kiln font-medium'
                    : isActive
                      ? 'bg-band text-ink'
                      : 'text-ink-secondary',
                ].join(' ')}
              >
                <span className="truncate">{opt.label}</span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  {opt.meta && (
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">{opt.meta}</span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 text-kiln" aria-hidden="true" />}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
