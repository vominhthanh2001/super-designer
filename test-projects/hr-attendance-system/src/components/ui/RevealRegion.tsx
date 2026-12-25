import React from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

const DIR_CLASS: Record<RevealDirection, string> = {
  'from-top': 'animate-reveal-top',
  'from-left': 'animate-reveal-left',
  'from-right': 'animate-reveal-right',
  'from-bottom': 'animate-reveal-bottom',
  fade: 'animate-reveal-fade',
};

interface RevealRegionProps {
  direction: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Region-specific directional GPU entrance (always fill-mode: backwards
 * so settled transform resolves to none and never traps position: fixed).
 */
export const RevealRegion: React.FC<RevealRegionProps> = ({
  direction,
  delayMs = 0,
  className = '',
  children,
}) => (
  <div
    className={`${DIR_CLASS[direction]} ${className}`}
    style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
  >
    {children}
  </div>
);
