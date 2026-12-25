import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: React.ReactNode;
  meta?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  indent?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Smooth CSS Grid 0fr -> 1fr Collapsible with optional structural left indentation
 * so nested details read clearly beneath parent headings without nested card boxes.
 */
export function Collapsible({
  title,
  meta,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  children,
  className = '',
}: CollapsibleProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? innerOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`border-b border-line ${className}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className="flex min-h-[48px] w-full items-center justify-between gap-4 py-3 text-left text-sm font-medium leading-[1.45] text-ink hover:text-kiln transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 rounded-sm touch-manipulation"
      >
        <span className="flex-1 min-w-0">{title}</span>
        <span className="inline-flex items-center gap-3 shrink-0">
          {meta && <span className="text-xs font-mono text-ink-muted tabular-nums">{meta}</span>}
          <ChevronDown
            className={`w-4 h-4 text-ink-muted transition-transform duration-200 ease-[var(--ease-style)] ${
              isOpen ? 'rotate-180 text-kiln' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="collapsible-grid" data-open={isOpen ? 'true' : 'false'}>
        <div className="overflow-hidden">
          <div
            className={[
              'pb-4 pt-1 text-sm leading-[1.6] text-ink-secondary',
              indent ? 'ml-2 pl-4 border-l border-line-strong/80' : '',
            ].join(' ')}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
