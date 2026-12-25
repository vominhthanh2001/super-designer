import { useEffect } from 'react';

/**
 * Zero-dependency desktop inertial smooth wheel scroller & anchor glide.
 * Auto-bypasses reduced motion, touch devices, and inner scrollable containers.
 * Stops rAF immediately when delta < 0.5px so idle CPU = 0.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    let rafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        stopLoop();
        return;
      }
      currentY += diff * 0.16;
      window.scrollTo({ top: currentY, behavior: 'instant' });
      rafId = requestAnimationFrame(tick);
    };

    const canScrollInside = (el: HTMLElement | null, deltaY: number): boolean => {
      let node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        const s = getComputedStyle(node);
        const overflowY = s.overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) {
          const atTop = node.scrollTop <= 0 && deltaY < 0;
          const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
          if (!atTop && !atBottom) return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden') return;
      if (canScrollInside(e.target as HTMLElement | null, e.deltaY)) return;
      if (maxScroll() <= 2) return;

      e.preventDefault();
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + e.deltaY));
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const onPointerDown = () => stopLoop();

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      stopLoop();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);
}
