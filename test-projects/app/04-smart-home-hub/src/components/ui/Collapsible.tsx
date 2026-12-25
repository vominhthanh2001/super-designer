import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: React.ReactNode;
  trailing?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  indent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  title,
  trailing,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  className = '',
  children,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;
  const contentId = useId();

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="flex w-full min-h-[48px] items-center justify-between gap-2 rounded-xl px-2 py-2 text-left transition-colors duration-150 hover:bg-surface/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="flex min-w-0 items-center gap-2">
          <ChevronDown
            strokeWidth={1.5}
            className={`h-4 w-4 shrink-0 text-ink-2 transition-transform duration-200 ${
              isOpen ? 'rotate-0' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
          <span className="truncate text-[14px] font-semibold leading-[1.4] text-ink">
            {title}
          </span>
        </div>
        {trailing && (
          <div className="shrink-0 font-mono text-[12px] leading-[1.4] tabular-nums text-ink-2">
            {trailing}
          </div>
        )}
      </button>
      <div
        id={contentId}
        className="collapsible-grid"
        style={{
          gridTemplateRows: isOpen ? '1fr' : '0fr',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="overflow-hidden">
          <div className={indent ? 'ml-2.5 pl-3 border-l border-line pt-1.5 pb-1' : 'pt-1.5 pb-1'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
