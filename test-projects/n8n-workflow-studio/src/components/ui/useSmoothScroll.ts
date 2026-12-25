import { RefObject, useEffect } from 'react';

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
 * Lightweight desktop inertial wheel smoother.
 * Stops its rAF loop immediately once delta < 0.5px -> 0 idle CPU / 0 idle animations.
 * Immediately cancels on pointerdown, touchstart, hashchange, and scroll keys.
 * Bypasses touch/trackpad, Ctrl+wheel zoom, [data-lenis-prevent] canvas zones,
 * nested scrollable containers, open modals, and prefers-reduced-motion.
 */
export function useSmoothScroll(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    let current = el.scrollTop;
    let target = el.scrollTop;
    let rafId: number | null = null;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const syncAndCancel = () => {
      if (rafId !== null) {
        stopLoop();
        current = el.scrollTop;
        target = el.scrollTop;
      }
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.5) {
        el.scrollTo({ top: target, behavior: 'instant' as ScrollBehavior });
        current = target;
        stopLoop();
        return;
      }
      current += diff * 0.14;
      el.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(tick);
    };

    const hasInnerScroll = (node: EventTarget | null, deltaY: number): boolean => {
      let cur = node instanceof HTMLElement ? node : null;
      while (cur && cur !== el) {
        if (cur.hasAttribute('data-lenis-prevent')) return true;
        const s = window.getComputedStyle(cur);
        if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 1) {
          const atTop = cur.scrollTop <= 0;
          const atBottom = cur.scrollTop + cur.clientHeight >= cur.scrollHeight - 1;
          if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
        }
        cur = cur.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (el.hasAttribute('data-lenis-prevent')) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.body.dataset.scrollLock === 'true') return;
      // Only smooth discrete mouse wheel clicks, let smooth trackpad gestures pass through
      if (Math.abs(e.deltaY) < 40 && e.deltaMode === 0) return;
      if (hasInnerScroll(e.target, e.deltaY)) return;

      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (rafId === null) {
        current = el.scrollTop;
        target = el.scrollTop;
      }
      target = Math.max(0, Math.min(maxScroll, target + e.deltaY));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        current = el.scrollTop;
        target = el.scrollTop;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (SCROLL_CANCEL_KEYS.has(e.key)) syncAndCancel();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', syncAndCancel, { passive: true });
    window.addEventListener('touchstart', syncAndCancel, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', syncAndCancel, { passive: true });

    return () => {
      stopLoop();
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', syncAndCancel);
      window.removeEventListener('touchstart', syncAndCancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', syncAndCancel);
    };
  }, [containerRef]);
}
