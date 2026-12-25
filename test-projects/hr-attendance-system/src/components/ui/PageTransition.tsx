import React from 'react';

interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle opacity-only view transition (regions inside apply directional
 * RevealRegion motion so pages never rise uniformly from the bottom).
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  children,
  className = '',
}) => (
  <div key={transitionKey} className={`animate-page-enter ${className}`}>
    {children}
  </div>
);
