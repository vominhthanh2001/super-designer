import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
  disabled?: boolean;
}

interface ComboboxProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: ComboboxOption<T>[];
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  menuAlign?: 'left' | 'right';
}

interface PortalCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  side: 'bottom' | 'top';
}

export function Combobox<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = 'Select an option',
  className = '',
  menuAlign = 'left',
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<PortalCoords>({
    top: 0,
    left: 12,
    width: 232,
    maxHeight: 280,
    side: 'bottom',
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = useCallback(() => {
    const trigger = buttonRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 6;

    const desiredWidth = Math.min(vw - margin * 2, Math.max(rect.width, 232));
    const rawLeft = menuAlign === 'right' ? rect.right - desiredWidth : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, vw - desiredWidth - margin));

    const estimatedHeight = Math.min(280, options.length * 52 + 16);
    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const placeTop = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    if (placeTop) {
      setCoords({
        bottom: Math.max(margin, vh - rect.top + gap),
        left,
        width: desiredWidth,
        maxHeight: Math.max(120, Math.min(320, spaceAbove)),
        side: 'top',
      });
    } else {
      setCoords({
        top: Math.max(margin, rect.bottom + gap),
        left,
        width: desiredWidth,
        maxHeight: Math.max(120, Math.min(320, spaceBelow)),
        side: 'bottom',
      });
    }
  }, [menuAlign, options.length]);

  const openMenu = () => {
    updatePosition();
    const idx = Math.max(0, options.findIndex((o) => o.value === value && !o.disabled));
    setActiveIndex(idx);
    setMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setOpen(true));
    });
  };

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  useLayoutEffect(() => {
    if (!mounted) return;
    updatePosition();
  }, [mounted, updatePosition]);

  useEffect(() => {
    if (!open && mounted) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const timer = window.setTimeout(() => setMounted(false), reduced ? 0 : 185);
      return () => window.clearTimeout(timer);
    }
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        closeMenu();
      }
    };

    // Capture-phase Escape handler ensures nested Escape closes ONLY this Combobox
    // and never dismisses a parent OverlaySurface modal/drawer.
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        closeMenu();
        buttonRef.current?.focus();
      }
    };

    const handleReposition = (event: Event) => {
      if (
        event.type === 'scroll' &&
        menuRef.current &&
        event.target instanceof Node &&
        menuRef.current.contains(event.target)
      ) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc, true);
    window.addEventListener('resize', handleReposition, { passive: true });
    window.addEventListener('scroll', handleReposition, { passive: true, capture: true });

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [mounted, closeMenu, updatePosition]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (
      !mounted &&
      (event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' ')
    ) {
      event.preventDefault();
      openMenu();
      return;
    }
    if (!mounted) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => {
        for (let step = 1; step <= options.length; step++) {
          const next = (prev + step) % options.length;
          if (!options[next].disabled) return next;
        }
        return prev;
      });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => {
        for (let step = 1; step <= options.length; step++) {
          const next = (prev - step + options.length) % options.length;
          if (!options[next].disabled) return next;
        }
        return prev;
      });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const opt = options[activeIndex];
      if (opt && !opt.disabled) {
        onChange(opt.value);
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
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={[
          'h-11 sm:h-9 w-full inline-flex items-center justify-between gap-2.5 px-3 py-1.5',
          'rounded-[6px] border border-hairline-strong bg-paper-elevated text-ink-primary',
          'text-base sm:text-sm font-medium leading-[1.42] whitespace-nowrap',
          'hover:border-[#1A1816]/35 focus-editorial transition-colors duration-150',
        ].join(' ')}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.35}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            data-state={open ? 'open' : 'closed'}
            data-side={coords.side}
            data-lenis-prevent
            style={{
              position: 'fixed',
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
            }}
            className={[
              'combobox-menu z-[70] overflow-y-auto overscroll-contain rounded-[8px] border border-hairline-strong',
              'bg-[#FCFBF8] p-1.5 shadow-[0_10px_24px_rgba(26,24,22,0.12)]',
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
                  disabled={opt.disabled}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    if (opt.disabled) return;
                    onChange(opt.value);
                    closeMenu();
                    buttonRef.current?.focus();
                  }}
                  className={[
                    'w-full min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-[5px]',
                    'flex items-center justify-between gap-3 text-left text-sm leading-[1.42]',
                    'transition-colors duration-100',
                    opt.disabled
                      ? 'opacity-45 cursor-not-allowed text-ink-muted'
                      : isActive
                      ? 'bg-[#EFECE4] text-ink-primary'
                      : 'text-ink-primary hover:bg-[#EFECE4]',
                  ].join(' ')}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{opt.label}</span>
                    {opt.meta && (
                      <span className="block truncate text-xs text-ink-muted leading-[1.4]">
                        {opt.meta}
                      </span>
                    )}
                  </span>
                  <span className="w-4 h-4 shrink-0 inline-flex items-center justify-center text-lacquer">
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
