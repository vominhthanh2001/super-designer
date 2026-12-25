import React, { useId, useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  meta,
  defaultOpen = false,
  indent = true,
  className = '',
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] sm:min-h-[36px] w-full items-center justify-between gap-2 py-1.5 text-left transition-colors duration-150 hover:text-clinical-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 rounded-[4px]"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <ChevronRight
            className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${
              open ? 'rotate-90 text-clinical' : 'rotate-0'
            }`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="text-[13px] font-semibold leading-[1.4] text-ink-primary truncate">
            {title}
          </span>
        </span>
        {meta && (
          <span className="tabular-mono text-xs text-ink-muted shrink-0 leading-[1.4]">
            {meta}
          </span>
        )}
      </button>

      <div id={contentId} className="collapsible-grid" data-open={open}>
        <div className="overflow-hidden">
          <div className={indent ? 'ml-2 pl-3.5 border-l border-line pt-1 pb-2' : 'pt-1 pb-2'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
