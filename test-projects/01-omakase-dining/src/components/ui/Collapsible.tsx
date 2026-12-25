import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: string;
  meta?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  meta,
  defaultOpen = false,
  indent = true,
  children,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={`border-t border-hairline ${className}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full min-h-[44px] py-3 flex items-center justify-between gap-4 text-left focus-editorial group"
      >
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="text-sm font-medium text-ink-primary leading-[1.42] group-hover:text-lacquer transition-colors duration-150">
            {title}
          </span>
          {meta && (
            <span className="font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
              {meta}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-lacquer' : ''
          }`}
          strokeWidth={1.35}
          aria-hidden="true"
        />
      </button>

      <div id={contentId} className="collapsible-body" data-open={isOpen ? 'true' : 'false'}>
        <div className="overflow-hidden">
          <div
            className={[
              'pb-4 text-sm text-ink-secondary leading-[1.6]',
              indent ? 'ml-2 pl-3.5 border-l border-hairline' : '',
            ].join(' ')}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
