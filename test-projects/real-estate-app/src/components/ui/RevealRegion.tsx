import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection = 'from-top' | 'from-left' | 'from-right' | 'from-bottom' | 'fade';

export interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

const dirClass: Record<RevealDirection, string> = {
  'from-top': 'anim-rev-top',
  'from-left': 'anim-rev-left',
  'from-right': 'anim-rev-right',
  'from-bottom': 'anim-rev-bottom',
  fade: 'anim-rev-fade',
};

export function RevealRegion({
  direction = 'fade',
  delayMs = 0,
  className = '',
  children,
}: RevealRegionProps) {
  return (
    <div
      className={`${dirClass[direction]} ${className}`}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export interface RevealItemProps {
  index: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Staggered card entrance choreography obeying the unified editorial ease.
 * First 4 items animate immediately on mount; subsequent cards reveal via IntersectionObserver
 * plus a self-removing scroll check so jumped-over cards above the fold never stay hidden.
 */
export function RevealItem({ index, className = '', children }: RevealItemProps) {
  const aboveFold = index < 4;
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(
    () => aboveFold || typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;

    let rafId = 0;
    const reveal = () => {
      setRevealed(true);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };

    const checkPosition = () => {
      rafId = 0;
      if (node.getBoundingClientRect().top <= window.innerHeight + 60) reveal();
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(checkPosition);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { rootMargin: '60px 0px', threshold: 0.05 },
    );

    observer.observe(node);
    window.addEventListener('scroll', onScroll, { passive: true });
    checkPosition();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [revealed]);

  const delayMs = aboveFold ? Math.min(index * 45, 180) : Math.min((index % 4) * 40, 120);

  if (aboveFold) {
    return (
      <div
        className={`anim-rev-bottom ${className}`}
        style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      className={`reveal-item ${className}`}
      style={revealed && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
