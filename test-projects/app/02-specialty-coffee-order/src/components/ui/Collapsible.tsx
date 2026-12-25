import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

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
        className="w-full min-h-[44px] py-2 px-1 flex items-center justify-between gap-3 text-left rounded-lg transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <span className="min-w-0">
          <span className="block text-[14px] font-medium text-ink leading-[1.45]">{title}</span>
          {meta && (
            <span className="block text-[12px] text-ink-secondary font-mono tabular-nums leading-[1.4]">
              {meta}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.5}
        />
      </button>

      <div
        id={contentId}
        aria-hidden={!open}
        className={`ed-collapsible-grid ${
          open ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'
        }`}
      >
        <div className="overflow-hidden">
          <div className={indent ? 'ml-2.5 pl-3.5 border-l border-line py-2' : 'py-2'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
