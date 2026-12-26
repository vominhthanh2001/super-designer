import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import {
  MEDIA_ASSETS,
  SeasonMenuData,
  buildAvailabilityVerdict,
  formatUsd,
  getSlotsForDate,
} from '../data/omakaseData';
import { Button } from './ui/Button';
import { PageTransition } from './ui/PageTransition';
import { RevealRegion } from './ui/RevealRegion';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface HeroSectionProps {
  menu: SeasonMenuData;
  onOpenReservation: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ menu, onOpenReservation }) => {
  const tonightSlots = getSlotsForDate(menu, 'tonight');
  const tonightVerdict = buildAvailabilityVerdict(tonightSlots, 'tonight', { omitPrefix: true });

  return (
    <section
      id="top"
      className="relative pt-7 pb-14 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24 border-b border-hairline"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-12 items-center">
          {/* Left architectural editorial column (5 of 12 cols) */}
          <RevealRegion direction="from-left" immediate className="lg:col-span-5">
            <PageTransition transitionKey={menu.id} skipInitial>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-ink-muted leading-[1.42]">
                {menu.heroEyebrow}
              </p>

              <h1 className="mt-3.5 font-display font-normal text-ink-primary tracking-[-0.025em] leading-[1.12] text-[clamp(2.05rem,3.3vw,3.15rem)]">
                <span className="block">{menu.heroTitleLines[0]}</span>
                <span className="block">{menu.heroTitleLines[1]}</span>
              </h1>

              <p className="mt-5 text-[15px] sm:text-[15.5px] text-ink-secondary leading-[1.65] max-w-[43ch]">
                {menu.heroLead}
              </p>

              {/* Calm editorial seating verdict answering tonight's availability in 2 seconds */}
              <div className="mt-6 pl-4 border-l-2 border-[#8C3D28]/80 py-0.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-lacquer leading-[1.4]">
                  Tonight at the counter
                </p>
                <p className="mt-1 text-[14px] text-ink-primary leading-[1.52]">
                  {tonightVerdict}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="standard" onClick={onOpenReservation}>
                  Reserve tonight
                </Button>
                <Button
                  variant="secondary"
                  size="standard"
                  trailingIcon={<ArrowDownRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />}
                  onClick={() => smoothScrollTo('menu')}
                >
                  Explore 6 courses
                </Button>
              </div>

              {/* Quiet architectural overview strip with clean single-line alignment */}
              <dl className="mt-9 pt-6 border-t border-hairline grid grid-cols-2 sm:grid-cols-[1.28fr_1fr_0.92fr] gap-x-5 gap-y-4">
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[11px] uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                    Nightly Seatings
                  </dt>
                  <dd className="mt-1 font-mono text-[13px] font-medium text-ink-primary tabular-nums leading-[1.42] whitespace-nowrap">
                    6:00 PM · 8:30 PM
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                    Walnut Counter
                  </dt>
                  <dd className="mt-1 font-mono text-[13px] font-medium text-ink-primary tabular-nums leading-[1.42] whitespace-nowrap">
                    8 hearth seats
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                    6-Course Tasting
                  </dt>
                  <dd className="mt-1 font-mono text-[13px] font-medium text-ink-primary tabular-nums leading-[1.42] whitespace-nowrap">
                    {formatUsd(menu.menuPriceUsd)} / guest
                  </dd>
                </div>
              </dl>
            </PageTransition>
          </RevealRegion>

          {/* Right 7-column framed counter photograph with editorial curtain unveil */}
          <RevealRegion direction="curtain" delayMs={80} immediate className="lg:col-span-7">
            <figure>
              <div className="aspect-[3/2] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-band">
                <img
                  src={MEDIA_ASSETS.heroCounter}
                  alt="Eight-seat black walnut and honed travertine counter at Kiri Counter in Portland bathed in soft morning light"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted leading-[1.45]">
                <span>{menu.counterCaption}</span>
                <span className="font-mono tabular-nums">{menu.period}</span>
              </figcaption>
            </figure>
          </RevealRegion>
        </div>
      </div>
    </section>
  );
};
