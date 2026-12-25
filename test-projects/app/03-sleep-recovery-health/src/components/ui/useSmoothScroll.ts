import { useEffect, type RefObject } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothly glides either a container or window to a target element or Y offset
 * using eased rAF (`behavior: 'instant'`), firing `super-designer:nav-scroll`.
 */
export function smoothScrollTo(
  target: string | HTMLElement | number,
  container?: HTMLElement | null,
  durationMs = 520
): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let destinationY = 0;

  if (typeof target === 'number') {
    destinationY = target;
  } else {
    const el =
      typeof target === 'string'
        ? document.getElementById(target.replace(/^#/, ''))
        : target;
    if (!el) return;
    if (container) {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      destinationY = Math.max(0, container.scrollTop + (elRect.top - containerRect.top) - 12);
    } else {
      destinationY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12);
    }
  }

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll', { detail: { durationMs } }));

  const applyScroll = (y: number) => {
    if (container) {
      container.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    }
  };

  if (prefersReduced || durationMs <= 0) {
    applyScroll(destinationY);
    return;
  }

  const startY = container ? container.scrollTop : window.scrollY;
  const delta = destinationY - startY;
  if (Math.abs(delta) < 1) return;

  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('pointerdown', cancel);
    window.removeEventListener('keydown', cancel);
    window.removeEventListener('touchstart', cancel);
  };

  window.addEventListener('pointerdown', cancel, { passive: true });
  window.addEventListener('keydown', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    applyScroll(startY + delta * easeOutCubic(progress));
    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = requestAnimationFrame(step);
}

/**
 * Lightweight desktop inertial wheel smoother + same-page `#anchor` glide.
 * Auto-stops rAF when delta < 0.5px (0 idle CPU) and bypasses coarse touch & reduced motion.
 */
export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    const el = containerRef?.current ?? null;
    const eventTarget: EventTarget = el ?? window;

    let currentY = el ? el.scrollTop : window.scrollY;
    let targetY = currentY;
    let rafId: number | null = null;

    const maxScroll = () =>
      el
        ? Math.max(0, el.scrollHeight - el.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const readScroll = () => (el ? el.scrollTop : window.scrollY);

    const writeScroll = (y: number) => {
      if (el) {
        el.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      } else {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      }
    };

    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      currentY = readScroll();
      targetY = currentY;
    };

    const tick = () => {
      currentY += (targetY - currentY) * 0.14;
      if (Math.abs(targetY - currentY) < 0.5) {
        writeScroll(targetY);
        rafId = null;
        return;
      }
      writeScroll(currentY);
      rafId = requestAnimationFrame(tick);
    };

    const onWheel = (rawEvent: Event) => {
      const e = rawEvent as WheelEvent;
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      // Respect overlays / inner scrollable regions
      let node = e.target as HTMLElement | null;
      while (node && node !== el && node !== document.body) {
        const style = window.getComputedStyle(node);
        const scrollableY =
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight + 2;
        if (scrollableY) return;
        node = node.parentElement;
      }

      const limit = maxScroll();
      if (limit <= 0) return;

      e.preventDefault();
      if (rafId === null) {
        currentY = readScroll();
        targetY = currentY;
      }
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      targetY = Math.max(0, Math.min(limit, targetY + delta));
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      stop();
      smoothScrollTo(targetEl, el);
    };

    eventTarget.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onAnchorClick);
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('keydown', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });

    return () => {
      stop();
      eventTarget.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('touchstart', stop);
    };
  }, [containerRef]);
}
