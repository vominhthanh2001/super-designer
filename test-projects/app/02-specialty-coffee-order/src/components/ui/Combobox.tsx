import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
  detail?: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  leadingIcon?: React.ReactNode;
  className?: string;
}

export const Combobox: React.FC<ComboboxProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  leadingIcon,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value)
    )
  );
  const [flipUp, setFlipUp] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (open) {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setFlipUp(window.innerHeight - rect.bottom < 220 && rect.top > 220);
      }
      setMounted(true);
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 185);
    return () => window.clearTimeout(timer);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const picked = options[activeIndex];
      if (picked) {
        onChange(picked.value);
        setOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className="w-full h-11 min-h-[44px] px-3 py-1.5 rounded-xl bg-surface-elevated border border-line-strong hover:border-ink/30 text-left flex items-center justify-between gap-2 leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.99]"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-accent shrink-0 inline-flex items-center">
            {leadingIcon ?? <MapPin className="h-4 w-4" strokeWidth={1.5} />}
          </span>
          <span className="text-[14px] font-medium text-ink leading-[1.4] truncate">
            {selected?.label}
          </span>
          {selected?.meta && (
            <span className="font-mono text-[12px] text-ink-secondary tabular-nums shrink-0 leading-[1.4]">
              · {selected.meta}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
        />
      </button>

      {mounted && (
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={[
            'ed-combobox-menu absolute left-0 right-0 z-50 rounded-xl bg-surface-elevated border border-line-strong shadow-popover p-1.5',
            flipUp ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top',
            visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-[0.98] -translate-y-1',
          ].join(' ')}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={[
                  'w-full min-h-[44px] px-3 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors duration-150',
                  isSelected
                    ? 'bg-accent-soft text-ink'
                    : isActive
                      ? 'bg-surface-muted text-ink'
                      : 'text-ink hover:bg-surface-muted',
                ].join(' ')}
              >
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium leading-[1.4] text-ink">
                    {option.label}
                    {option.meta ? (
                      <span className="font-mono text-[12px] font-normal text-accent tabular-nums">
                        {' '}
                        · {option.meta}
                      </span>
                    ) : null}
                  </span>
                  {option.detail && (
                    <span className="block text-[12px] text-ink-secondary leading-[1.4] mt-0.5">
                      {option.detail}
                    </span>
                  )}
                </span>
                <Check
                  className={`h-4 w-4 shrink-0 text-accent transition-opacity duration-150 ${
                    isSelected ? 'opacity-100' : 'opacity-0'
                  }`}
                  strokeWidth={1.7}
                  aria-hidden={!isSelected}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
