import React from 'react';
import { cn } from './cn';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

export interface RevealRegionProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: RevealDirection;
  delayMs?: number;
  regionKey?: string | number;
}

const directionClass: Record<RevealDirection, string> = {
  'from-top': 'reveal-top',
  'from-left': 'reveal-left',
  'from-right': 'reveal-right',
  'from-bottom': 'reveal-bottom',
  fade: 'reveal-fade',
};

export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  regionKey,
  className,
  style,
  children,
  ...props
}: RevealRegionProps) {
  return (
    <div
      key={regionKey}
      className={cn(directionClass[direction], className)}
      style={delayMs > 0 ? { ...style, animationDelay: `${delayMs}ms` } : style}
      {...props}
    >
      {children}
    </div>
  );
}
