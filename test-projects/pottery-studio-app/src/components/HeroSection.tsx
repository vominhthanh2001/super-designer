import { ArrowDownRight, CalendarDays } from 'lucide-react';
import { RevealRegion } from './ui/RevealRegion';
import { STUDIO_MEDIA } from '../data/studioData';
import { smoothScrollTo } from './ui/useSmoothScroll';

/**
 * Editorial Split-Stage Hero:
 * - Left copy column enters from-left (never blanket bottom-up)
 * - Right studio photo enters via architectural clip-path curtain unveil
 * - Bounded in 100svh budget so both headline, primary CTA, and photo fit cleanly above the fold.
 */
export function HeroSection() {
  return (
    <section
      id="top"
      aria-label="Giới thiệu xưởng gốm Mộc Sương"
      className="relative border-b border-line bg-canvas"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 items-center">
        {/* Left copy column */}
        <RevealRegion direction="from-left" immediate className="lg:col-span-5 space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-kiln">
            Đà Lạt · Lò nung củi 1.240°C
          </p>

          <h1 className="font-display text-[34px] sm:text-[42px] lg:text-[44px] font-medium tracking-[-0.02em] leading-[1.24] text-ink">
            <span className="headline-line-mask">Đất mộc phố núi,</span>
            <br />
            <span className="headline-line-mask italic font-normal text-ink-secondary lg:whitespace-nowrap">
              ấm trong từng nếp tay.
            </span>
          </h1>

          <p className="max-w-[44ch] text-[15px] sm:text-base leading-[1.68] text-ink-secondary">
            Tiệm gốm thủ công núp sau hàng thông đường Mimosa. Mình làm đồ dùng hằng ngày bằng
            đất cao nguyên, men tro củi và mở xưởng đón bạn ghé nặn gốm mỗi cuối tuần.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => smoothScrollTo('san-pham')}
              className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control bg-kiln px-5 text-sm font-medium leading-[1.4] text-white hover:bg-kiln-hover active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kiln/40 touch-manipulation"
            >
              <span>Xem gốm đang bán</span>
              <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => smoothScrollTo('workshop')}
              className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-control border border-line-strong bg-surface px-4 text-sm font-medium leading-[1.4] text-ink hover:bg-band active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 touch-manipulation"
            >
              <CalendarDays className="w-4 h-4 text-ink-secondary shrink-0" aria-hidden="true" />
              <span>Lịch workshop</span>
            </button>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5 text-xs">
            <div>
              <dt className="text-ink-muted">Nhiệt lò</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-ink tabular-nums">
                1.240°C
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Dòng men</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-ink tabular-nums">
                4 men gốc
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Dỡ lò</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
                Mỗi Thứ 6
              </dd>
            </div>
          </dl>
        </RevealRegion>

        {/* Right visual stage with architectural curtain unveil */}
        <RevealRegion direction="curtain" immediate delayMs={80} className="lg:col-span-7">
          <figure className="space-y-2.5">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-card border border-line bg-band">
              <img
                src={STUDIO_MEDIA.hero}
                alt="Không gian xưởng gốm Mộc Sương tại Đà Lạt đón nắng sáng qua cửa gỗ nhìn ra đồi thông"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>Gian xưởng gỗ đường Mimosa lúc 7 giờ 30 sáng</span>
              <span className="font-mono tabular-nums">42/7 Mimosa · P.10, Đà Lạt</span>
            </figcaption>
          </figure>
        </RevealRegion>
      </div>
    </section>
  );
}
