import React from 'react';
import { cn } from './cn';

export interface PageTransitionProps {
  transitionKey: string | number;
  className?: string;
  children: React.ReactNode;
}

export function PageTransition({ transitionKey, className, children }: PageTransitionProps) {
  return (
    <div key={transitionKey} className={cn('stage-enter', className)}>
      {children}
    </div>
  );
}
