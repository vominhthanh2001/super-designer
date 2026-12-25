import React from 'react';

type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  className = '',
  children,
}: RevealRegionProps) {
  return (
    <div
      className={`reveal-${direction} ${className}`}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

interface RevealItemProps {
  index: number;
  className?: string;
  children: React.ReactNode;
}

export function RevealItem({ index, className = '', children }: RevealItemProps) {
  const delay = Math.min(index * 40, 240);
  return (
    <div className={`reveal-item ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
