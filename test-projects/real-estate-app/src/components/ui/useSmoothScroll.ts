import { useEffect } from 'react';

const SCROLL_KEYS = new Set([
  ' ',
  'Spacebar',
  'PageUp',
  'PageDown',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

let activeGlideRaf = 0;

function cancelActiveGlide() {
  if (activeGlideRaf) {
    window.cancelAnimationFrame(activeGlideRaf);
    activeGlideRaf = 0;
  }
}

function stickyHeaderOffset(): number {
  const header = document.querySelector('header');
  return header ? Math.round(header.getBoundingClientRect().height) + 12 : 0;
}

/**
 * Eased programmatic smooth glide (480-650ms) honoring sticky header height
 * and emitting `super-designer:nav-scroll`. Always uses `behavior: 'instant'`.
 */
export function smoothScrollTo(
  target: string | HTMLElement | number,
  durationMs = 540,
): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let destY = 0;

  if (typeof target === 'number') {
    destY = target;
  } else {
    const el =
      typeof target === 'string'
        ? document.getElementById(target.replace(/^#/, ''))
        : target;
    if (!el) return;
    destY = el.getBoundingClientRect().top + window.scrollY - stickyHeaderOffset();
  }

  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const finalY = Math.max(0, Math.min(maxY, destY));

  cancelActiveGlide();
  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));

  if (reduced) {
    window.scrollTo({ top: Math.round(finalY), behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const distance = finalY - startY;
  if (Math.abs(distance) < 2) return;

  const startTime = performance.now();
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const nextY = startY + distance * easeOutCubic(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (progress < 1) {
      activeGlideRaf = window.requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: Math.round(finalY), behavior: 'instant' as ScrollBehavior });
      activeGlideRaf = 0;
    }
  };

  activeGlideRaf = window.requestAnimationFrame(step);
}

/**
 * Desktop inertial wheel smoother + same-page `#anchor` click glide.
 * Stops rAF immediately when settled (zero idle animations) and yields on user input.
 */
export function useSmoothScroll(enabled = true): void {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let rafId = 0;
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let active = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const cancel = () => {
      cancelActiveGlide();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      active = false;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const hasScrollableAncestor = (el: EventTarget | null, deltaY: number): boolean => {
      let node = el instanceof HTMLElement ? el : null;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = getComputedStyle(node);
        const canScrollY =
          /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 2;
        if (canScrollY) {
          const atTop = node.scrollTop <= 0 && deltaY < 0;
          const atBottom =
            node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
          if (!atTop && !atBottom) return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const tick = () => {
      currentY += (targetY - currentY) * 0.13;
      if (Math.abs(targetY - currentY) < 0.5) {
        window.scrollTo({ top: Math.round(targetY), behavior: 'instant' as ScrollBehavior });
        active = false;
        rafId = 0;
        return;
      }
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (isCoarse) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (document.body.style.overflow === 'hidden') return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (hasScrollableAncestor(e.target, e.deltaY)) return;

      cancelActiveGlide();
      e.preventDefault();
      if (!active) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(maxScroll(), targetY + e.deltaY));
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (href === '#') return;
      const targetEl = document.getElementById(href.slice(1));
      if (!targetEl) return;

      e.preventDefault();
      cancel();
      history.pushState(null, '', href);
      smoothScrollTo(targetEl);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key)) cancel();
    };

    const onScrollSync = () => {
      if (!active && !activeGlideRaf) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('click', onAnchorClick);
    window.addEventListener('scroll', onScrollSync, { passive: true });
    window.addEventListener('pointerdown', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', cancel);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('click', onAnchorClick);
      window.removeEventListener('scroll', onScrollSync);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', cancel);
      cancel();
    };
  }, [enabled]);
}
