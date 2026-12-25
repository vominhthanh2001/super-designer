import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection =
  | 'from-top'
  | 'from-left'
  | 'from-right'
  | 'from-bottom'
  | 'fade'
  | 'curtain';

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
  curtain: 'reveal-curtain',
};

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
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '80px 0px 40px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, visible]);

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`${visible ? DIRECTION_CLASS[direction] : 'reveal-hidden'} ${className}`}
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
