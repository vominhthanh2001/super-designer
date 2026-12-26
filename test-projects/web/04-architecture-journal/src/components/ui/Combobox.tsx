import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
}

interface ComboboxProps {
  value: string;
  options: ComboboxOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  menuAlign?: 'left' | 'right';
}

interface MenuPosition {
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
  top?: number;
  bottom?: number;
}

const VIEWPORT_EDGE_PX = 12;
const MENU_OFFSET_PX = 6;
const EXIT_MS = 175;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const Combobox: React.FC<ComboboxProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
  menuAlign = 'left',
}) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    Math.max(0, options.findIndex((opt) => opt.value === value))
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const raf1Ref = useRef<number>(0);
  const raf2Ref = useRef<number>(0);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  const computeMenuPosition = useCallback((): MenuPosition | null => {
    const trigger = triggerRef.current;
    if (!trigger) return null;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spaceBelow = vh - rect.bottom - VIEWPORT_EDGE_PX;
    const spaceAbove = rect.top - VIEWPORT_EDGE_PX;
    const placement: 'bottom' | 'top' =
      spaceBelow < 220 && spaceAbove > spaceBelow ? 'top' : 'bottom';

    const maxAllowedWidth = Math.max(180, Math.min(360, vw - VIEWPORT_EDGE_PX * 2));
    const width = Math.min(Math.max(rect.width, 220), maxAllowedWidth);
    const idealLeft = menuAlign === 'right' ? rect.right - width : rect.left;
    const left = Math.max(
      VIEWPORT_EDGE_PX,
      Math.min(idealLeft, vw - width - VIEWPORT_EDGE_PX)
    );

    if (placement === 'top') {
      return {
        left,
        width,
        placement,
        bottom: vh - rect.top + MENU_OFFSET_PX,
        maxHeight: Math.max(140, Math.min(272, spaceAbove - MENU_OFFSET_PX - 4)),
      };
    }

    return {
      left,
      width,
      placement,
      top: rect.bottom + MENU_OFFSET_PX,
      maxHeight: Math.max(140, Math.min(272, spaceBelow - MENU_OFFSET_PX - 4)),
    };
  }, [menuAlign]);

  const cancelPendingFrames = () => {
    if (raf1Ref.current) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = 0;
    }
    if (raf2Ref.current) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = 0;
    }
  };

  const openMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    cancelPendingFrames();
    const pos = computeMenuPosition();
    if (pos) setMenuPos(pos);
    const idx = options.findIndex((opt) => opt.value === value);
    setActiveIndex(idx >= 0 ? idx : 0);
    setMounted(true);

    if (prefersReducedMotion()) {
      setOpen(true);
      return;
    }

    raf1Ref.current = window.requestAnimationFrame(() => {
      raf2Ref.current = window.requestAnimationFrame(() => {
        setOpen(true);
      });
    });
  };

  const closeMenu = useCallback((restoreFocus = false) => {
    cancelPendingFrames();
    setOpen(false);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const delay = prefersReducedMotion() ? 0 : EXIT_MS;
    if (delay === 0) {
      setMounted(false);
    } else {
      closeTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        closeTimerRef.current = null;
      }, delay);
    }
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const toggleMenu = () => {
    if (open) {
      closeMenu(false);
    } else {
      openMenu();
    }
  };

  useEffect(() => {
    return () => {
      cancelPendingFrames();
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };

    // Capture phase + stopPropagation guarantees nested Combobox Escape never dismisses parent Drawers/Modals
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closeMenu(true);
      }
    };

    const reposition = () => {
      const next = computeMenuPosition();
      if (next) setMenuPos(next);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc, true);
    window.addEventListener('resize', reposition, { passive: true });
    window.addEventListener('scroll', reposition, { passive: true, capture: true });

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc, true);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [mounted, closeMenu, computeMenuPosition]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setActiveIndex((prev) =>
          e.key === 'ArrowDown'
            ? (prev + 1) % options.length
            : (prev - 1 + options.length) % options.length
        );
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open) {
        e.preventDefault();
        const chosen = options[activeIndex];
        if (chosen) {
          onChange(chosen.value);
          closeMenu(true);
        }
      }
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    }
  };

  const portalMenu =
    mounted && menuPos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            data-state={open ? 'open' : 'closed'}
            data-placement={menuPos.placement}
            data-lenis-prevent
            style={{
              position: 'fixed',
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
              top: menuPos.top !== undefined ? `${menuPos.top}px` : undefined,
              bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : undefined,
            }}
            className="combobox-menu z-[70] rounded-[4px] border border-strong bg-paper-mount p-1 shadow-popover"
          >
            <div
              className="overflow-y-auto overscroll-contain"
              style={{ maxHeight: `${menuPos.maxHeight}px` }}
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
                      closeMenu(true);
                    }}
                    className={`flex min-h-[44px] sm:min-h-[36px] w-full items-center justify-between gap-3 rounded-[3px] px-2.5 py-1.5 text-left text-base sm:text-sm leading-[1.42] transition-colors duration-100 ${
                      isSelected
                        ? 'bg-paper-folio text-ink-primary font-medium'
                        : isActive
                          ? 'bg-paper-canvas text-ink-primary'
                          : 'text-ink-secondary hover:bg-paper-canvas hover:text-ink-primary'
                    }`}
                  >
                    <span className="flex flex-col min-w-0">
                      <span className="truncate">{opt.label}</span>
                      {opt.meta && (
                        <span className="tabular-mono text-[11px] text-ink-muted leading-[1.4]">
                          {opt.meta}
                        </span>
                      )}
                    </span>
                    <Check
                      className={`h-3.5 w-3.5 shrink-0 text-laterite transition-opacity duration-150 ${
                        isSelected ? 'opacity-100' : 'opacity-0'
                      }`}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex h-11 sm:h-9 w-full items-center justify-between gap-2.5 rounded-[4px] border border-strong bg-paper-mount px-3 py-1.5 text-left text-base sm:text-sm font-medium leading-[1.4] text-ink-primary hover:border-ink-primary transition-colors duration-150"
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-secondary transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {portalMenu}
    </div>
  );
};
