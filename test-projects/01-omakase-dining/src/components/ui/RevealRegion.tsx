import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection =
  | 'from-top'
  | 'from-left'
  | 'from-right'
  | 'from-bottom'
  | 'fade'
  | 'curtain';

interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const RevealRegion: React.FC<RevealRegionProps> = ({
  direction = 'fade',
  delayMs = 0,
  immediate = false,
  className = '',
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setShown(true);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      data-dir={direction}
      style={shown && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`${shown ? 'reveal-active' : 'reveal-pending'} ${className}`}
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
  const delayMs = Math.min(index * 45, 240);
  return (
    <RevealRegion direction={direction} delayMs={delayMs} className={className}>
      {children}
    </RevealRegion>
  );
};
