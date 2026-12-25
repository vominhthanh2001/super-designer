import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GLAZE_FAMILIES, STORY_CHAPTERS, type GlazeFamily } from '../data/studioData';
import { RevealRegion, RevealItem } from './ui/RevealRegion';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface StorySectionProps {
  onSelectGlaze: (glaze: Exclude<GlazeFamily, 'all'>) => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Scroll Recipe #8: Continuous Scroll-Coupled Split Storytelling Stage (desktop >= 1024px).
 * Drives CSS vars --scroll-p and per-chapter --layer-p directly via scroll-only rAF
 * (0 React setState per pixel, 0 idle CPU) for progressive clip-path curtain wipes,
 * depth scale settle, parallax caption plate, and GPU progress hairline.
 */
export function StorySection({ onSelectGlaze }: StorySectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      stage.style.setProperty('--scroll-p', '1');
      imgRefs.current.forEach((img, idx) => {
        if (img) img.style.setProperty('--layer-p', idx === 0 ? '1' : '0');
      });
      return;
    }

    let rafId = 0;
    let lastActive = 0;

    const update = () => {
      rafId = 0;
      const rect = track.getBoundingClientRect();
      const viewH = window.innerHeight;
      const scrollable = Math.max(1, rect.height - viewH * 0.52);
      const rawProgress = clamp01((viewH * 0.34 - rect.top) / scrollable);

      stage.style.setProperty('--scroll-p', rawProgress.toFixed(4));

      // Chapter 0 stays revealed as base; chapters 1 & 2 wipe smoothly upward via clip-path
      const p1 = clamp01((rawProgress - 0.14) / 0.36);
      const p2 = clamp01((rawProgress - 0.56) / 0.34);
      imgRefs.current[0]?.style.setProperty('--layer-p', '1');
      imgRefs.current[1]?.style.setProperty('--layer-p', p1.toFixed(4));
      imgRefs.current[2]?.style.setProperty('--layer-p', p2.toFixed(4));

      const nextActive = p2 >= 0.48 ? 2 : p1 >= 0.48 ? 1 : 0;
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveIdx(nextActive);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleGlazeClick = (glazeId: Exclude<GlazeFamily, 'all'>) => {
    onSelectGlaze(glazeId);
    smoothScrollTo('san-pham');
  };

  const scrollToStep = (idx: number) => {
    const el = stepRefs.current[idx];
    if (el) smoothScrollTo(el, 520);
  };

  return (
    <section id="cau-chuyen" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <RevealRegion direction="from-top" className="max-w-[72ch] mb-12 lg:mb-16">
          <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.015em] leading-[1.28] text-ink [text-wrap:balance]">
            Từ nắm đất ướt đến tiếng gõ đanh của lò nung
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-[1.65] text-ink-secondary">
            Mỗi món gốm rời xưởng đi qua đúng ba chặng chậm rãi. Không khuôn ép hàng loạt, giữ trọn
            dấu vân tay và sự khác biệt nhẹ của lửa.
          </p>
        </RevealRegion>

        {/* Continuous scroll-coupled split stage on desktop; stacked photo + text on mobile */}
        <div ref={trackRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 divide-y divide-line">
            {STORY_CHAPTERS.map((ch, idx) => {
              const active = idx === activeIdx;
              return (
                <article
                  key={ch.id}
                  data-step-idx={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onClick={() => scrollToStep(idx)}
                  className={[
                    'py-8 first:pt-0 lg:min-h-[340px] flex flex-col justify-center cursor-pointer transition-opacity duration-300',
                    active ? 'opacity-100' : 'lg:opacity-50 hover:opacity-85',
                  ].join(' ')}
                >
                  {/* Mobile inline image per chapter */}
                  <div className="mb-5 lg:hidden overflow-hidden rounded-card border border-line bg-band aspect-[4/3]">
                    <img
                      src={ch.image}
                      alt={ch.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono text-xs font-medium tracking-[0.12em] text-kiln tabular-nums">
                      {ch.index}
                    </span>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      {ch.metric}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-medium text-ink leading-[1.3]">
                    {ch.title}
                  </h3>

                  <p className="mt-3 text-[15px] leading-[1.68] text-ink-secondary">
                    {ch.summary}
                  </p>

                  <p className="mt-3 pl-4 border-l border-line-strong text-sm leading-[1.65] text-ink-muted">
                    {ch.detail}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Sticky scroll-coupled curtain-wipe visual stage */}
          <div ref={stageRef} className="hidden lg:block lg:col-span-7 sticky top-24">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-band">
              {STORY_CHAPTERS.map((ch, idx) => (
                <img
                  key={ch.id}
                  ref={(el) => {
                    imgRefs.current[idx] = el;
                  }}
                  src={ch.image}
                  alt={ch.caption}
                  style={{ zIndex: idx + 1 }}
                  className="scroll-stage-img absolute inset-0 h-full w-full object-cover"
                />
              ))}

              {/* Subtle depth-parallax chapter datum inside frame bottom-left */}
              <div className="scroll-stage-caption pointer-events-none absolute left-4 bottom-4 z-10 rounded-control border border-line/80 bg-surface/95 px-3 py-1.5 text-xs text-ink">
                <span className="font-mono font-medium text-kiln tabular-nums mr-2">
                  {STORY_CHAPTERS[activeIdx].index}/03
                </span>
                <span className="font-medium">{STORY_CHAPTERS[activeIdx].title}</span>
              </div>
            </div>

            {/* Continuous GPU progress hairline coupled to --scroll-p */}
            <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-band" aria-hidden="true">
              <div className="scroll-progress-fill h-full w-full bg-kiln" />
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-4 text-xs text-ink-muted">
              <span>{STORY_CHAPTERS[activeIdx].caption}</span>
              <div className="flex items-center gap-2 shrink-0" role="tablist" aria-label="Chọn chặng câu chuyện">
                {STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    aria-label={`Xem chặng ${ch.title}`}
                    onClick={() => scrollToStep(idx)}
                    className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded transition-colors duration-150 ${
                      idx === activeIdx
                        ? 'text-kiln font-medium'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {ch.index}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Glaze Specimen Strip */}
        <div className="mt-16 lg:mt-20 pt-12 border-t border-line">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-7">
            <h3 className="font-display text-xl sm:text-2xl font-medium text-ink">
              Bốn dòng men gốc tại xưởng
            </h3>
            <span className="text-xs text-ink-muted">
              Chọn một dòng men để lọc nhanh cửa hàng bên dưới
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GLAZE_FAMILIES.map((g, idx) => (
              <RevealItem key={g.id} index={idx}>
                <button
                  type="button"
                  onClick={() => handleGlazeClick(g.id)}
                  className="group flex h-full w-full flex-col justify-between rounded-card border border-line bg-canvas p-5 text-left hover:border-kiln/55 hover:bg-band/55 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kiln/35 touch-manipulation"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="h-8 w-8 rounded-full border shrink-0"
                        style={{ backgroundColor: g.swatch, borderColor: g.swatchBorder }}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs text-ink-muted tabular-nums">
                        {g.temp}
                      </span>
                    </div>
                    <h4 className="mt-4 font-display text-lg font-medium text-ink leading-[1.35]">
                      {g.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-ink-muted">{g.origin}</p>
                    <p className="mt-2.5 text-sm leading-[1.58] text-ink-secondary">
                      {g.description}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-kiln">
                    <span>Xem món {g.name.toLowerCase()}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </RevealItem>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
