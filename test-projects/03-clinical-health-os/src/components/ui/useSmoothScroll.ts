import { useEffect } from 'react';

const HEADER_OFFSET_PX = 68;

function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isCoarsePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

function findScrollableAncestor(start: EventTarget | null, deltaY: number): HTMLElement | null {
  let node = start instanceof HTMLElement ? start : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 2) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return node;
      }
    }
    node = node.parentElement;
  }
  return null;
}

let activeAnchorRaf: number | null = null;

export function smoothScrollTo(targetOrId: string | HTMLElement, durationMs = 520): void {
  if (typeof window === 'undefined') return;
  const el =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId.replace(/^#/, ''))
      : targetOrId;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const scrollMargin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || HEADER_OFFSET_PX;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const destination = Math.min(maxScroll, Math.max(0, window.scrollY + rect.top - scrollMargin));

  window.dispatchEvent(new CustomEvent('super-designer:nav-scroll', { detail: { destination } }));

  if (activeAnchorRaf !== null) {
    window.cancelAnimationFrame(activeAnchorRaf);
    activeAnchorRaf = null;
  }

  if (isReducedMotion()) {
    window.scrollTo({ top: destination, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const startY = window.scrollY;
  const distance = destination - startY;
  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
    // Ease-out quintic instrument glide
    const eased = 1 - Math.pow(1 - t, 3);
    const nextY = startY + distance * eased;
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior });

    if (t < 1 && Math.abs(destination - nextY) >= 0.5) {
      activeAnchorRaf = window.requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: destination, behavior: 'instant' as ScrollBehavior });
      activeAnchorRaf = null;
    }
  };

  activeAnchorRaf = window.requestAnimationFrame(step);
}

export function useSmoothScroll(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let wheelRaf: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;

    const cancelAll = () => {
      if (wheelRaf !== null) {
        window.cancelAnimationFrame(wheelRaf);
        wheelRaf = null;
      }
      if (activeAnchorRaf !== null) {
        window.cancelAnimationFrame(activeAnchorRaf);
        activeAnchorRaf = null;
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        currentY = targetY;
        wheelRaf = null;
        return;
      }
      currentY += diff * 0.13;
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      wheelRaf = window.requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || isReducedMotion() || isCoarsePointer()) return;
      if (document.documentElement.getAttribute('data-overlay-open') === 'true') return;
      if (findScrollableAncestor(e.target, e.deltaY)) return;

      // Let ultra-fine trackpad gesture bursts pass cleanly if horizontal dominates
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      if (activeAnchorRaf !== null) {
        window.cancelAnimationFrame(activeAnchorRaf);
        activeAnchorRaf = null;
      }
      if (wheelRaf === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.min(maxScroll, Math.max(0, targetY + e.deltaY * scale));

      if (wheelRaf === null) {
        wheelRaf = window.requestAnimationFrame(tick);
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      cancelAll();
      smoothScrollTo(el, 540);
      window.history.pushState(null, '', href);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', cancelAll, { passive: true });
    window.addEventListener('keydown', cancelAll, { passive: true });
    window.addEventListener('touchstart', cancelAll, { passive: true });
    document.addEventListener('click', onAnchorClick);

    return () => {
      cancelAll();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', cancelAll);
      window.removeEventListener('keydown', cancelAll);
      window.removeEventListener('touchstart', cancelAll);
      document.removeEventListener('click', onAnchorClick);
    };
  }, []);
}
