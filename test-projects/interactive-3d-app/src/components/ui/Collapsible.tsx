import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CollapsibleProps {
  title: string;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  indent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Collapsible({
  title,
  meta,
  icon,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  className = '',
  children,
}: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = typeof controlledOpen === 'boolean';
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const toggle = () => {
    const next = !open;
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <section className={`border-b border-studio-border pb-3 ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className="flex w-full min-h-[44px] sm:min-h-[36px] items-center justify-between gap-2 py-1.5 text-left leading-[1.4] transition-colors duration-150 ease-micro hover:text-ink-primary"
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon}
          <span className="truncate text-xs font-semibold uppercase tracking-wide leading-[1.4] text-ink-primary">
            {title}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {meta}
          <ChevronDown
            className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ease-micro ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="collapsible-grid" data-open={open}>
        <div className="collapsible-inner">
          <div
            className={`pt-2 ${
              indent ? 'ml-1.5 border-l border-studio-border/80 pl-3.5' : ''
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
