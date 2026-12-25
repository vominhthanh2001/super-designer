import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

export interface ComboboxProps<T extends string> {
  options: ComboboxOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  placeholder?: string;
  prefix?: string;
  size?: 'default' | 'compact';
  className?: string;
  menuAlign?: 'left' | 'right';
}

export function Combobox<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  placeholder = 'Chọn...',
  prefix,
  size = 'default',
  className = '',
  menuAlign = 'left',
}: ComboboxProps<T>) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIdx, setActiveIdx] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );

  const exitTimerRef = useRef<number | null>(null);
  const selected = options.find((o) => o.value === value);

  const openMenu = () => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setActiveIdx(Math.max(0, options.findIndex((o) => o.value === value)));
    setMounted(true);
    window.requestAnimationFrame(() => setOpen(true));
  };

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      exitTimerRef.current = null;
    }, 150);
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!mounted || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const estHeight = Math.min(280, options.length * 40 + 16);
    setOpenUp(spaceBelow < estHeight && rect.top > estHeight);
  }, [mounted, options.length]);

  useEffect(() => {
    if (!mounted) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeMenu(true);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [mounted]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!mounted) {
        openMenu();
      } else {
        setActiveIdx((i) => (i + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!mounted) {
        openMenu();
      } else {
        setActiveIdx((i) => (i - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!mounted) {
        openMenu();
      } else if (options[activeIdx]) {
        onChange(options[activeIdx].value);
        closeMenu(true);
      }
    }
  };

  const heightCls = size === 'compact' ? 'h-11 sm:h-8 text-xs' : 'h-11 sm:h-9 text-[13px]';

  return (
    <div ref={rootRef} className={`relative inline-flex items-center shrink-0 ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={id}
        aria-label={ariaLabel}
        onClick={() => (mounted && open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={[
          'inline-flex items-center justify-between gap-2 w-full rounded-md bg-elevated border border-line',
          'px-3 py-1 leading-[1.4] text-ink font-medium whitespace-nowrap',
          'transition-colors duration-150 ease-micro hover:border-line-strong active:scale-[0.99]',
          open ? 'border-accent' : '',
          heightCls,
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          {prefix && <span className="text-ink-subtle font-normal shrink-0">{prefix}</span>}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className={[
            'w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-150 ease-micro',
            open ? 'rotate-180 text-ink' : 'rotate-0',
          ].join(' ')}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <ul
          ref={menuRef}
          id={id}
          role="listbox"
          aria-label={ariaLabel}
          className={[
            'absolute z-50 min-w-full w-max max-w-[260px] rounded-lg bg-elevated border border-line-strong shadow-popover',
            'p-1 max-h-[264px] overflow-y-auto overscroll-contain pg-scroll',
            'transition-[transform,opacity] duration-150',
            openUp ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top',
            menuAlign === 'right' ? 'right-0' : 'left-0',
            open
              ? 'opacity-100 scale-100 translate-y-0 ease-enter'
              : openUp
                ? 'opacity-0 scale-[0.98] translate-y-1 ease-exit pointer-events-none'
                : 'opacity-0 scale-[0.98] -translate-y-1 ease-exit pointer-events-none',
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
                  closeMenu(true);
                }}
                className={[
                  'flex items-center justify-between gap-3 rounded-md px-2.5 min-h-[44px] sm:min-h-[34px] py-1.5 cursor-pointer select-none',
                  'text-[13px] leading-[1.4] transition-colors duration-100 ease-micro',
                  isActive ? 'bg-[#222b35] text-ink' : 'text-ink-muted',
                  isSelected ? 'text-ink font-medium' : '',
                ].join(' ')}
              >
                <span className="truncate">{opt.label}</span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {opt.meta && (
                    <span className="font-mono text-[11px] tabular-nums text-ink-subtle">
                      {opt.meta}
                    </span>
                  )}
                  <Check
                    className={`w-3.5 h-3.5 text-accent-bright ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                    aria-hidden="true"
                  />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
