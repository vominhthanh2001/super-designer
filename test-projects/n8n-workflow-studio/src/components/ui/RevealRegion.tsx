import React from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

export interface RevealRegionProps extends React.HTMLAttributes<HTMLDivElement> {
  direction: RevealDirection;
  delayMs?: number;
  children: React.ReactNode;
}

const DIR_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
};

export const RevealRegion = React.forwardRef<HTMLDivElement, RevealRegionProps>(
  ({ direction, delayMs = 0, className = '', style, children, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={`${DIR_CLASS[direction]} ${className}`.trim()}
        style={{
          animationDelay: delayMs > 0 ? `${delayMs}ms` : undefined,
          ...style,
        }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

RevealRegion.displayName = 'RevealRegion';
