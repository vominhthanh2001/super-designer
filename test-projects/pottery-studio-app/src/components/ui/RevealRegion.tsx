import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade' | 'curtain';

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-active-top',
  'from-left': 'reveal-active-left',
  'from-right': 'reveal-active-right',
  'from-bottom': 'reveal-active-bottom',
  fade: 'reveal-active-fade',
  curtain: 'reveal-active-curtain',
};

function useInViewOnce(immediate: boolean): [React.RefObject<HTMLDivElement>, boolean] {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || visible) return;
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [immediate, visible]);

  return [ref, visible];
}

interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Zone-level directional reveal obeying the locked architectural-editorial archetype.
 * Uses animation-fill-mode: backwards so settled elements rest at transform: none.
 */
export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  immediate = false,
  className = '',
  children,
}: RevealRegionProps) {
  const [ref, visible] = useInViewOnce(immediate);

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`${visible ? DIRECTION_CLASS[direction] : 'reveal-hidden'} ${className}`}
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

/**
 * Object-level staggered card/item reveal (delay = min(index * 45ms, 240ms))
 * so product grids and workshop schedules enter smoothly on viewport entry & filter changes.
 */
export function RevealItem({ index, className = '', children }: RevealItemProps) {
  const [ref, visible] = useInViewOnce(false);
  const delay = Math.min(index * 45, 240);

  return (
    <div
      ref={ref}
      style={visible ? { animationDelay: `${delay}ms` } : undefined}
      className={`${visible ? 'item-enter' : 'reveal-hidden'} ${className}`}
    >
      {children}
    </div>
  );
}
