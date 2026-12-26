import { useEffect, useRef, useState } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothly rolls a numeric readout toward `target` via requestAnimationFrame.
 * Immediately snaps under `prefers-reduced-motion: reduce` or when `resetKey` changes.
 */
export function useRollingNumber(
  target: number,
  durationMs = 340,
  resetKey?: string
): number {
  const [display, setDisplay] = useState<number>(target);
  const displayRef = useRef<number>(target);
  const lastResetKeyRef = useRef<string | undefined>(resetKey);

  useEffect(() => {
    if (lastResetKeyRef.current !== resetKey) {
      lastResetKeyRef.current = resetKey;
      displayRef.current = target;
      setDisplay(target);
      return;
    }

    const from = displayRef.current;
    if (Math.abs(target - from) < 0.0005) {
      displayRef.current = target;
      setDisplay(target);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || durationMs <= 0) {
      displayRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const next = from + (target - from) * easeOutCubic(progress);
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        displayRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, resetKey]);

  return display;
}
