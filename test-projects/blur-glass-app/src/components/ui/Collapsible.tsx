import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  indent?: boolean;
  trailing?: React.ReactNode;
}

/** Smooth CSS Grid row disclosure (`0fr -> 1fr` + opacity) with chevron rotation & optional child indent. */
export function Collapsible({
  title,
  meta,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  indent = false,
  trailing,
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const contentId = useId();
  const isOpen = controlledOpen ?? internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={className}>
      <div className={`flex items-center justify-between gap-2 ${headerClassName}`}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={toggle}
          className="flex flex-1 min-w-0 items-center gap-2 min-h-[44px] sm:min-h-[30px] text-left focus-ring rounded-input touch-manipulation group"
        >
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:text-[var(--ink-primary)]"
            style={{ transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)' }}
          />
          <span className="truncate text-xs font-semibold text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]">
            {title}
          </span>
          {meta && (
            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)] shrink-0">
              {meta}
            </span>
          )}
        </button>
        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>

      <div id={contentId} data-open={isOpen} className="luma-collapsible-grid">
        <div className="overflow-hidden">
          <div
            className={[
              indent ? 'ml-2.5 pl-3.5 border-l border-[var(--border-hairline)]' : '',
              bodyClassName,
            ].join(' ')}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
