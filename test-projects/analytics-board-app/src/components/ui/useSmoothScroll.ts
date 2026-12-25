import { useEffect } from 'react';

const CANCEL_KEYS = new Set([
  ' ',
  'Spacebar',
  'PageUp',
  'PageDown',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let el = target as HTMLElement | null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-scroll-contain')) return true;
    const s = getComputedStyle(el);
    const overflowY = s.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
      const atTop = el.scrollTop <= 0 && deltaY < 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
      if (!atTop && !atBottom) return true;
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Lightweight desktop inertial wheel smoother hardened for Chromium/WebKit.
 * Uses `{ behavior: 'instant' }` inside rAF, stops immediately when delta < 0.5px,
 * and cancels on pointerdown / navigation keydown / touchstart / hashchange.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    let rafId = 0;
    let current = window.scrollY;
    let target = window.scrollY;
    let expectedY = window.scrollY;
    let running = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
      current = window.scrollY;
      target = window.scrollY;
      expectedY = window.scrollY;
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.5) {
        current = target;
        expectedY = Math.round(current);
        window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
        running = false;
        rafId = 0;
        return;
      }
      current += diff * 0.16;
      expectedY = Math.round(current);
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (document.body.dataset.scrollLock === 'true') return;
      if (hasScrollableAncestor(e.target, e.deltaY)) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      if (!running) {
        current = window.scrollY;
        target = window.scrollY;
      }
      const step =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      target = Math.max(0, Math.min(maxScroll(), target + step));
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (CANCEL_KEYS.has(e.key)) stop();
    };

    const onScrollSync = () => {
      if (!running) {
        current = window.scrollY;
        target = window.scrollY;
      } else if (Math.abs(window.scrollY - expectedY) > 4) {
        // Yield immediately if scrollbar drag or programmatic scrollTo jumped elsewhere
        stop();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', stop, { passive: true });
    window.addEventListener('scroll', onScrollSync, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', stop);
      window.removeEventListener('scroll', onScrollSync);
      stop();
    };
  }, []);
}
