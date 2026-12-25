import { useEffect } from 'react';

const HEADER_OFFSET = 72;

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      const canScrollDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && node.scrollTop > 1;
      if (canScrollDown || canScrollUp) return true;
    }
    node = node.parentElement;
  }
  return false;
}

let activeAnchorRaf = 0;

export function smoothScrollTo(targetOrId: string | HTMLElement, durationMs = 520): void {
  const el =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId.replace(/^#/, ''))
      : targetOrId;
  if (!el) return;

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll', { detail: { durationMs } }));

  const rect = el.getBoundingClientRect();
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const destination = Math.min(maxY, Math.max(0, window.scrollY + rect.top - HEADER_OFFSET));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    window.scrollTo({ top: destination, behavior: 'instant' as ScrollBehavior });
    return;
  }

  if (activeAnchorRaf) window.cancelAnimationFrame(activeAnchorRaf);
  const startY = window.scrollY;
  const distance = destination - startY;
  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();
  const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const nextY = startY + distance * easeOutQuart(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (progress < 1) {
      activeAnchorRaf = window.requestAnimationFrame(step);
    } else {
      activeAnchorRaf = 0;
    }
  };
  activeAnchorRaf = window.requestAnimationFrame(step);
}

/**
 * Lightweight zero-idle desktop mouse-wheel inertia + smooth in-page anchor glide.
 * Auto-stops at < 0.5px, respects prefers-reduced-motion, coarse pointers, and inner scrollers.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let rafId = 0;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let running = false;

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (activeAnchorRaf) {
        window.cancelAnimationFrame(activeAnchorRaf);
        activeAnchorRaf = 0;
      }
      running = false;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        running = false;
        rafId = 0;
        return;
      }
      currentY += diff * 0.14;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (prefersReduced || isCoarse) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.body.style.overflow === 'hidden') return;
      if (hasScrollableAncestor(e.target, e.deltaY)) return;

      // Let native trackpad fine pixel gestures pass through smoothly if micro-delta
      if (Math.abs(e.deltaY) < 4) return;

      e.preventDefault();
      if (activeAnchorRaf) {
        window.cancelAnimationFrame(activeAnchorRaf);
        activeAnchorRaf = 0;
      }
      if (!running) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      targetY = Math.min(maxY, Math.max(0, targetY + e.deltaY));

      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;
      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;
      e.preventDefault();
      stopLoop();
      window.history.pushState(null, '', href);
      smoothScrollTo(targetEl);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onAnchorClick);
    window.addEventListener('pointerdown', stopLoop, { passive: true });
    window.addEventListener('keydown', stopLoop, { passive: true });
    window.addEventListener('touchstart', stopLoop, { passive: true });

    return () => {
      stopLoop();
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('pointerdown', stopLoop);
      window.removeEventListener('keydown', stopLoop);
      window.removeEventListener('touchstart', stopLoop);
    };
  }, []);
}
