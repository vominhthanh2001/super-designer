import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  indent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Collapsible({
  title,
  meta,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  className = '',
  children,
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`border-t border-hairline ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 py-2.5 min-h-[44px] sm:min-h-[38px] text-left leading-[1.4] touch-manipulation group"
      >
        <span className="flex items-baseline gap-2 min-w-0">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary group-hover:text-ink transition-colors truncate leading-[1.4]">
            {title}
          </span>
          {meta ? (
            <span className="text-xs font-mono text-ink-muted tabular-nums shrink-0 leading-[1.4]">
              {meta}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={[
            'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
            isOpen ? 'rotate-180 text-forest' : '',
          ].join(' ')}
          aria-hidden="true"
        />
      </button>

      <div className="ag-collapsible" data-open={isOpen ? 'true' : 'false'}>
        <div className="ag-collapsible-inner">
          <div className={indent ? 'ml-2 pl-3.5 border-l border-hairline pb-3' : 'pb-3'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
