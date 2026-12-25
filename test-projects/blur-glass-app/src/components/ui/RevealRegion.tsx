import React from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

export interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'anim-reveal-top',
  'from-left': 'anim-reveal-left',
  'from-right': 'anim-reveal-right',
  'from-bottom': 'anim-reveal-bottom',
  fade: 'anim-reveal-fade',
};

/** Region-specific GPU entrance using `backwards` fill-mode so settled elements keep `transform: none`. */
export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  className = '',
  children,
}: RevealRegionProps) {
  return (
    <div
      className={`${DIRECTION_CLASS[direction]} ${className}`}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
