import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from './cn';

export interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
  children: React.ReactNode;
}

export function Collapsible({
  title,
  meta,
  defaultOpen = false,
  indent = true,
  tone = 'light',
  className,
  children,
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'w-full min-h-[44px] py-2 flex items-center justify-between gap-3 text-left transition-colors duration-150 rounded-[6px] leading-[1.4]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
          tone === 'dark'
            ? 'text-ink-on-dark-muted hover:text-ink-on-dark'
            : 'text-ink-secondary hover:text-ink',
        )}
      >
        <span className="text-xs sm:text-[13px] font-medium leading-[1.4]">{title}</span>
        <span className="inline-flex items-center gap-2 shrink-0">
          {meta && <span className="font-mono text-[11px] tabular-nums">{meta}</span>}
          <ChevronDown
            className={cn('h-4 w-4 transition-transform duration-200 ease-out', open && 'rotate-180')}
            aria-hidden="true"
          />
        </span>
      </button>

      <div id={contentId} data-open={open} className="collapsible-grid">
        <div className="overflow-hidden">
          <div
            className={cn(
              'pt-2 pb-1.5',
              indent && (tone === 'dark' ? 'ml-2 pl-3.5 border-l border-obsidian-line' : 'ml-2 pl-3.5 border-l border-line'),
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
