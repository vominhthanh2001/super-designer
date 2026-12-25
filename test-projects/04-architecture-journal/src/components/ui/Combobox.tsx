import React, { useEffect, useId, useRef, useState } from 'react';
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
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    Math.max(0, options.findIndex((opt) => opt.value === value))
  );

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  const openMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setPlacement(spaceBelow < 230 && rect.top > 230 ? 'top' : 'bottom');
    }
    const idx = options.findIndex((opt) => opt.value === value);
    setActiveIndex(idx >= 0 ? idx : 0);
    setMounted(true);
    window.requestAnimationFrame(() => setOpen(true));
  };

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      closeTimerRef.current = null;
    }, 175);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const toggleMenu = () => {
    if (open) {
      closeMenu(false);
    } else {
      openMenu();
    }
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [mounted]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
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

      {mounted && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          data-state={open ? 'open' : 'closed'}
          data-placement={placement}
          data-lenis-prevent
          className={`combobox-menu absolute z-40 min-w-full w-max max-w-[min(92vw,320px)] rounded-[4px] border border-strong bg-paper-mount p-1 shadow-popover ${
            placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${menuAlign === 'right' ? 'right-0' : 'left-0'}`}
        >
          <div className="max-h-64 overflow-y-auto overscroll-contain">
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
                  <span className="flex flex-col">
                    <span>{opt.label}</span>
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
        </div>
      )}
    </div>
  );
};
