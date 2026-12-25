import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  summary,
  defaultOpen = false,
  indent = true,
  children,
  className = '',
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`rounded-[12px] border border-line bg-card ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors duration-150 hover:bg-subtle/60 rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold text-ink leading-[1.4]">{title}</div>
          {summary && (
            <div className="text-[12px] text-ink-muted leading-[1.4] mt-0.5">{summary}</div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-ink-secondary transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      <div
        className="collapsible-grid"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          opacity: open ? 1 : 0,
        }}
      >
        <div className="overflow-hidden">
          <div className="px-3.5 pb-3.5 pt-1">
            <div className={indent ? 'ml-1.5 pl-3 border-l border-line-strong space-y-2.5' : 'space-y-2.5'}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
