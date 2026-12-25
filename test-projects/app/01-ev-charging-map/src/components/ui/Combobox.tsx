import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  shortLabel?: string;
  dotClass?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  leadingIcon?: ReactNode;
  align?: 'left' | 'right';
  className?: string;
  menuMinWidthClass?: string;
  disabled?: boolean;
}

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  leadingIcon,
  align = 'left',
  className = '',
  menuMinWidthClass = 'min-w-[200px]',
  disabled = false,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    let raf = 0;
    let timer = 0;
    if (open) {
      setMounted(true);
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      const rect = rootRef.current?.getBoundingClientRect();
      if (rect) {
        const spaceBelow = window.innerHeight - rect.bottom;
        setOpenUp(spaceBelow < 220 && rect.top > spaceBelow);
      }
      raf = window.requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
      timer = window.setTimeout(() => setMounted(false), 160);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      } else {
        setOpen(true);
      }
    }
  };

  return (
    <div ref={rootRef} className={['relative', className].filter(Boolean).join(' ')}>
      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className={[
          'w-full h-11 min-h-[44px] px-3 py-1.5 rounded-xl bg-surface border border-line-strong',
          'inline-flex items-center justify-between gap-2 text-left text-[13px] font-medium leading-[1.4] text-ink',
          'hover:bg-surface-hover active:scale-[0.99] transition-[transform,background-color,border-color] duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-50',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          {selected?.dotClass ? (
            <span className={`w-2 h-2 rounded-full shrink-0 ${selected.dotClass}`} aria-hidden="true" />
          ) : (
            leadingIcon && <span className="shrink-0 text-ink-muted">{leadingIcon}</span>
          )}
          <span className="whitespace-nowrap">{selected?.shortLabel ?? selected?.label}</span>
        </span>
        <ChevronDown
          className={[
            'w-4 h-4 shrink-0 text-ink-subtle transition-transform duration-150',
            open ? 'rotate-180' : 'rotate-0',
          ].join(' ')}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {mounted && (
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={[
            'optical-popover absolute z-50 rounded-2xl bg-surface border border-line-strong shadow-popover p-1.5',
            menuMinWidthClass,
            align === 'right' ? 'right-0' : 'left-0',
            openUp ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top',
            visible
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : openUp
                ? 'opacity-0 scale-[0.97] translate-y-1 pointer-events-none'
                : 'opacity-0 scale-[0.97] -translate-y-1 pointer-events-none',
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
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={[
                  'w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left',
                  'text-[13px] leading-[1.4] transition-colors duration-100',
                  isSelected
                    ? 'bg-accent-soft text-accent font-semibold'
                    : isActive
                      ? 'bg-surface-hover text-ink font-medium'
                      : 'text-ink font-medium hover:bg-surface-hover',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {opt.dotClass && (
                    <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dotClass}`} aria-hidden="true" />
                  )}
                  <span className="whitespace-nowrap">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check className="w-4 h-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
