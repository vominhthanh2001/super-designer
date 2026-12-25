import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  triggerLabel: string;
  triggerMeta?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  indent?: boolean;
  className?: string;
  triggerClassName?: string;
  children: React.ReactNode;
}

export const Collapsible: React.FC<CollapsibleProps> = ({
  triggerLabel,
  triggerMeta,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  className = '',
  triggerClassName = '',
  children,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const panelId = useId();

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        className={`flex min-h-[44px] sm:min-h-[36px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-medium leading-[1.42] text-ink-primary hover:text-laterite transition-colors duration-150 ${triggerClassName}`}
      >
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span>{triggerLabel}</span>
          {triggerMeta && (
            <span className="tabular-mono text-xs font-normal text-ink-secondary leading-[1.4]">
              {triggerMeta}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-laterite' : 'rotate-0'
          }`}
          strokeWidth={1.45}
          aria-hidden="true"
        />
      </button>

      <div id={panelId} className="collapsible-grid" data-open={isOpen ? 'true' : 'false'}>
        <div className="overflow-hidden">
          <div
            className={
              indent
                ? 'ml-2.5 pl-4 border-l border-hairline pt-2 pb-3'
                : 'pt-2 pb-3'
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
