import { useEffect } from 'react';

const SCROLL_CANCEL_KEYS = new Set([
  ' ',
  'Spacebar',
  'PageUp',
  'PageDown',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

/**
 * Hardened desktop inertial wheel smoother (industrial-mechanical damping).
 * - Immediately cancels rAF on pointerdown (scrollbar drag / canvas), touchstart,
 *   navigation keydown, hashchange, and when |target - current| < 0.5px (0 idle CPU).
 * - Explicitly uses behavior: 'instant' so CSS scroll-behavior never fights rAF ticks.
 * - Completely bypasses Three.js <canvas>, Ctrl+wheel zoom, trackpad micro-deltas,
 *   nested scrollable regions, open modal scroll locks, and prefers-reduced-motion.
 */
export function useSmoothScroll(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarse) return;

    let rafId: number | null = null;
    let target = el.scrollTop;
    let current = el.scrollTop;

    const cancelRaf = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      target = el.scrollTop;
      current = el.scrollTop;
    };

    const step = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.5) {
        current = target;
        el.scrollTo({ top: target, behavior: 'instant' as ScrollBehavior });
        rafId = null;
        return;
      }
      // Weighted mechanical detent damping (zero bounce)
      current += diff * 0.16;
      el.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || document.body.style.overflow === 'hidden') return;
      const targetNode = e.target as HTMLElement | null;
      // Never hijack Three.js WebGL OrbitControls wheel zoom
      if (targetNode?.closest('canvas')) {
        cancelRaf();
        return;
      }
      // Ignore small trackpad micro-deltas that already carry native OS inertia
      if (Math.abs(e.deltaY) < 4) return;
      // Let nested scrollable containers with remaining scroll room handle wheel natively
      const innerScroll = targetNode?.closest('.overscroll-contain-sheet') as HTMLElement | null;
      if (innerScroll && innerScroll !== el && innerScroll.scrollHeight > innerScroll.clientHeight) {
        return;
      }

      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (rafId === null) {
        current = el.scrollTop;
        target = el.scrollTop;
      }
      target = Math.max(0, Math.min(maxScroll, target + e.deltaY * 0.9));
      if (rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (SCROLL_CANCEL_KEYS.has(e.key)) cancelRaf();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', cancelRaf, { passive: true });
    el.addEventListener('touchstart', cancelRaf, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', cancelRaf, { passive: true });

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', cancelRaf);
      el.removeEventListener('touchstart', cancelRaf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', cancelRaf);
      cancelRaf();
    };
  }, [containerRef]);
}
