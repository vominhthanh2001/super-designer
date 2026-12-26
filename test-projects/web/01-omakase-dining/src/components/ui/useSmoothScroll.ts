import { useEffect } from 'react';

const NAV_SCROLL_EVENT = 'super-designer:nav-scroll';

let activeRafId: number | null = null;
let targetY = 0;
let currentY = 0;
let isAnimatingAnchor = false;

function cancelActiveScroll(): void {
  if (activeRafId !== null) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  isAnimatingAnchor = false;
  currentY = window.scrollY;
  targetY = window.scrollY;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getHeaderOffset(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed + 12 : 76;
}

function findScrollableAncestor(node: EventTarget | null): HTMLElement | null {
  let el = node instanceof HTMLElement ? node : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-lenis-prevent')) {
      return el;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

export function smoothScrollTo(targetOrIdOrY: string | HTMLElement | number): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  let destY = 0;

  if (typeof targetOrIdOrY === 'number') {
    destY = targetOrIdOrY;
  } else if (typeof targetOrIdOrY === 'string') {
    const cleanId = targetOrIdOrY.replace(/^#/, '');
    if (cleanId === 'top' || cleanId === '') {
      destY = 0;
    } else {
      const el = document.getElementById(cleanId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollMargin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || getHeaderOffset();
      destY = window.scrollY + rect.top - scrollMargin;
    }
  } else {
    const rect = targetOrIdOrY.getBoundingClientRect();
    const scrollMargin = parseFloat(window.getComputedStyle(targetOrIdOrY).scrollMarginTop) || getHeaderOffset();
    destY = window.scrollY + rect.top - scrollMargin;
  }

  const clampedDest = Math.max(0, Math.min(maxScroll, destY));
  window.dispatchEvent(new CustomEvent(NAV_SCROLL_EVENT, { detail: { targetY: clampedDest } }));

  cancelActiveScroll();

  if (prefersReducedMotion()) {
    window.scrollTo({ top: clampedDest, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const distance = clampedDest - startY;
  if (Math.abs(distance) < 1) return;

  const duration = Math.min(640, Math.max(480, Math.abs(distance) * 0.28));
  const startTime = performance.now();
  isAnimatingAnchor = true;

  const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const nextY = startY + distance * easeOutQuart(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    currentY = nextY;
    targetY = clampedDest;

    if (progress < 1) {
      activeRafId = window.requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: clampedDest, behavior: 'instant' as ScrollBehavior });
      activeRafId = null;
      isAnimatingAnchor = false;
    }
  };

  activeRafId = window.requestAnimationFrame(step);
}

export function useSmoothScroll(): void {
  useEffect(() => {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const runWheelTick = () => {
      if (isAnimatingAnchor) return;
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        activeRafId = null;
        return;
      }
      currentY += diff * 0.13;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      activeRafId = window.requestAnimationFrame(runWheelTick);
    };

    const handleWheel = (event: WheelEvent) => {
      if (isCoarsePointer || prefersReducedMotion() || event.ctrlKey || event.metaKey) return;
      if (document.body.style.overflow === 'hidden') return;

      const scrollableAncestor = findScrollableAncestor(event.target);
      if (scrollableAncestor) return;

      // Preserve smooth trackpad momentum (small fractional pixel deltas) without double-damping
      if (event.deltaMode === 0 && Math.abs(event.deltaY) < 28) {
        cancelActiveScroll();
        return;
      }

      event.preventDefault();
      if (isAnimatingAnchor) {
        cancelActiveScroll();
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (activeRafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const multiplier = event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? window.innerHeight * 0.85 : 1;
      targetY = Math.max(0, Math.min(maxScroll, targetY + event.deltaY * multiplier));

      if (activeRafId === null) {
        activeRafId = window.requestAnimationFrame(runWheelTick);
      }
    };

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href || href === '#') return;

      const id = href.slice(1);
      if (id !== 'top' && !document.getElementById(id)) return;

      event.preventDefault();
      smoothScrollTo(href);
      try {
        window.history.pushState(null, '', href);
      } catch {
        // Ignore history restrictions in sandboxed webviews
      }
    };

    const handleKeydown = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        cancelActiveScroll();
      }
    };

    if (!isCoarsePointer) {
      window.addEventListener('wheel', handleWheel, { passive: false });
    }
    document.addEventListener('click', handleAnchorClick);
    window.addEventListener('pointerdown', cancelActiveScroll, { passive: true });
    window.addEventListener('touchstart', cancelActiveScroll, { passive: true });
    window.addEventListener('keydown', handleKeydown, { passive: true });
    window.addEventListener('hashchange', cancelActiveScroll);

    return () => {
      cancelActiveScroll();
      if (!isCoarsePointer) {
        window.removeEventListener('wheel', handleWheel);
      }
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('pointerdown', cancelActiveScroll);
      window.removeEventListener('touchstart', cancelActiveScroll);
      window.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('hashchange', cancelActiveScroll);
    };
  }, []);
}
