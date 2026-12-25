import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
};

interface RevealRegionProps {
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

interface RevealItemProps {
  index: number;
  direction?: RevealDirection;
  className?: string;
  children: React.ReactNode;
}

export const RevealItem: React.FC<RevealItemProps> = ({
  index,
  direction = 'from-bottom',
  className = '',
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(index < 6);

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '40px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  const delay = Math.min(index * 45, 240);

  return (
    <div
      ref={ref}
      className={`${shown ? DIRECTION_CLASS[direction] : 'opacity-0'} ${className}`}
      style={shown && delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};
