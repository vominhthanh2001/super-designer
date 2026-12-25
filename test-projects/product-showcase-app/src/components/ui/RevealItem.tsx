import React, { useEffect, useRef, useState } from 'react';
import { cn } from './cn';

export interface RevealItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  direction?: 'from-bottom' | 'from-left' | 'from-right' | 'fade';
}

const dirMap = {
  'from-bottom': 'reveal-bottom',
  'from-left': 'reveal-left',
  'from-right': 'reveal-right',
  fade: 'reveal-fade',
};

/**
 * Viewport-triggered staggered object entrance (index * 45ms, capped 240ms).
 * Never hides elements permanently on older browsers or reduced motion.
 */
export function RevealItem({
  index = 0,
  direction = 'from-bottom',
  className,
  style,
  children,
  ...props
}: RevealItemProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  const delayMs = Math.min(240, index * 45);

  return (
    <div
      ref={ref}
      className={cn(shown ? dirMap[direction] : 'opacity-90 translate-y-1.5', className)}
      style={shown && delayMs > 0 ? { ...style, animationDelay: `${delayMs}ms` } : style}
      {...props}
    >
      {children}
    </div>
  );
}
