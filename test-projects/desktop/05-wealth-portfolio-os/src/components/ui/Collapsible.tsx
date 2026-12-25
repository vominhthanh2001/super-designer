import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface CollapsibleProps {
  open: boolean;
  onToggle: () => void;
  header: React.ReactNode;
  children: React.ReactNode;
  indent?: boolean;
  className?: string;
  headerClassName?: string;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  open,
  onToggle,
  header,
  children,
  indent = true,
  className = '',
  headerClassName = '',
}) => {
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={[
          'group flex w-full min-h-[44px] sm:min-h-[38px] items-center gap-2 py-1.5 text-left',
          'transition-colors duration-150 hover:text-ink-primary',
          headerClassName,
        ].join(' ')}
      >
        <ChevronRight
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-90 text-brass' : 'rotate-0'
          }`}
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <div className="flex-1 min-w-0">{header}</div>
      </button>

      <div className="collapsible-grid" data-open={open}>
        <div className="overflow-hidden">
          <div className={indent ? 'ml-2 pl-3.5 border-l border-line pt-1 pb-2' : 'pt-1 pb-2'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
