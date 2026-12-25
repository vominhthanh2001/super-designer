import React from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

export interface RevealRegionProps {
  direction: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

const CLASS_MAP: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
};

export function RevealRegion({
  direction,
  delayMs = 0,
  className = '',
  children,
}: RevealRegionProps) {
  return (
    <div
      className={`${CLASS_MAP[direction]} ${className}`.trim()}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
