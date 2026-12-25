import { useEffect, useRef, useState, type ReactNode } from 'react';

export type RevealDirection =
  | 'from-top'
  | 'from-left'
  | 'from-right'
  | 'from-bottom'
  | 'fade';

interface RevealRegionProps {
  direction?: RevealDirection;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
  children: ReactNode;
}

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  'from-top': 'reveal-from-top',
  'from-left': 'reveal-from-left',
  'from-right': 'reveal-from-right',
  'from-bottom': 'reveal-from-bottom',
  fade: 'reveal-fade',
};

export function RevealRegion({
  direction = 'from-bottom',
  delayMs = 0,
  immediate = false,
  className = '',
  children,
}: RevealRegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(immediate);

  useEffect(() => {
    if (immediate || revealed) return;
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, revealed]);

  return (
    <div
      ref={ref}
      className={`${revealed ? DIRECTION_CLASS[direction] : 'reveal-pending'} ${className}`}
      style={revealed && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

interface RevealItemProps {
  index: number;
  className?: string;
  children: ReactNode;
}

export function RevealItem({ index, className = '', children }: RevealItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed]);

  const delay = Math.min(index * 45, 240);

  return (
    <div
      ref={ref}
      className={`${revealed ? 'reveal-item-active' : 'reveal-pending'} ${className}`}
      style={revealed && delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
