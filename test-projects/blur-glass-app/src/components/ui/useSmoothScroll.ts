import { useEffect } from 'react';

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

let activeCancel: (() => void) | null = null;

function hasScrollableParent(target: EventTarget | null, deltaY: number): boolean {
  let node = target as HTMLElement | null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      if (deltaY < 0 && node.scrollTop > 0) return true;
      if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
    }
    node = node.parentElement;
  }
  return false;
}

function getHeaderOffset(): number {
  const header = document.querySelector('header');
  return header ? Math.round(header.getBoundingClientRect().height + 12) : 0;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothly glide to a section element or hash id using eased rAF (`behavior: 'instant'`).
 * Dispatches `super-designer:nav-scroll` so sticky bars stay locked visible during navigation.
 */
export function smoothScrollTo(target: string | HTMLElement, durationMs = 540): void {
  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;
  if (!el) return;

  activeCancel?.();
  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = Math.max(
    0,
    Math.min(maxScroll, el.getBoundingClientRect().top + window.scrollY - getHeaderOffset())
  );

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) return;

  const startTime = performance.now();
  let rafId = 0;

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (activeCancel === stop) activeCancel = null;
  };
  activeCancel = stop;

  const tick = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const nextY = startY + distance * easeOutCubic(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      stop();
    }
  };
  rafId = requestAnimationFrame(tick);
}

/**
 * Lightweight desktop inertial wheel smoother + same-page `#anchor` glide.
 * Auto-stops rAF when delta < 0.5px (0 idle CPU/animations).
 * Cancels immediately on pointerdown, scroll keydown, touchstart, and hashchange.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointer = window.matchMedia('(pointer: coarse)');

    let rafId = 0;
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let running = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const cancel = () => {
      activeCancel?.();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const step = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        running = false;
        rafId = 0;
        return;
      }
      currentY += diff * 0.13;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (reducedMotion.matches || coarsePointer.matches) return;
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden') return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (hasScrollableParent(e.target, e.deltaY)) return;

      activeCancel?.();
      e.preventDefault();
      if (!running) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + e.deltaY));
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (href.length <= 1) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      cancel();
      history.pushState(null, '', href);
      smoothScrollTo(target);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (SCROLL_CANCEL_KEYS.has(e.key)) cancel();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onClick);
    window.addEventListener('pointerdown', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('hashchange', cancel, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onClick);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('hashchange', cancel);
      window.removeEventListener('keydown', onKeyDown);
      cancel();
    };
  }, []);
}
