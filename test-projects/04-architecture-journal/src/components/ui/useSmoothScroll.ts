import { useEffect } from 'react';

const HEADER_OFFSET_PX = 82;

interface ScrollController {
  cancelAll: () => void;
  glideTo: (targetY: number, durationMs?: number) => void;
}

let activeController: ScrollController | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clampScrollY(y: number): number {
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  return Math.max(0, Math.min(maxScroll, y));
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.hasAttribute('data-lenis-prevent')) return true;
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 2
    ) {
      const canScrollDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && node.scrollTop > 1;
      if (canScrollDown || canScrollUp) return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function smoothScrollTo(
  target: string | HTMLElement | number,
  options?: { durationMs?: number; offsetPx?: number }
): void {
  if (typeof window === 'undefined') return;
  const offset = options?.offsetPx ?? HEADER_OFFSET_PX;
  let targetY = 0;

  if (typeof target === 'number') {
    targetY = clampScrollY(target);
  } else {
    const el =
      typeof target === 'string'
        ? document.getElementById(target.replace(/^#/, ''))
        : target;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    targetY = clampScrollY(window.scrollY + rect.top - offset);
  }

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));

  if (prefersReducedMotion()) {
    window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  if (activeController) {
    activeController.glideTo(targetY, options?.durationMs ?? 560);
    return;
  }

  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 0.5) return;
  const duration = options?.durationMs ?? 560;
  const startTime = performance.now();

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const nextY = startY + delta * easeOutQuart(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/**
 * Architectural-editorial inertial wheel normalization + smooth #anchor glide.
 * - Auto-stops rAF below 0.5px delta -> 0 idle CPU.
 * - Uses behavior: 'instant' per frame (never conflicts with CSS scroll-behavior).
 * - Immediately cancels on pointerdown / keydown / touchstart / hashchange.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    let wheelRafId: number | null = null;
    let anchorRafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;

    const stopWheel = () => {
      if (wheelRafId !== null) {
        window.cancelAnimationFrame(wheelRafId);
        wheelRafId = null;
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const stopAnchor = () => {
      if (anchorRafId !== null) {
        window.cancelAnimationFrame(anchorRafId);
        anchorRafId = null;
      }
    };

    const cancelAll = () => {
      stopWheel();
      stopAnchor();
    };

    const glideTo = (destY: number, durationMs = 560) => {
      cancelAll();
      const clamped = clampScrollY(destY);
      const startY = window.scrollY;
      const diff = clamped - startY;
      if (Math.abs(diff) < 0.5 || prefersReducedMotion()) {
        window.scrollTo({ top: clamped, behavior: 'instant' as ScrollBehavior });
        return;
      }
      const startTime = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const y = startY + diff * easeOutQuart(t);
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        if (t < 1) {
          anchorRafId = window.requestAnimationFrame(tick);
        } else {
          anchorRafId = null;
          currentY = clamped;
          targetY = clamped;
        }
      };
      anchorRafId = window.requestAnimationFrame(tick);
    };

    activeController = { cancelAll, glideTo };

    const tickWheel = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        wheelRafId = null;
        return;
      }
      currentY += diff * 0.13;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      wheelRafId = window.requestAnimationFrame(tickWheel);
    };

    const onWheel = (e: WheelEvent) => {
      if (
        isCoarsePointer ||
        prefersReducedMotion() ||
        e.ctrlKey ||
        e.metaKey ||
        document.body.style.overflow === 'hidden'
      ) {
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (hasScrollableAncestor(e.target, e.deltaY)) return;

      // Let high-frequency native trackpads feel natural; normalize notched desktop wheels
      const isMouseWheel = e.deltaMode === 1 || Math.abs(e.deltaY) >= 48;
      if (!isMouseWheel) {
        stopAnchor();
        return;
      }

      e.preventDefault();
      stopAnchor();

      if (wheelRafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const lineScaled = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      targetY = clampScrollY(targetY + lineScaled);

      if (wheelRafId === null) {
        wheelRafId = window.requestAnimationFrame(tickWheel);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href === '#') return;

      if (href === '#top') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));
        glideTo(0, 520);
        if (window.location.hash) {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        }
        return;
      }

      const destEl = document.getElementById(href.slice(1));
      if (!destEl) return;

      e.preventDefault();
      window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));
      const rect = destEl.getBoundingClientRect();
      const destY = clampScrollY(window.scrollY + rect.top - HEADER_OFFSET_PX);
      glideTo(destY, 560);
      window.history.pushState(null, '', href);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)
      ) {
        cancelAll();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onAnchorClick);
    window.addEventListener('pointerdown', cancelAll, { passive: true });
    window.addEventListener('touchstart', cancelAll, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', cancelAll, { passive: true });

    return () => {
      cancelAll();
      if (activeController?.cancelAll === cancelAll) {
        activeController = null;
      }
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('pointerdown', cancelAll);
      window.removeEventListener('touchstart', cancelAll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', cancelAll);
    };
  }, []);
}
