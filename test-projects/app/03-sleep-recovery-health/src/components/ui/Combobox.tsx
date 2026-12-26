import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string> {
  value: T;
  label: string;
  dotColor?: string;
  meta?: string;
  hint?: string;
  trailing?: string;
  trailingSub?: string;
}

interface ComboboxProps<T extends string> {
  value: T;
  options: ComboboxOption<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  align?: 'left' | 'right';
  leadingIcon?: ReactNode;
  minMenuWidth?: number;
  className?: string;
  triggerClassName?: string;
}

interface MenuPosition {
  left: number;
  top: number;
  width: number;
  openUp: boolean;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Combobox<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'left',
  leadingIcon,
  minMenuWidth,
  className = '',
  triggerClassName = '',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition>({
    left: 8,
    top: 56,
    width: 240,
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
  const hasRichRows = options.some((o) => Boolean(o.hint || o.meta || o.trailing));

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 10;
    const desiredWidth = minMenuWidth ?? (hasRichRows ? 324 : 196);
    const menuWidth = Math.min(viewportW - margin * 2, Math.max(desiredWidth, rect.width));
    const rowHeight = hasRichRows ? 62 : 46;
    const estimatedHeight = Math.min(viewportH - margin * 2, options.length * rowHeight + 14);
    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const shouldOpenUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const rawLeft = align === 'right' ? rect.right - menuWidth : rect.left;
    const clampedLeft = Math.max(margin, Math.min(viewportW - menuWidth - margin, rawLeft));
    const rawTop = shouldOpenUp
      ? Math.max(margin, rect.top - estimatedHeight - 6)
      : Math.min(viewportH - estimatedHeight - margin, rect.bottom + 6);

    setMenuPos({
      left: Math.round(clampedLeft),
      top: Math.round(Math.max(margin, rawTop)),
      width: Math.round(menuWidth),
      openUp: shouldOpenUp,
    });
  }, [align, hasRichRows, minMenuWidth, options.length]);

  useLayoutEffect(() => {
    if (open) {
      computePosition();
    }
  }, [open, computePosition]);

  useEffect(() => {
    if (open) {
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      setMounted(true);
      if (prefersReducedMotion()) {
        setVisible(true);
        return;
      }
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }
    setVisible(false);
    const delay = prefersReducedMotion() ? 0 : 170;
    const timer = window.setTimeout(() => setMounted(false), delay);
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
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        const opt = options[activeIndex];
        if (opt) {
          onChange(opt.value);
          setOpen(false);
          triggerRef.current?.focus();
        }
      }
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === 'scroll' && menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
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
          'inline-flex min-h-[44px] min-w-[44px] items-center justify-between gap-1.5 rounded-xl px-3 py-1.5',
          'bg-elevated border border-line-strong specular-top-subtle text-left',
          'text-[13px] font-medium leading-[1.4] text-ink',
          'hover:bg-hover active:scale-[0.98] transition-[transform,background-color,border-color] duration-150',
          'touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
          triggerClassName,
        ].join(' ')}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {leadingIcon}
          {!leadingIcon && selected?.dotColor && (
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
                'w-full max-h-[calc(100dvh-20px)] overflow-y-auto rounded-2xl p-1.5 space-y-1',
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
                      triggerRef.current?.focus();
                    }}
                    className={[
                      'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left',
                      hasRichRows ? 'min-h-[54px]' : 'min-h-[44px]',
                      'border transition-[background-color,border-color,transform] duration-120 active:scale-[0.99] touch-manipulation',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70',
                      isSelected
                        ? 'bg-elevated border-accent-line text-ink specular-top-subtle'
                        : isFocused
                          ? 'bg-hover border-line text-ink'
                          : 'bg-transparent border-transparent text-ink-2 hover:bg-hover hover:text-ink',
                    ].join(' ')}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        {opt.dotColor && (
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: opt.dotColor }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-[13.5px] font-semibold leading-[1.35] text-ink truncate">
                          {opt.label}
                        </span>
                        {opt.meta && (
                          <span className="text-[11.5px] leading-[1.35] text-ink-3 truncate">
                            {opt.meta}
                          </span>
                        )}
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-accent"
                            strokeWidth={1.85}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      {opt.hint && (
                        <span className="block mt-0.5 text-[12px] leading-[1.35] text-ink-3 truncate">
                          {opt.hint}
                        </span>
                      )}
                    </span>

                    {opt.trailing && (
                      <span className="text-right shrink-0">
                        <span className="block font-mono text-[12.5px] font-semibold tabular-nums leading-[1.35] text-ink">
                          {opt.trailing}
                        </span>
                        {opt.trailingSub && (
                          <span className="block text-[11px] leading-[1.35] text-ink-3">
                            {opt.trailingSub}
                          </span>
                        )}
                      </span>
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
