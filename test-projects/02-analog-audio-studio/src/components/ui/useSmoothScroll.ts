import { useEffect } from 'react';

const HEADER_OFFSET_PX = 80;
const ANCHOR_DURATION_MS = 560;
const WHEEL_LERP = 0.13;

let wheelTargetY = 0;
let wheelCurrentY = 0;
let wheelRafId: number | null = null;
let anchorRafId: number | null = null;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isCoarsePointer(): boolean {
  return window.matchMedia('(pointer: coarse)').matches;
}

function maxScrollY(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function clampScroll(y: number): number {
  return Math.max(0, Math.min(maxScrollY(), y));
}

export function cancelSmoothScroll(): void {
  if (wheelRafId !== null) {
    window.cancelAnimationFrame(wheelRafId);
    wheelRafId = null;
  }
  if (anchorRafId !== null) {
    window.cancelAnimationFrame(anchorRafId);
    anchorRafId = null;
  }
}

function resolveTargetY(target: string | HTMLElement | number): number | null {
  if (typeof target === 'number') {
    return clampScroll(target);
  }
  if (typeof target === 'string') {
    if (target === '#' || target === '#top' || target === 'top') {
      return 0;
    }
    const id = target.startsWith('#') ? target.slice(1) : target;
    const el = document.getElementById(id);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return clampScroll(window.scrollY + rect.top - HEADER_OFFSET_PX);
  }
  const rect = target.getBoundingClientRect();
  return clampScroll(window.scrollY + rect.top - HEADER_OFFSET_PX);
}

export function smoothScrollTo(
  target: string | HTMLElement | number,
  options?: { updateHash?: string },
): void {
  const destY = resolveTargetY(target);
  if (destY === null) return;

  cancelSmoothScroll();
  window.dispatchEvent(
    new CustomEvent('super-designer:nav-scroll', { detail: { lockMs: 1100 } }),
  );

  if (options?.updateHash !== undefined) {
    try {
      const nextUrl =
        options.updateHash === ''
          ? `${window.location.pathname}${window.location.search}`
          : options.updateHash;
      window.history.pushState(null, '', nextUrl);
    } catch {
      // Ignore restricted history environments
    }
  }

  if (prefersReducedMotion()) {
    window.scrollTo({ top: destY, behavior: 'instant' as ScrollBehavior });
    wheelCurrentY = destY;
    wheelTargetY = destY;
    return;
  }

  const startY = window.scrollY;
  const delta = destY - startY;
  if (Math.abs(delta) < 1) {
    return;
  }

  const startTime = performance.now();
  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / ANCHOR_DURATION_MS);
    // Mechanical critically damped cubic ease-out (zero overshoot)
    const eased = 1 - Math.pow(1 - progress, 3);
    const nextY = startY + delta * eased;

    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    wheelCurrentY = nextY;
    wheelTargetY = nextY;

    if (progress < 1) {
      anchorRafId = window.requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: destY, behavior: 'instant' as ScrollBehavior });
      anchorRafId = null;
    }
  };

  anchorRafId = window.requestAnimationFrame(step);
}

function hasScrollableAncestor(node: EventTarget | null, deltaY: number): boolean {
  let el = node instanceof HTMLElement ? node : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-lenis-prevent')) {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      const canScrollUp = deltaY < 0 && el.scrollTop > 0;
      const canScrollDown =
        deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      if (canScrollUp || canScrollDown) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export function useSmoothScroll(): void {
  useEffect(() => {
    const stepWheel = () => {
      const diff = wheelTargetY - wheelCurrentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({
          top: wheelTargetY,
          behavior: 'instant' as ScrollBehavior,
        });
        wheelCurrentY = wheelTargetY;
        wheelRafId = null;
        return;
      }
      wheelCurrentY += diff * WHEEL_LERP;
      window.scrollTo({
        top: wheelCurrentY,
        behavior: 'instant' as ScrollBehavior,
      });
      wheelRafId = window.requestAnimationFrame(stepWheel);
    };

    const onWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        prefersReducedMotion() ||
        isCoarsePointer() ||
        document.body.dataset.scrollLocked === 'true'
      ) {
        return;
      }

      // Skip small trackpad micro-deltas and horizontal swipes
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }

      if (hasScrollableAncestor(event.target, event.deltaY)) {
        return;
      }

      event.preventDefault();

      if (anchorRafId !== null) {
        window.cancelAnimationFrame(anchorRafId);
        anchorRafId = null;
      }

      if (wheelRafId === null) {
        wheelCurrentY = window.scrollY;
        wheelTargetY = window.scrollY;
      }

      const multiplier = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
      const clampedDelta = Math.max(-220, Math.min(220, event.deltaY * multiplier));
      wheelTargetY = clampScroll(wheelTargetY + clampedDelta);

      if (wheelRafId === null) {
        wheelRafId = window.requestAnimationFrame(stepWheel);
      }
    };

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      const targetEl = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!targetEl) return;
      const href = targetEl.getAttribute('href');
      if (!href || !href.startsWith('#')) return;

      const resolved = resolveTargetY(href);
      if (resolved === null) return;

      event.preventDefault();
      smoothScrollTo(href, { updateHash: href === '#top' ? '' : href });
    };

    const onInterrupt = () => {
      cancelSmoothScroll();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'PageDown' ||
        event.key === 'PageUp' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        event.key === ' '
      ) {
        cancelSmoothScroll();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onAnchorClick);
    window.addEventListener('pointerdown', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', onInterrupt, { passive: true });

    return () => {
      cancelSmoothScroll();
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('pointerdown', onInterrupt);
      window.removeEventListener('touchstart', onInterrupt);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onInterrupt);
    };
  }, []);
}
