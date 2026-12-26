import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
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
  menuMinWidthPx?: number;
  disabled?: boolean;
}

interface MenuCoords {
  left: number;
  width: number;
  maxHeight: number;
  openUp: boolean;
  top?: number;
  bottom?: number;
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
  leadingIcon,
  align = 'left',
  className = '',
  menuMinWidthPx = 200,
  disabled = false,
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<MenuCoords>({
    left: 8,
    width: menuMinWidthPx,
    maxHeight: 260,
    openUp: false,
    top: 8,
  });
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const gap = 6;

    const width = Math.min(Math.max(rect.width, menuMinWidthPx), Math.max(120, vw - margin * 2));
    const rawLeft = align === 'right' ? rect.right - width : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, vw - width - margin));

    const estimatedH = Math.min(options.length * 46 + 14, 280);
    const spaceBelow = Math.max(0, vh - rect.bottom - margin - gap);
    const spaceAbove = Math.max(0, rect.top - margin - gap);
    const openUp = spaceBelow < Math.min(estimatedH, 220) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, openUp ? spaceAbove : spaceBelow));

    setCoords(
      openUp
        ? { left, width, maxHeight, openUp: true, bottom: Math.max(margin, vh - rect.top + gap) }
        : { left, width, maxHeight, openUp: false, top: Math.max(margin, rect.bottom + gap) },
    );
  }, [align, menuMinWidthPx, options.length]);

  useLayoutEffect(() => {
    if (open) {
      updatePosition();
    }
  }, [open, updatePosition]);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer = 0;
    if (open) {
      setMounted(true);
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
      updatePosition();
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      const exitMs = prefersReducedMotion() ? 0 : 160;
      timer = window.setTimeout(() => setMounted(false), exitMs);
    }
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [open, options, value, updatePosition]);

  useEffect(() => {
    if (!open) return;

    let posRaf = 0;
    const scheduleReposition = () => {
      if (posRaf) return;
      posRaf = window.requestAnimationFrame(() => {
        posRaf = 0;
        updatePosition();
      });
    };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !rootRef.current?.contains(target) &&
        !listboxRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    // Capture phase ensures Escape closes ONLY this Combobox before bubbling to parent Sheets/Modals
    const onKeyDownCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    window.addEventListener('keydown', onKeyDownCapture, true);
    window.addEventListener('resize', scheduleReposition, { passive: true });
    window.addEventListener('scroll', scheduleReposition, { capture: true, passive: true });
    return () => {
      if (posRaf) window.cancelAnimationFrame(posRaf);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDownCapture, true);
      window.removeEventListener('resize', scheduleReposition);
      window.removeEventListener('scroll', scheduleReposition, true);
    };
  }, [open, updatePosition]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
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
    } else if (e.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  const menuStyle: CSSProperties = {
    position: 'fixed',
    left: `${coords.left}px`,
    width: `${coords.width}px`,
    maxHeight: `${coords.maxHeight}px`,
    ...(coords.openUp ? { bottom: `${coords.bottom}px` } : { top: `${coords.top}px` }),
  };

  const listboxPortal =
    mounted && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={listboxRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            style={menuStyle}
            className={[
              'optical-popover fixed z-[70] overflow-y-auto overscroll-contain rounded-2xl bg-surface border border-line-strong shadow-popover p-1.5',
              coords.openUp ? 'origin-bottom' : 'origin-top',
              visible
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : coords.openUp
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
                  id={`${listId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus({ preventScroll: true });
                  }}
                  className={[
                    'w-full min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left',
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
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${opt.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 shrink-0 text-accent"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={rootRef} className={['relative', className].filter(Boolean).join(' ')}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={open ? `${listId}-opt-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className={[
          'w-full h-11 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-xl bg-surface border border-line-strong',
          'inline-flex items-center justify-between gap-2 text-left text-[13px] font-medium leading-[1.4] text-ink',
          'hover:bg-surface-hover active:scale-[0.99] transition-[transform,background-color,border-color] duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-50',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          {selected?.dotClass ? (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${selected.dotClass}`}
              aria-hidden="true"
            />
          ) : (
            leadingIcon && <span className="shrink-0 text-ink-muted">{leadingIcon}</span>
          )}
          <span className="truncate">{selected?.shortLabel ?? selected?.label}</span>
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

      {listboxPortal}
    </div>
  );
}
