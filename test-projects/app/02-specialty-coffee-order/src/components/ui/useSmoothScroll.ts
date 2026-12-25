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

export function useSmoothScroll(containerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const targetEl = containerRef?.current ?? null;
    let currentY = targetEl ? targetEl.scrollTop : window.scrollY;
    let targetY = currentY;
    let rafId: number | null = null;

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      currentY = targetEl ? targetEl.scrollTop : window.scrollY;
      targetY = currentY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        if (targetEl) {
          targetEl.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        } else {
          window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        }
        rafId = null;
        return;
      }
      currentY += diff * 0.14;
      if (targetEl) {
        targetEl.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      } else {
        window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      }
      rafId = requestAnimationFrame(tick);
    };

    const handleWheel = (event: WheelEvent) => {
      if (isCoarsePointer || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const el = event.target as HTMLElement | null;
      // Do not hijack scroll inside open bottom sheets or nested scrollable dialogs
      if (el?.closest('[role="dialog"]')) return;

      const scroller = containerRef?.current;
      if (!scroller) return;
      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      if (maxScroll <= 0) return;

      event.preventDefault();
      if (rafId === null) {
        currentY = scroller.scrollTop;
        targetY = currentY;
      }
      const deltaPx =
        event.deltaMode === 1
          ? event.deltaY * 32
          : event.deltaMode === 2
            ? event.deltaY * scroller.clientHeight
            : event.deltaY;
      targetY = Math.max(0, Math.min(maxScroll, targetY + deltaPx));

      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest('a[href^="#"]') as
        | HTMLAnchorElement
        | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const dest = document.getElementById(href.slice(1));
      if (!dest) return;
      event.preventDefault();
      stopLoop();
      smoothScrollTo(dest, containerRef?.current ?? null, 520);
      window.history.pushState(null, '', href);
    };

    const scrollerNode = containerRef?.current;
    scrollerNode?.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('click', handleAnchorClick);
    window.addEventListener('pointerdown', stopLoop, { passive: true });
    window.addEventListener('keydown', stopLoop, { passive: true });
    window.addEventListener('touchstart', stopLoop, { passive: true });

    return () => {
      stopLoop();
      scrollerNode?.removeEventListener('wheel', handleWheel);
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('pointerdown', stopLoop);
      window.removeEventListener('keydown', stopLoop);
      window.removeEventListener('touchstart', stopLoop);
    };
  }, [containerRef]);
}
