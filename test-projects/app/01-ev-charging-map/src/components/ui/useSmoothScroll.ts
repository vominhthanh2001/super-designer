import { useEffect, type RefObject } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Programmatic smooth glide (520ms eased rAF) using instant per-frame updates,
 * dispatching `super-designer:nav-scroll` so headers remain stably locked.
 */
export function smoothScrollTo(
  target: string | HTMLElement,
  container?: HTMLElement | null,
  offsetPx = 12,
): void {
  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;
  if (!el) return;

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startY = container ? container.scrollTop : window.scrollY;
  const endY = container
    ? Math.max(
        0,
        el.getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop -
          offsetPx,
      )
    : Math.max(0, el.getBoundingClientRect().top + window.scrollY - offsetPx);

  const applyScroll = (y: number) => {
    if (container) {
      container.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    }
  };

  if (reduced || Math.abs(endY - startY) < 1) {
    applyScroll(endY);
    return;
  }

  const duration = 520;
  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('pointerdown', cancel);
    window.removeEventListener('keydown', cancel);
    window.removeEventListener('touchstart', cancel);
  };

  window.addEventListener('pointerdown', cancel, { passive: true });
  window.addEventListener('keydown', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const nextY = startY + (endY - startY) * easeOutCubic(progress);
    applyScroll(nextY);
    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

/**
 * Lightweight desktop mouse-wheel inertial scroller + same-page anchor glide.
 * Auto-stops rAF when delta < 0.5px (0 idle CPU) and bypasses touch/reduced-motion.
 */
export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      if (window.history.pushState) {
        window.history.pushState(null, '', href);
      }
      smoothScrollTo(targetEl, containerRef?.current ?? null);
    };

    document.addEventListener('click', handleAnchorClick);

    if (reduced || coarse) {
      return () => document.removeEventListener('click', handleAnchorClick);
    }

    const scroller = containerRef?.current ?? null;
    const wheelHost: HTMLElement | Window = scroller ?? window;

    let currentY = scroller ? scroller.scrollTop : window.scrollY;
    let targetY = currentY;
    let rafId = 0;

    const maxScroll = () => {
      if (scroller) {
        return Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      }
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      currentY = scroller ? scroller.scrollTop : window.scrollY;
      targetY = currentY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        if (scroller) {
          scroller.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        } else {
          window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        }
        rafId = 0;
        return;
      }
      currentY += diff * 0.14;
      if (scroller) {
        scroller.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      } else {
        window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: Event) => {
      const we = e as WheelEvent;
      if (we.ctrlKey || we.metaKey || Math.abs(we.deltaX) > Math.abs(we.deltaY)) return;
      const targetNode = we.target as HTMLElement | null;
      if (targetNode) {
        const inner = targetNode.closest('[data-native-scroll="true"], [role="dialog"]');
        if (inner && inner !== scroller) return;
      }
      we.preventDefault();
      if (!rafId) {
        currentY = scroller ? scroller.scrollTop : window.scrollY;
        targetY = currentY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + we.deltaY * 0.92));
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    wheelHost.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('keydown', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });

    return () => {
      stop();
      document.removeEventListener('click', handleAnchorClick);
      wheelHost.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('touchstart', stop);
    };
  }, [containerRef]);
}
