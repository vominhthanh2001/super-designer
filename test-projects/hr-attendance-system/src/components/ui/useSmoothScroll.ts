import { useEffect } from 'react';

function canScrollInDirection(el: EventTarget | null, deltaY: number): boolean {
  let node = el instanceof HTMLElement ? el : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.hasAttribute('data-lenis-prevent')) return true;
    const style = getComputedStyle(node);
    const scrollable = /(auto|scroll)/.test(style.overflowY);
    if (scrollable && node.scrollHeight > node.clientHeight + 2) {
      if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && node.scrollTop > 1) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Lightweight desktop inertial wheel scroll (stops rAF immediately at < 0.5px
 * so idle CPU and idle animations stay strictly 0). Bypasses touch/trackpad,
 * Ctrl+wheel zoom, nested scrollable containers, modal locks, and reduced-motion.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    let target = window.scrollY;
    let current = window.scrollY;
    let rafId: number | null = null;

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.5) {
        current = target;
        window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
        rafId = null;
        return;
      }
      current += diff * 0.13;
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden') return;
      // Ignore small high-frequency trackpad deltas so native momentum wins
      if (Math.abs(e.deltaY) < 28 && e.deltaMode === 0) return;
      if (canScrollInDirection(e.target, e.deltaY)) return;

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (rafId === null) {
        current = window.scrollY;
        target = window.scrollY;
      }
      target = Math.max(0, Math.min(maxScroll, target + e.deltaY));
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

    const cancelScroll = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      current = window.scrollY;
      target = window.scrollY;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) cancelScroll();
    };

    const onScrollSync = () => {
      if (rafId === null) {
        current = window.scrollY;
        target = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScrollSync, { passive: true });
    window.addEventListener('pointerdown', cancelScroll, { passive: true });
    window.addEventListener('touchstart', cancelScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', cancelScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScrollSync);
      window.removeEventListener('pointerdown', cancelScroll);
      window.removeEventListener('touchstart', cancelScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', cancelScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);
}
