import { useEffect } from 'react';

const CANCEL_EVENT = 'kineta:cancel-smooth-scroll';
const ANCHOR_EVENT = 'kineta:smooth-scroll-to';
export const NAV_SCROLL_EVENT = 'super-designer:nav-scroll';
const NAV_KEYS = new Set(['Space', ' ', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

function hasScrollableParent(el: EventTarget | null, deltaY: number): boolean {
  let node = el instanceof HTMLElement ? el : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    const canScrollY = /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1;
    if (canScrollY) {
      if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
      if (deltaY < 0 && node.scrollTop > 1) return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function cancelSmoothScroll(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CANCEL_EVENT));
  }
}

export function smoothScrollTo(target: string | number | HTMLElement, durationMs = 540): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(NAV_SCROLL_EVENT));

  let topY = 0;
  if (typeof target === 'number') {
    topY = target;
  } else if (typeof target === 'string') {
    const id = target.replace(/^#/, '');
    if (id === 'top' || id === '') {
      topY = 0;
    } else {
      const el = document.getElementById(id);
      if (!el) return;
      const offset = window.innerWidth >= 640 ? 64 : 56;
      topY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    }
  } else {
    const offset = window.innerWidth >= 640 ? 64 : 56;
    topY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
  }

  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  topY = Math.max(0, Math.min(maxY, topY));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: topY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  window.dispatchEvent(new CustomEvent(ANCHOR_EVENT, { detail: { topY, durationMs } }));
}

/**
 * Unified desktop mouse-wheel inertia + eased same-page #anchor glide.
 * Requires html { scroll-behavior: auto } and uses behavior: 'instant' per frame.
 * Stops rAF immediately when settled (< 0.5px) or on user interruption.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId: number | null = null;
    let mode: 'idle' | 'wheel' | 'anchor' = 'idle';
    let glideStartY = 0;
    let glideStartTime = 0;
    let glideDuration = 540;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      mode = 'idle';
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const tick = (now: number) => {
      if (mode === 'anchor') {
        const elapsed = now - glideStartTime;
        const t = Math.min(1, elapsed / glideDuration);
        const eased = 1 - Math.pow(1 - t, 3); // machined overdamped easeOutCubic
        currentY = glideStartY + (targetY - glideStartY) * eased;
        window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        if (t >= 1) {
          window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
          stopLoop();
          return;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        stopLoop();
        return;
      }
      currentY += diff * 0.14;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = requestAnimationFrame(tick);
    };

    const startAnchorGlide = (destY: number, durationMs: number) => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      glideStartY = window.scrollY;
      targetY = Math.max(0, Math.min(maxScroll(), destY));
      if (Math.abs(targetY - glideStartY) < 1) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        stopLoop();
        return;
      }
      glideStartTime = performance.now();
      glideDuration = durationMs;
      mode = 'anchor';
      rafId = requestAnimationFrame(tick);
    };

    const onAnchorEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ topY: number; durationMs: number }>).detail;
      if (!detail) return;
      startAnchorGlide(detail.topY, detail.durationMs ?? 540);
    };

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      const id = href.slice(1);
      if (id !== 'top' && id !== '' && !document.getElementById(id)) return;
      event.preventDefault();
      smoothScrollTo(href);
    };

    const onWheel = (event: WheelEvent) => {
      if (mode === 'anchor') stopLoop();
      if (reduced || isCoarse) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
      if (document.body.style.overflow === 'hidden') return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (hasScrollableParent(event.target, event.deltaY)) return;

      event.preventDefault();
      if (mode !== 'wheel') {
        currentY = window.scrollY;
        targetY = window.scrollY;
        mode = 'wheel';
      }
      const scale = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.max(0, Math.min(maxScroll(), targetY + event.deltaY * scale));
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (NAV_KEYS.has(event.key) || NAV_KEYS.has(event.code)) stopLoop();
    };

    const onScroll = () => {
      if (mode === 'idle') {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const onResize = () => {
      targetY = Math.min(targetY, maxScroll());
    };

    document.addEventListener('click', onAnchorClick);
    window.addEventListener(ANCHOR_EVENT, onAnchorEvent);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', stopLoop, { passive: true });
    window.addEventListener('touchstart', stopLoop, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('hashchange', stopLoop, { passive: true });
    window.addEventListener(CANCEL_EVENT, stopLoop);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      stopLoop();
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener(ANCHOR_EVENT, onAnchorEvent);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', stopLoop);
      window.removeEventListener('touchstart', stopLoop);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', stopLoop);
      window.removeEventListener(CANCEL_EVENT, stopLoop);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);
}
