import { RefObject, useEffect } from 'react';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function smoothScrollTo(
  target: string | HTMLElement,
  container?: HTMLElement | null,
  durationMs = 520
): void {
  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;
  if (!el) return;

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll', { detail: { durationMs } }));

  if (prefersReducedMotion()) {
    if (container) {
      const top =
        el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
      container.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
    }
    return;
  }

  const startY = container ? container.scrollTop : window.scrollY;
  const maxY = container
    ? Math.max(0, container.scrollHeight - container.clientHeight)
    : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const rawTargetY = container
    ? el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 12
    : el.getBoundingClientRect().top + window.scrollY - 12;
  const targetY = Math.max(0, Math.min(maxY, rawTargetY));
  const delta = targetY - startY;

  if (Math.abs(delta) < 0.5) return;

  const startTime = performance.now();
  let rafId = 0;

  const cancel = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('pointerdown', cancel);
    window.removeEventListener('keydown', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('wheel', cancel);
  };

  window.addEventListener('pointerdown', cancel, { passive: true });
  window.addEventListener('keydown', cancel, { passive: true });
  window.addEventListener('touchstart', cancel, { passive: true });
  window.addEventListener('wheel', cancel, { passive: true });

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    const nextY = startY + delta * eased;
    if (container) {
      container.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    } else {
      window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });
    }
    if (t < 1 && Math.abs(targetY - nextY) >= 0.5) {
      rafId = requestAnimationFrame(step);
    } else {
      cancel();
    }
  };

  rafId = requestAnimationFrame(step);
}

/**
 * Smoothly scrolls internal `#anchor` links inside the app scroll container while leaving
 * native wheel/trackpad scrolling on the browser's compositor thread for 144 FPS stability.
 */
export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const dest = document.getElementById(href.slice(1));
      if (!dest) return;
      event.preventDefault();
      smoothScrollTo(dest, containerRef?.current ?? null, 520);
      window.history.pushState(null, '', href);
    };

    document.addEventListener('click', handleAnchorClick);
    return () => {
      document.removeEventListener('click', handleAnchorClick);
    };
  }, [containerRef]);
}
