import React from 'react';

export interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}

/** Keyed GPU fade + subtle 6px vertical lift (190ms) preventing abrupt 0ms view/tab snaps. */
export function PageTransition({ transitionKey, children, className = '' }: PageTransitionProps) {
  return (
    <div key={transitionKey} className={`anim-page-in ${className}`}>
      {children}
    </div>
  );
}
