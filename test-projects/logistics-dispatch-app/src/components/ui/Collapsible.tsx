import React from 'react';

interface CollapsibleProps {
  open: boolean;
  children: React.ReactNode;
  indent?: boolean;
  className?: string;
}

export function Collapsible({ open, children, indent = false, className = '' }: CollapsibleProps) {
  return (
    <div className={`collapsible-grid ${className}`} data-open={open}>
      <div className="collapsible-inner">
        <div className={indent ? 'ml-2.5 pl-3.5 border-l border-line' : ''}>{children}</div>
      </div>
    </div>
  );
}
