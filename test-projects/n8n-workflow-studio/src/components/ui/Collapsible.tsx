import React, { useId, useState } from 'react';
import { ChevronRight } from 'lucide-react';

export interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Collapsible({
  title,
  meta,
  defaultOpen = true,
  indent = true,
  children,
  className = '',
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-2 py-2 min-h-[44px] sm:min-h-[34px] rounded-md text-left hover:bg-elevated transition-colors duration-150 ease-micro"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <ChevronRight
            className={[
              'w-3.5 h-3.5 text-ink-subtle shrink-0 transition-transform duration-200 ease-micro',
              open ? 'rotate-90 text-ink-muted' : 'rotate-0',
            ].join(' ')}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-ink-muted leading-[1.4] truncate">
            {title}
          </span>
        </span>
        {meta && (
          <span className="font-mono text-[11px] tabular-nums text-ink-subtle shrink-0">
            {meta}
          </span>
        )}
      </button>

      <div
        id={contentId}
        aria-hidden={!open}
        className={[
          'grid transition-[grid-template-rows,opacity,visibility] duration-[180ms] ease-enter',
          open
            ? 'grid-rows-[1fr] opacity-100 visible'
            : 'grid-rows-[0fr] opacity-0 invisible pointer-events-none',
        ].join(' ')}
      >
        <div className="overflow-hidden">
          <div
            className={
              indent
                ? 'ml-2.5 pl-3.5 border-l border-line py-1 space-y-1'
                : 'py-1 space-y-1'
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
