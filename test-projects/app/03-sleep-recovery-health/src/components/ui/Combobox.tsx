import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  dotColor?: string;
  hint?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  align?: 'left' | 'right';
  className?: string;
}

interface MenuPosition {
  left: number;
  top: number;
  width: number;
  openUp: boolean;
}

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'left',
  className = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition>({
    left: 0,
    top: 0,
    width: 220,
    openUp: false,
  });
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selected = options.find((o) => o.value === value) ?? options[0];

  const computePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = Math.max(186, rect.width);
    const estimatedHeight = options.length * 44 + 12;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const shouldOpenUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const rawLeft = align === 'right' ? rect.right - menuWidth : rect.left;
    const clampedLeft = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rawLeft));
    const rawTop = shouldOpenUp
      ? Math.max(12, rect.top - estimatedHeight - 6)
      : Math.min(window.innerHeight - estimatedHeight - 12, rect.bottom + 6);

    setMenuPos({
      left: Math.round(clampedLeft),
      top: Math.round(rawTop),
      width: Math.round(menuWidth),
      openUp: shouldOpenUp,
    });
  };

  useLayoutEffect(() => {
    if (open) {
      computePosition();
    }
  }, [open, options.length, align]);

  useEffect(() => {
    if (open) {
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 170);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) {
          onChange(opt.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };
    const onScrollOrResize = () => setOpen(false);

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open, options, activeIndex, onChange]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={[
          'flex w-full h-11 items-center justify-between gap-1.5 rounded-xl px-3 py-1.5',
          'bg-elevated border border-line-strong specular-top text-left',
          'text-[13px] font-medium leading-[1.4] text-ink',
          'hover:bg-hover active:scale-[0.99] transition-[transform,background-color,border-color] duration-150',
          'touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
        ].join(' ')}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selected?.dotColor && (
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          )}
          <span className="whitespace-nowrap truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              left: `${menuPos.left}px`,
              top: `${menuPos.top}px`,
              width: `${menuPos.width}px`,
            }}
            className="fixed z-50"
          >
            <div
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className={[
                'w-full rounded-xl p-1',
                'bg-surface border border-line-strong shadow-popover specular-top',
                menuPos.openUp ? 'optical-menu-panel-up' : 'optical-menu-panel',
                visible
                  ? 'opacity-100 scale-100 translate-y-0'
                  : menuPos.openUp
                    ? 'opacity-0 scale-[0.97] translate-y-1 pointer-events-none'
                    : 'opacity-0 scale-[0.97] -translate-y-1 pointer-events-none',
              ].join(' ')}
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isFocused = idx === activeIndex;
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
                      'flex w-full min-h-[44px] items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left',
                      'text-[13px] leading-[1.4] transition-colors duration-100 touch-manipulation',
                      isSelected
                        ? 'bg-elevated text-ink font-medium'
                        : isFocused
                          ? 'bg-hover text-ink'
                          : 'text-ink-2 hover:bg-hover hover:text-ink',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {opt.dotColor && (
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: opt.dotColor }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-accent"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
