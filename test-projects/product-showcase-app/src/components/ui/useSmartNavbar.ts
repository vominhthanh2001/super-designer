import { useEffect, useRef, useState } from 'react';
import { NAV_SCROLL_EVENT } from './useSmoothScroll';

export interface SmartNavbarState {
  hidden: boolean;
  stuck: boolean;
  activeSection: string;
}

const SECTION_IDS = ['cau-hinh', 'am-hoc', 'thong-so'];

/**
 * Persistent Desktop navigation (>= 768px ALWAYS stays visible with scroll-spy highlight).
 * On Mobile (< 768px), auto-hides only after >= 100px deliberate downward drag past y > 160px,
 * and locks visible >= 1200ms after any anchor/nav click.
 */
export function useSmartNavbar(lockedOpen: boolean): SmartNavbarState {
  const [hidden, setHidden] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const lastYRef = useRef(0);
  const deltaAccumRef = useRef(0);
  const navLockUntilRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number | null = null;

    const onNavScroll = () => {
      navLockUntilRef.current = performance.now() + 1200;
      deltaAccumRef.current = 0;
      setHidden(false);
    };

    const evaluate = () => {
      rafId = null;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(maxY, window.scrollY));
      const isDesktop = window.innerWidth >= 768;
      setStuck(y > 12);

      // Lightweight active-section scroll-spy
      let current = '';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160 && rect.bottom > 120) {
          current = id;
          break;
        }
      }
      setActiveSection(current);

      if (isDesktop || reduced || lockedOpen || y <= 80 || performance.now() < navLockUntilRef.current) {
        setHidden(false);
        deltaAccumRef.current = 0;
        lastYRef.current = y;
        return;
      }

      const delta = y - lastYRef.current;
      lastYRef.current = y;
      if (Math.abs(delta) < 1) return;

      if (delta > 0) {
        deltaAccumRef.current = Math.max(0, deltaAccumRef.current) + delta;
        if (y > 160 && deltaAccumRef.current >= 100) {
          setHidden(true);
        }
      } else {
        deltaAccumRef.current = Math.min(0, deltaAccumRef.current) + delta;
        if (deltaAccumRef.current < -14) {
          setHidden(false);
        }
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(evaluate);
      }
    };

    lastYRef.current = Math.max(0, window.scrollY);
    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener(NAV_SCROLL_EVENT, onNavScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener(NAV_SCROLL_EVENT, onNavScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [lockedOpen]);

  return { hidden: lockedOpen ? false : hidden, stuck, activeSection };
}
