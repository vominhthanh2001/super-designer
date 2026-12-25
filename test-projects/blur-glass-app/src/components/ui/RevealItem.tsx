import React, { useEffect, useRef, useState } from 'react';

export interface RevealItemProps {
  index?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Staggered object-level entrance (index * 45ms, capped 240ms) governed by `--ease-style`.
 * Triggered once when entering the viewport; respects `prefers-reduced-motion`.
 */
export function RevealItem({ index = 0, className = '', children }: RevealItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '0px 0px 48px 0px', threshold: 0.01 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [visible]);

  const delayMs = Math.min(index * 45, 240);
  return (
    <div
      ref={ref}
      className={[visible ? 'anim-item-enter' : 'opacity-0', className].join(' ')}
      style={visible && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
