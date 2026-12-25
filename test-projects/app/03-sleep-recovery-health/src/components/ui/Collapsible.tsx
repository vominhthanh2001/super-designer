import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleProps {
  title: string;
  trailing?: string;
  defaultOpen?: boolean;
  indent?: boolean;
  children: ReactNode;
}

export function Collapsible({
  title,
  trailing,
  defaultOpen = false,
  indent = true,
  children,
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="border-b border-line last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full min-h-[46px] items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-ink touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 rounded-lg"
      >
        <span className="text-[13.5px] font-medium leading-[1.4] text-ink">{title}</span>
        <span className="flex items-center gap-2 shrink-0">
          {trailing && (
            <span className="font-mono text-[12px] tabular-nums text-ink-3 leading-[1.4]">
              {trailing}
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-ink-3 transition-transform duration-200 ${
              open ? 'rotate-180' : 'rotate-0'
            }`}
            strokeWidth={1.45}
            aria-hidden="true"
          />
        </span>
      </button>

      <div id={panelId} className="collapsible-grid" data-open={open ? 'true' : 'false'}>
        <div className="overflow-hidden">
          <div
            className={
              indent
                ? 'ml-2 pl-3.5 pb-3.5 border-l border-line-strong text-[13px] leading-[1.55] text-ink-2'
                : 'pb-3.5 text-[13px] leading-[1.55] text-ink-2'
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
