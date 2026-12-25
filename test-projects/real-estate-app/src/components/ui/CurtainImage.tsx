import React, { useEffect, useRef, useState } from 'react';

export interface CurtainImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  eager?: boolean;
  wrapperClassName?: string;
}

/**
 * Scroll #10: Clip-Path Curtain Scroll Unveil with IntersectionObserver fallback.
 * Above-the-fold eager images render immediately revealed so LCP is never delayed.
 */
export function CurtainImage({
  eager = false,
  wrapperClassName = '',
  className = '',
  ...props
}: CurtainImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(eager);

  useEffect(() => {
    if (eager || revealed) return;
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: '80px 0px', threshold: 0.08 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [eager, revealed]);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      className={`curtain-unveil h-full w-full ${wrapperClassName}`}
    >
      <img
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
        {...props}
      />
    </div>
  );
}
