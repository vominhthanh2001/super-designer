import React from 'react';

export interface CollapsibleProps {
  open: boolean;
  /** Structural left indentation under parent headings (ml-2.5 pl-3.5 border-l border-line) */
  indent?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Collapsible({
  open,
  indent = false,
  className = '',
  children,
}: CollapsibleProps) {
  return (
    <div
      aria-hidden={!open}
      className={[
        'grid transition-[grid-template-rows,opacity] duration-150 ease-enter',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="overflow-hidden min-h-0">
        <div
          className={
            indent ? 'ml-2.5 pl-3.5 border-l border-line' : ''
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}
