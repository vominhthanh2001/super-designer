import React from 'react';

export type RevealDirection =
  | 'from-top'
  | 'from-bottom'
  | 'from-left'
  | 'from-right'
  | 'fade'
  | 'scale';

export interface RevealRegionProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: RevealDirection;
  delayMs?: number;
}

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-bottom': 'reveal-from-bottom',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  fade: 'reveal-fade',
  scale: 'reveal-scale',
};

export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  className = '',
  style,
  children,
  ...rest
}: RevealRegionProps) {
  return (
    <div
      className={`${DIRECTION_CLASS[direction]} ${className}`}
      style={delayMs > 0 ? { ...style, animationDelay: `${delayMs}ms` } : style}
      {...rest}
    >
      {children}
    </div>
  );
}
