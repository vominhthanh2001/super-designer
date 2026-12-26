import React, { useEffect, useRef, useState } from 'react';
import { CRAFT_CHAPTERS } from '../data/omakaseData';
import { RevealRegion } from './ui/RevealRegion';
import { smoothScrollTo } from './ui/useSmoothScroll';

export const CraftNarrative: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (stageRef.current) {
        stageRef.current.style.setProperty('--scroll-p', '1');
        stageRef.current.style.setProperty('--ch1-p', '1');
        stageRef.current.style.setProperty('--ch2-p', '1');
        stageRef.current.style.setProperty('--ch3-p', '1');
      }
      return;
    }

    let rafId: number | null = null;
    let lastActive = 0;

    // On mobile (< 1024px) the desktop stage is hidden — use zero-layout-read IntersectionObserver
    // so mobile scrolling stays 100% compositor-only with zero CSS var invalidations.
    const chapterEls = CRAFT_CHAPTERS.map((ch) => document.getElementById(`chapter-${ch.id}`)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const mobileObserver = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth >= 1024) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = chapterEls.indexOf(entry.target as HTMLElement);
            if (idx >= 0 && idx !== lastActive) {
              lastActive = idx;
              setActiveIndex(idx);
            }
          }
        }
      },
      { threshold: 0.35 }
    );
    chapterEls.forEach((el) => mobileObserver.observe(el));

    const updateProgress = () => {
      rafId = null;
      if (window.innerWidth < 1024) return;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

      const scrollable = Math.max(1, rect.height - window.innerHeight * 0.62);
      const raw = (window.innerHeight * 0.24 - rect.top) / scrollable;
      const p = Math.max(0, Math.min(1, raw));

      const ch1 = Math.max(0, Math.min(1, p / 0.34));
      const ch2 = Math.max(0, Math.min(1, (p - 0.28) / 0.34));
      const ch3 = Math.max(0, Math.min(1, (p - 0.62) / 0.34));

      stage.style.setProperty('--scroll-p', p.toFixed(4));
      stage.style.setProperty('--ch1-p', ch1.toFixed(4));
      stage.style.setProperty('--ch2-p', ch2.toFixed(4));
      stage.style.setProperty('--ch3-p', ch3.toFixed(4));

      const nextActive = ch3 > 0.45 ? 2 : ch2 > 0.45 ? 1 : 0;
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveIndex(nextActive);
      }
    };

    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      mobileObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentChapter = CRAFT_CHAPTERS[activeIndex];

  return (
    <section
      id="ritual"
      className="editorial-section bg-paper-band border-y border-hairline"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 pb-12 sm:pb-14 border-b border-hairline">
          <RevealRegion direction="from-left" className="lg:col-span-6">
            <h2 className="font-display font-normal text-ink-primary tracking-[-0.02em] leading-[1.18] text-[clamp(1.85rem,3vw,2.65rem)]">
              Ritual of the eight-seat counter
            </h2>
            <p className="mt-2 font-mono text-xs text-ink-muted leading-[1.45]">
              From 5:30 AM coastal deliveries to the closing tea pour for eight guests
            </p>
          </RevealRegion>

          <div className="lg:col-span-6 flex items-end lg:justify-end">
            <div className="inline-flex flex-wrap items-center gap-2 sm:gap-5">
              {CRAFT_CHAPTERS.map((ch, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => smoothScrollTo(`chapter-${ch.id}`)}
                    className={[
                      'min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 px-2 sm:px-1.5 inline-flex items-center gap-1.5 text-xs transition-colors duration-150 focus-editorial border-b-[1.5px]',
                      isActive
                        ? 'border-lacquer text-ink-primary font-medium'
                        : 'border-transparent text-ink-muted hover:text-ink-primary',
                    ].join(' ')}
                  >
                    <span className="font-mono tabular-nums text-lacquer">{ch.indexLabel}</span>
                    <span className="leading-[1.42]">{ch.shortNavLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Continuous scroll-coupled Split Stage (Desktop sticky + Mobile stacked pairs) */}
        <div ref={trackRef} className="mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-12 items-start">
          {/* Left Narrative Chapters */}
          <div className="lg:col-span-5 space-y-12 lg:space-y-0">
            {CRAFT_CHAPTERS.map((chapter, idx) => {
              const isCurrent = activeIndex === idx;
              return (
                <article
                  key={chapter.id}
                  id={`chapter-${chapter.id}`}
                  className="card-contain scroll-mt-24 lg:min-h-[58svh] flex flex-col justify-center py-2 lg:py-10"
                >
                  {/* Mobile inline photo pair (also shown under prefers-reduced-motion) */}
                  <div className="craft-inline-media lg:hidden mb-6 aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-[8px] border border-hairline bg-paper-elevated">
                    <img
                      src={chapter.image}
                      alt={chapter.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div
                    className={[
                      'pl-4 border-l transition-colors duration-200',
                      isCurrent ? 'border-lacquer' : 'border-hairline-strong',
                    ].join(' ')}
                  >
                    <p className="font-mono text-xs font-medium tracking-[0.06em] uppercase text-lacquer tabular-nums leading-[1.42]">
                      Act {chapter.indexLabel} · {chapter.ritualTime}
                    </p>
                    <h3 className="mt-2 font-display text-[26px] sm:text-[29px] font-normal tracking-[-0.02em] leading-[1.2] text-ink-primary">
                      {chapter.title}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-ink-secondary leading-[1.45]">
                      {chapter.subtitle}
                    </p>
                    <p className="mt-4 text-[15px] text-ink-secondary leading-[1.68] max-w-[46ch]">
                      {chapter.body}
                    </p>

                    {/* Craft measurement paired directly with human-tangible sensory meaning */}
                    <div className="mt-6 pt-4 border-t border-hairline space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[11px] uppercase tracking-[0.06em] text-ink-muted leading-[1.42]">
                          {chapter.metricLabel}
                        </span>
                        <span className="font-mono text-sm font-medium text-ink-primary tabular-nums leading-[1.42]">
                          {chapter.metricValue}
                        </span>
                      </div>
                      <p className="text-sm text-ink-primary leading-[1.55]">
                        {chapter.metricMeaning}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Continuous Scroll-Coupled Visual Stage (Desktop >= 1024px) */}
          <div className="craft-desktop-stage hidden lg:block lg:col-span-6 lg:col-start-7 lg:sticky lg:top-[88px]">
            <div ref={stageRef} className="max-w-[460px] ml-auto">
              {/* Continuous GPU progress hairline with visible hairline track */}
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted tabular-nums leading-[1.42]">
                  Ritual progression · {currentChapter.indexLabel} / 03
                </span>
                <div className="h-[2px] w-36 bg-[var(--hairline-strong)] overflow-hidden rounded-full">
                  <div className="craft-progress-bar h-full w-full bg-lacquer" />
                </div>
              </div>

              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] border border-hairline bg-paper-elevated">
                <div className="craft-curtain-layer absolute inset-0 overflow-hidden">
                  <img
                    src={CRAFT_CHAPTERS[0].image}
                    alt={CRAFT_CHAPTERS[0].caption}
                    decoding="async"
                    className="craft-plate-scale-1 h-full w-full object-cover"
                  />
                </div>

                <div className="craft-curtain-layer craft-curtain-2 absolute inset-0 overflow-hidden">
                  <img
                    src={CRAFT_CHAPTERS[1].image}
                    alt={CRAFT_CHAPTERS[1].caption}
                    decoding="async"
                    className="craft-plate-scale-2 h-full w-full object-cover"
                  />
                </div>

                <div className="craft-curtain-layer craft-curtain-3 absolute inset-0 overflow-hidden">
                  <img
                    src={CRAFT_CHAPTERS[2].image}
                    alt={CRAFT_CHAPTERS[2].caption}
                    decoding="async"
                    className="craft-plate-scale-3 h-full w-full object-cover"
                  />
                </div>

                {/* Scrim + Secondary-plane parallax metadata plate */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1A1816]/88 via-[#1A1816]/50 to-transparent"
                />
                <div className="craft-parallax-plate absolute inset-x-0 bottom-0 p-5 text-[#FCFBF8]">
                  <div key={currentChapter.id} className="craft-caption-fade">
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE4] tabular-nums leading-[1.42]">
                      <span>{currentChapter.ritualTime}</span>
                      <span>{currentChapter.metricValue}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium leading-[1.45] text-[#FCFBF8]">
                      {currentChapter.caption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
