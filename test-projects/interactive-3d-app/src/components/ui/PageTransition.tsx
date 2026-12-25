import React from 'react';

export interface PageTransitionProps {
  transitionKey: string;
  className?: string;
  children: React.ReactNode;
}

export function PageTransition({ transitionKey, className = '', children }: PageTransitionProps) {
  return (
    <div key={transitionKey} className={`anim-page-enter ${className}`}>
      {children}
    </div>
  );
}
