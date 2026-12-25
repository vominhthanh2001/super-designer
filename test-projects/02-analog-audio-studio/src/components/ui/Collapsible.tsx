import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  children: ReactNode;
  className?: string;
}

export function Collapsible({
  title,
  meta,
  defaultOpen = false,
  indent = true,
  children,
  className = '',
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={`border-t border-[rgba(255,255,255,0.08)] ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[44px] py-2.5 flex items-center justify-between gap-3 text-left leading-[1.4] text-ink-primary hover:text-tube-bright transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
      >
        <span className="flex items-baseline gap-2.5 min-w-0">
          <span className="text-sm font-medium text-ink-primary">{title}</span>
          {meta && (
            <span className="font-mono text-[11px] text-ink-muted tracking-[0.04em]">
              {meta}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-ink-muted transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-180 text-tube-bright' : ''
          }`}
          strokeWidth={1.4}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </button>

      <div id={contentId} className="collapsible-grid" data-open={open}>
        <div className="overflow-hidden">
          <div
            className={`pb-3.5 pt-1 text-sm text-ink-secondary leading-[1.6] ${
              indent ? 'ml-2.5 pl-3.5 border-l border-[rgba(255,255,255,0.12)]' : ''
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
