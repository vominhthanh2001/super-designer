import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { MEDIA_ASSETS, SeasonMenuData, formatVnd } from '../data/omakaseData';
import { Button } from './ui/Button';
import { PageTransition } from './ui/PageTransition';
import { RevealRegion } from './ui/RevealRegion';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface HeroSectionProps {
  menu: SeasonMenuData;
  onOpenReservation: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ menu, onOpenReservation }) => {
  return (
    <section
      id="top"
      className="relative pt-8 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-hairline"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-12 items-center">
          {/* Left architectural editorial text column (5 of 12 cols) */}
          <RevealRegion direction="from-left" immediate className="lg:col-span-5">
            <PageTransition transitionKey={menu.id} skipInitial>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted leading-[1.42]">
                {menu.heroEyebrow}
              </p>

              <h1 className="mt-4 font-display font-medium text-ink-primary tracking-[-0.02em] leading-[1.18] text-[clamp(2.25rem,4.2vw,3.55rem)]">
                {menu.heroTitle}
              </h1>

              <p className="mt-6 text-[15px] sm:text-base text-ink-secondary leading-[1.65] max-w-[44ch]">
                {menu.heroLead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="standard" onClick={onOpenReservation}>
                  Đặt bàn tối nay
                </Button>
                <Button
                  variant="secondary"
                  size="standard"
                  trailingIcon={<ArrowDownRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />}
                  onClick={() => smoothScrollTo('thuc-don')}
                >
                  Xem 6 món mùa này
                </Button>
              </div>

              {/* Quiet inline architectural metadata strip */}
              <dl className="mt-10 pt-6 border-t border-hairline grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-4">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                    Hai đợt tối
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                    18:00 · 20:30
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                    Quầy chính
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                    08 chỗ ngồi
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                    Thực đơn
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                    {formatVnd(menu.menuPriceVnd)}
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
                  alt="Quầy gỗ óc chó và đá travertine tám chỗ tại Sương Bếp Huế dưới ánh sáng sớm"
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
