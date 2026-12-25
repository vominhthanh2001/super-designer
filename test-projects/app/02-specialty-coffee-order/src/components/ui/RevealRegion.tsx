import React from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
};

export const RevealRegion: React.FC<RevealRegionProps> = ({
  direction = 'fade',
  delayMs = 0,
  className = '',
  children,
}) => {
  return (
    <div
      className={`${DIRECTION_CLASS[direction]} ${className}`}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
};

interface RevealItemProps {
  index: number;
  className?: string;
  children: React.ReactNode;
}

export const RevealItem: React.FC<RevealItemProps> = ({ index, className = '', children }) => {
  const delay = Math.min(index * 45, 240);
  return (
    <div
      className={`reveal-item ${className}`}
      style={delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};
