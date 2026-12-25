import { useEffect } from 'react';

const NAV_SCROLL_EVENT = 'super-designer:nav-scroll';

function getHeaderOffset(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
  const parsed = parseFloat(raw);
  return (Number.isFinite(parsed) ? parsed : 64) + 12;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let cancelActiveGlide: (() => void) | null = null;

export function smoothScrollTo(targetOrIdOrY: string | HTMLElement | number, durationMs = 560): void {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  let targetY: number;

  if (typeof targetOrIdOrY === 'number') {
    targetY = Math.min(maxScroll, Math.max(0, targetOrIdOrY));
  } else {
    const el =
      typeof targetOrIdOrY === 'string'
        ? document.getElementById(targetOrIdOrY.replace(/^#/, ''))
        : targetOrIdOrY;
    if (!el) return;
    const rawTop = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    targetY = Math.min(maxScroll, Math.max(0, rawTop));
  }

  if (cancelActiveGlide) cancelActiveGlide();

  window.dispatchEvent(new CustomEvent(NAV_SCROLL_EVENT, { detail: { lockMs: 1100 } }));

  if (prefersReducedMotion()) {
    window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const delta = targetY - startY;
  if (Math.abs(delta) < 1) return;

  let rafId = 0;
  let stopped = false;
  const startTime = performance.now();

  const stop = () => {
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('keydown', stop);
    if (cancelActiveGlide === stop) cancelActiveGlide = null;
  };

  cancelActiveGlide = stop;
  window.addEventListener('wheel', stop, { passive: true, once: true });
  window.addEventListener('touchstart', stop, { passive: true, once: true });
  window.addEventListener('pointerdown', stop, { passive: true, once: true });
  window.addEventListener('keydown', stop, { passive: true, once: true });

  // Editorial ease-out quartic curve matching --ease-editorial
  const ease = (t: number) => 1 - Math.pow(1 - t, 3.4);

  const tick = (now: number) => {
    if (stopped) return;
    const progress = Math.min(1, (now - startTime) / durationMs);
    const nextY = startY + delta * ease(progress);
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      stop();
    }
  };

  rafId = requestAnimationFrame(tick);
}

function canScrollInside(el: HTMLElement | null, deltaY: number): boolean {
  let node = el;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.hasAttribute('data-lenis-prevent')) return true;
    const s = getComputedStyle(node);
    const overflowY = s.overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      const canUp = deltaY < 0 && node.scrollTop > 0;
      const canDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      if (canUp || canDown) return true;
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Lightweight zero-dependency desktop mouse-wheel inertia + smooth #anchor glide.
 * Auto-cancels rAF loop when settled (< 0.5px) so idle CPU stays strictly zero.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#top') {
        e.preventDefault();
        if (window.location.hash) {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        }
        smoothScrollTo(0);
        return;
      }
      const id = href.slice(1);
      const section = document.getElementById(id);
      if (!section) return;
      e.preventDefault();
      if (window.location.hash !== href) {
        window.history.pushState(null, '', href);
      }
      smoothScrollTo(section);
    };

    document.addEventListener('click', onAnchorClick);

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch || prefersReducedMotion()) {
      return () => {
        document.removeEventListener('click', onAnchorClick);
        if (cancelActiveGlide) cancelActiveGlide();
      };
    }

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let running = false;

    const stopWheel = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        stopWheel();
        return;
      }
      currentY += diff * 0.13;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.deltaY === 0) return;
      if (document.body.style.overflow === 'hidden') return;
      if (canScrollInside(e.target as HTMLElement | null, e.deltaY)) return;
      if (cancelActiveGlide) cancelActiveGlide();

      e.preventDefault();
      if (!running) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.min(maxScroll, Math.max(0, targetY + e.deltaY * scale));

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onInterrupt = () => {
      if (running) stopWheel();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', onInterrupt, { passive: true });
    window.addEventListener('keydown', onInterrupt, { passive: true });

    return () => {
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onInterrupt);
      window.removeEventListener('keydown', onInterrupt);
      stopWheel();
      if (cancelActiveGlide) cancelActiveGlide();
    };
  }, []);
}

export { NAV_SCROLL_EVENT };
