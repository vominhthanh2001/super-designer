import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection =
  | 'from-top'
  | 'from-left'
  | 'from-right'
  | 'from-bottom'
  | 'fade'
  | 'scan-x';

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
  'scan-x': 'reveal-scan-x',
};

export interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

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

export interface RevealItemProps {
  index: number;
  direction?: RevealDirection;
  className?: string;
  children: React.ReactNode;
}

/**
 * Viewport-triggered staggered object reveal (index * 45ms, capped 240ms).
 * Uses animation-fill-mode: backwards so settled nodes end with transform: none.
 */
export const RevealItem: React.FC<RevealItemProps> = ({
  index,
  direction = 'from-bottom',
  className = '',
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -24px 0px', threshold: 0.05 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const delayMs = Math.min(index * 45, 240);

  return (
    <div
      ref={ref}
      className={`${entered ? DIRECTION_CLASS[direction] : 'opacity-0'} ${className}`}
      style={entered && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
};
