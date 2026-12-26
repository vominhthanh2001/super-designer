import { useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  MASTERING_FORMATS,
  type MasteringFormatId,
} from '../data/studioData';
import { BrandLogo } from './ui/BrandLogo';
import { Button } from './ui/Button';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { prefersReducedMotion, pulseElement } from './ui/tactileFeedback';
import { smoothScrollTo } from './ui/useSmoothScroll';

export interface HeldBookingSummary {
  code: string;
  packageId: string;
  packageName: string;
  count: number;
}

interface HeaderProps {
  selectedFormat: MasteringFormatId;
  onFormatChange: (format: MasteringFormatId) => void;
  onOpenBooking: (triggerEl?: HTMLElement | null) => void;
  heldBooking?: HeldBookingSummary | null;
}

const NAV_LINKS = [
  { id: 'tone', label: 'Tone' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'signal-chain', label: 'Signal Chain' },
  { id: 'sessions', label: 'Sessions' },
] as const;

const FORMAT_OPTIONS: ComboboxOption<MasteringFormatId>[] = MASTERING_FORMATS.map(
  (fmt) => ({
    value: fmt.id,
    label: fmt.label,
    hint: fmt.spec,
  }),
);

export function Header({
  selectedFormat,
  onFormatChange,
  onOpenBooking,
  heldBooking = null,
}: HeaderProps) {
  const [stuck, setStuck] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('tone');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const desktopCtaRef = useRef<HTMLSpanElement>(null);
  const mobileCtaRef = useRef<HTMLSpanElement>(null);
  const prevBookingCountRef = useRef(0);

  useEffect(() => {
    const nextCount = heldBooking?.count ?? 0;
    if (nextCount > prevBookingCountRef.current) {
      pulseElement(desktopCtaRef.current, 'receiver');
      pulseElement(mobileCtaRef.current, 'receiver');
    }
    prevBookingCountRef.current = nextCount;
  }, [heldBooking?.count]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollState = () => {
      rafId = null;
      setStuck(window.scrollY > 12);

      const probeY = window.scrollY + 140;
      let current = 'tone';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probeY) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <header
        data-stuck={stuck}
        className="sticky top-0 z-30 studio-header"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
          <a
            href="#top"
            aria-label="Kestrel Mastering — Back to top"
            className="min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px]"
          >
            <BrandLogo />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative h-9 px-3 inline-flex items-center text-sm font-medium leading-[1.4] rounded-[4px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
                    isActive
                      ? 'text-ink-primary'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-3 right-3 bottom-1 h-[1.5px] bg-tube-bright transition-[transform,opacity] duration-150 origin-left ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="hidden md:inline-flex items-center">
              <Combobox
                value={selectedFormat}
                options={FORMAT_OPTIONS}
                onChange={onFormatChange}
                ariaLabel="Select target release format"
                prefixLabel="Target"
              />
            </div>

            <span ref={desktopCtaRef} data-booking-target="true" className="hidden sm:inline-flex">
              <Button
                variant="primary"
                size="md"
                onClick={(event) => onOpenBooking(event.currentTarget)}
              >
                {heldBooking ? (
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-canvas shrink-0"
                    />
                    <span>Session Held</span>
                    <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-[2px] bg-canvas/20 leading-none">
                      {heldBooking.count}
                    </span>
                  </span>
                ) : (
                  'Book a Session'
                )}
              </Button>
            </span>

            <span ref={mobileCtaRef} data-booking-target="true" className="sm:hidden inline-flex">
              <Button
                variant="primary"
                size="md"
                onClick={(event) => onOpenBooking(event.currentTarget)}
                className="px-3"
              >
                {heldBooking ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span>Held</span>
                    <span className="font-mono text-[11px] tabular-nums px-1 py-0.5 rounded-[2px] bg-canvas/20 leading-none">
                      {heldBooking.count}
                    </span>
                  </span>
                ) : (
                  'Book'
                )}
              </Button>
            </span>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[44px] min-h-[44px] w-11 h-11 sm:min-w-0 sm:min-h-0 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-[4px] bg-surface-elevated border border-[rgba(255,255,255,0.1)] text-ink-primary hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
            >
              <Menu
                className="w-4 h-4"
                strokeWidth={1.5}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </button>
          </div>
        </div>
      </header>

      <OverlaySurface
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Navigation & Target Format"
        subtitle="Kestrel Mastering · Nashville & London"
        placement="bottom-sheet"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-2">
              Target Release Format
            </p>
            <Combobox
              value={selectedFormat}
              options={FORMAT_OPTIONS}
              onChange={onFormatChange}
              ariaLabel="Select target release format"
              fullWidth
            />
          </div>

          <nav aria-label="Mobile navigation" className="border-t border-[rgba(255,255,255,0.08)] pt-3">
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        setMobileMenuOpen(false);
                        window.setTimeout(() => {
                          smoothScrollTo(`#${link.id}`, { updateHash: `#${link.id}` });
                        }, 230);
                      }}
                      className={`min-h-[44px] px-3 rounded-[4px] flex items-center justify-between text-base leading-[1.4] transition-colors duration-150 ${
                        isActive
                          ? 'bg-surface-hover text-tube-bright font-medium'
                          : 'text-ink-primary hover:bg-surface-hover'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        #{link.id}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="pt-2">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                const delay = prefersReducedMotion() ? 0 : 230;
                window.setTimeout(() => onOpenBooking(), delay);
              }}
            >
              {heldBooking ? `Book Another (${heldBooking.code} Held)` : 'Book a Session'}
            </Button>
          </div>
        </div>
      </OverlaySurface>
    </>
  );
}
