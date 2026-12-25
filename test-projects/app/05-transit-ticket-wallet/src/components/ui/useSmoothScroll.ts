import { RefObject, useEffect } from 'react';

const NAV_SCROLL_EVENT = 'super-designer:nav-scroll';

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

  window.dispatchEvent(new CustomEvent(NAV_SCROLL_EVENT, { detail: { lockMs: durationMs + 350 } }));

  if (container) {
    const startY = container.scrollTop;
    const containerRect = container.getBoundingClientRect();
    const targetRect = el.getBoundingClientRect();
    const endY = Math.max(0, startY + (targetRect.top - containerRect.top) - 12);

    if (prefersReducedMotion()) {
      container.scrollTo({ top: endY, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      container.scrollTo({
        top: startY + (endY - startY) * eased,
        behavior: 'instant' as ScrollBehavior,
      });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return;
  }

  const startY = window.scrollY;
  const endY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12);
  if (prefersReducedMotion()) {
    window.scrollTo({ top: endY, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startTime = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - startTime) / durationMs);
    const eased = 1 - Math.pow(1 - p, 3);
    window.scrollTo({
      top: startY + (endY - startY) * eased,
      behavior: 'instant' as ScrollBehavior,
    });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Lightweight overdamped desktop mouse-wheel inertia + smooth anchor glide.
 * Auto-stops rAF when delta < 0.5px (0 idle CPU). Cancels on touch/pointer/key.
 */
export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let rafId = 0;
    let currentY = 0;
    let targetY = 0;
    let running = false;

    const getScroller = () => containerRef?.current ?? null;

    const cancel = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
    };

    const tick = () => {
      const el = getScroller();
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        if (el) {
          el.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        } else {
          window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        }
        cancel();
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
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const el = getScroller();
      if (!el) return;
      // Ignore wheel inside overlays/dialogs so sheets scroll natively
      const targetNode = e.target as HTMLElement | null;
      if (targetNode?.closest('[role="dialog"], [role="listbox"]')) return;
      if (!el.contains(targetNode)) return;

      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) return;

      e.preventDefault();
      if (!running) {
        currentY = el.scrollTop;
        targetY = el.scrollTop;
      }
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      targetY = Math.max(0, Math.min(maxScroll, targetY + delta));
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const dest = document.getElementById(href.slice(1));
      if (!dest) return;
      e.preventDefault();
      cancel();
      smoothScrollTo(dest, getScroller());
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', cancel, { passive: true });
    document.addEventListener('click', onClick);

    return () => {
      cancel();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
      document.removeEventListener('click', onClick);
    };
  }, [containerRef]);
}
