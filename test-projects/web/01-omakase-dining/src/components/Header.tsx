import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SeasonId } from '../data/omakaseData';
import { BrandLogo } from './ui/BrandLogo';
import { Button } from './ui/Button';
import { Combobox, ComboboxOption } from './ui/Combobox';

interface HeaderProps {
  season: SeasonId;
  onSeasonChange: (season: SeasonId) => void;
  onOpenReservation: () => void;
}

const NAV_ITEMS = [
  { id: 'menu', label: 'Menu' },
  { id: 'ritual', label: 'Ritual' },
  { id: 'seating', label: 'Seating' },
  { id: 'reserve', label: 'Reserve' },
] as const;

const SEASON_OPTIONS: ComboboxOption<SeasonId>[] = [
  { value: 'summer', label: 'Summer · Coastal Mist', meta: 'May – August' },
  { value: 'autumn', label: 'Autumn · Cedar & Rain', meta: 'September – November' },
];

export const Header: React.FC<HeaderProps> = ({
  season,
  onSeasonChange,
  onOpenReservation,
}) => {
  const [isStuck, setIsStuck] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollSpy = () => {
      rafId = null;
      const y = window.scrollY;
      setIsStuck(y > 12);

      if (y < 140) {
        setActiveSection('');
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 28;
      if (nearBottom) {
        setActiveSection('reserve');
        return;
      }

      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 148) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollSpy);
      }
    };

    updateScrollSpy();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <header
      data-stuck={isStuck ? 'true' : 'false'}
      className="editorial-header sticky top-0 z-30 w-full pt-[env(safe-area-inset-top)]"
    >
      <div className="mx-auto max-w-[1280px] h-16 sm:h-[68px] px-5 sm:px-8 flex items-center justify-between gap-6">
        <a
          href="#top"
          aria-label="Kiri Counter — Back to top"
          className="inline-flex items-center h-11 sm:h-9 rounded-[6px] focus-editorial shrink-0"
        >
          <BrandLogo />
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? 'location' : undefined}
                className={[
                  'relative h-9 inline-flex items-center text-[13.5px] font-medium tracking-[0.005em] leading-[1.42] transition-colors duration-150 focus-editorial rounded-[4px]',
                  active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary',
                ].join(' ')}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={[
                    'absolute inset-x-0 bottom-0.5 h-[1.5px] bg-lacquer transition-opacity duration-200',
                    active ? 'opacity-100' : 'opacity-0',
                  ].join(' ')}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:block w-[218px]">
            <Combobox
              value={season}
              onChange={onSeasonChange}
              options={SEASON_OPTIONS}
              ariaLabel="Select seasonal menu"
              menuAlign="right"
            />
          </div>

          <Button
            variant="primary"
            size="standard"
            onClick={onOpenReservation}
          >
            Reserve
          </Button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden h-11 w-11 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-[6px] border border-hairline-strong bg-paper-elevated text-ink-primary focus-editorial"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation disclosure: direct 1-tap season buttons (no nested combobox) */}
      <div
        className="collapsible-body lg:hidden bg-paper-elevated"
        data-open={mobileMenuOpen ? 'true' : 'false'}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="overflow-hidden"
          style={{
            visibility: mobileMenuOpen ? 'visible' : 'hidden',
            transition: mobileMenuOpen ? 'visibility 0ms' : 'visibility 0ms 220ms',
          }}
        >
          <div className="px-5 py-4 space-y-4 border-b border-hairline">
            <div className="md:hidden">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Seasonal menu
              </p>
              <div className="grid grid-cols-1 gap-2">
                {SEASON_OPTIONS.map((opt) => {
                  const active = opt.value === season;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onSeasonChange(opt.value);
                        setMobileMenuOpen(false);
                      }}
                      className={[
                        'min-h-[44px] w-full px-3.5 py-2 rounded-[6px] border text-left flex items-center justify-between gap-3 transition-colors duration-150 focus-editorial',
                        active
                          ? 'border-[#8C3D28]/35 bg-[#8C3D28]/[0.07] text-ink-primary'
                          : 'border-hairline bg-paper-canvas text-ink-secondary',
                      ].join(' ')}
                    >
                      <span className="text-sm font-medium leading-[1.42]">{opt.label}</span>
                      <span className="font-mono text-xs text-ink-muted tabular-nums leading-[1.42]">
                        {opt.meta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] px-3 rounded-[6px] border border-hairline bg-paper-canvas flex items-center text-sm font-medium text-ink-primary leading-[1.42] focus-editorial"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
