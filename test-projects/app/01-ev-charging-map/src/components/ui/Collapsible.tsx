import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  trigger: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  indent?: boolean;
  className?: string;
  triggerClassName?: string;
}

export function Collapsible({
  trigger,
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  indent = true,
  className = '',
  triggerClassName = '',
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const contentId = useId();

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const toggle = () => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={toggle}
        className={[
          'w-full min-h-[44px] py-2 flex items-center justify-between gap-2 text-left',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-lg',
          triggerClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="flex-1 min-w-0">{trigger}</div>
        <ChevronDown
          className={[
            'w-4 h-4 shrink-0 text-ink-subtle transition-transform duration-200',
            isOpen ? 'rotate-180' : 'rotate-0',
          ].join(' ')}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      <div id={contentId} data-open={isOpen} className="collapsible-grid">
        <div className="overflow-hidden">
          <div className={indent ? 'ml-2 pl-3.5 border-l border-line pb-2 pt-1' : 'pb-2 pt-1'}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
