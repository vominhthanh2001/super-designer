import { useEffect, type RefObject } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Programmatically glides either a scroll container or the window to a target
 * element or Y position over 480–580ms using instant per-frame updates.
 */
export function smoothScrollTo(
  target: string | HTMLElement | number,
  container?: HTMLElement | null,
  durationMs = 520
): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      const cRect = container.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      destinationY = container.scrollTop + (eRect.top - cRect.top) - 12;
    } else {
      destinationY = el.getBoundingClientRect().top + window.scrollY - 72;
    }
  }

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll'));

  const maxScroll = container
    ? Math.max(0, container.scrollHeight - container.clientHeight)
    : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.max(0, Math.min(maxScroll, destinationY));

  if (prefersReduced) {
    if (container) {
      container.scrollTo({ top: clampedTarget, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: clampedTarget, behavior: 'instant' as ScrollBehavior });
    }
    return;
  }

  const startY = container ? container.scrollTop : window.scrollY;
  const delta = clampedTarget - startY;
  if (Math.abs(delta) < 1) return;

  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('pointerdown', cancel);
    window.removeEventListener('keydown', cancel);
    window.removeEventListener('touchstart', cancel);
  };

  window.addEventListener('pointerdown', cancel, { passive: true, once: true });
  window.addEventListener('keydown', cancel, { passive: true, once: true });
  window.addEventListener('touchstart', cancel, { passive: true, once: true });

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const nextY = startY + delta * easeOutCubic(progress);
    if (container) {
      container.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    }
    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = requestAnimationFrame(step);
}

/**
 * Lightweight zero-dependency desktop mouse-wheel inertia + smooth `#anchor`
 * glide for either the phone scroll viewport or window. Auto-stops at < 0.5px
 * so idle CPU stays at 0%.
 */
export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const el = containerRef?.current ?? null;
    let rafId = 0;
    let targetY = el ? el.scrollTop : window.scrollY;
    let currentY = targetY;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      currentY = el ? el.scrollTop : window.scrollY;
      targetY = currentY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        if (el) {
          el.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        } else {
          window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        }
        rafId = 0;
        return;
      }
      currentY += diff * 0.14;
      if (el) {
        el.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      } else {
        window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      }
      rafId = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const targetNode = e.target as HTMLElement | null;
      if (targetNode?.closest('[role="dialog"], [role="listbox"]')) return;

      const host = el;
      const maxScroll = host
        ? Math.max(0, host.scrollHeight - host.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (!rafId) {
        currentY = host ? host.scrollTop : window.scrollY;
        targetY = currentY;
      }
      targetY = Math.max(0, Math.min(maxScroll, targetY + e.deltaY * 0.9));
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;
      e.preventDefault();
      stopLoop();
      smoothScrollTo(href, el);
      window.history.pushState(null, '', href);
    };

    const wheelTarget: HTMLElement | Window = el ?? window;
    wheelTarget.addEventListener('wheel', onWheel as EventListener, { passive: false });
    document.addEventListener('click', onAnchorClick);
    window.addEventListener('pointerdown', stopLoop, { passive: true });
    window.addEventListener('keydown', stopLoop, { passive: true });
    window.addEventListener('touchstart', stopLoop, { passive: true });

    return () => {
      stopLoop();
      wheelTarget.removeEventListener('wheel', onWheel as EventListener);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('pointerdown', stopLoop);
      window.removeEventListener('keydown', stopLoop);
      window.removeEventListener('touchstart', stopLoop);
    };
  }, [containerRef]);
}
