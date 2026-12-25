import React from 'react';

interface CollapsibleProps {
  open: boolean;
  indent?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Smooth disclosure transition via CSS Grid (0fr <-> 1fr) + opacity,
 * with optional left structural indentation for grouped child hierarchies.
 */
export const Collapsible: React.FC<CollapsibleProps> = ({
  open,
  indent = false,
  children,
  className = '',
}) => (
  <div
    data-open={open ? 'true' : 'false'}
    aria-hidden={!open}
    className={`collapsible-grid ${className}`}
  >
    <div className={`collapsible-inner ${indent ? 'ml-3 border-l border-line pl-3.5' : ''}`}>
      {children}
    </div>
  </div>
);
