import { useEffect, useRef, useState } from 'react';
import { SIGNAL_STAGES } from '../data/studioData';
import {
  SignalStageOnePlate,
  SignalStageThreePlate,
  SignalStageTwoPlate,
} from './Schematics';
import { launchSignalPulse, pulseElement } from './ui/tactileFeedback';
import { smoothScrollTo } from './ui/useSmoothScroll';

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

// Target scroll-progress plateaus where each stage is 100% revealed cleanly
const STAGE_TARGET_PROGRESS = [0.04, 0.52, 0.96] as const;

export function SignalChainStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const telemetryPlateRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stagePulseSeq, setStagePulseSeq] = useState(0);
  const activeIndexRef = useRef(0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.56);
      const rawProgress = clamp01((window.innerHeight * 0.28 - rect.top) / totalScrollable);

      // Non-overlapping shutter windows with generous plateaus for Stage 01, 02, and 03
      const stage1 = clamp01(0.55 + rawProgress * 1.4);
      const stage2 = clamp01((rawProgress - 0.18) / 0.26);
      const stage3 = clamp01((rawProgress - 0.62) / 0.26);

      const nextIndex = rawProgress < 0.31 ? 0 : rawProgress < 0.74 ? 1 : 2;
      const localP =
        nextIndex === 0 ? stage1 : nextIndex === 1 ? stage2 : stage3;

      stage.style.setProperty('--scroll-p', rawProgress.toFixed(4));
      stage.style.setProperty('--stage-1', stage1.toFixed(4));
      stage.style.setProperty('--stage-2', stage2.toFixed(4));
      stage.style.setProperty('--stage-3', stage3.toFixed(4));
      stage.style.setProperty('--active-p', localP.toFixed(4));

      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    setStagePulseSeq((seq) => seq + 1);
    pulseElement(telemetryPlateRef.current, 'meter');
  }, [activeIndex]);

  const currentStage = SIGNAL_STAGES[activeIndex] ?? SIGNAL_STAGES[0];

  const handleJumpStage = (idx: number, triggerEl?: HTMLElement | null) => {
    pulseElement(triggerEl, 'detent');
    if (telemetryPlateRef.current) {
      launchSignalPulse(triggerEl, telemetryPlateRef.current);
    }
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTopDoc = window.scrollY + rect.top;
    const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.56);
    const targetP = STAGE_TARGET_PROGRESS[idx] ?? 0;
    const destY = trackTopDoc - window.innerHeight * 0.28 + targetP * totalScrollable;
    smoothScrollTo(destY);
  };

  const handleMobileStageToggle = (idx: number, triggerEl?: HTMLElement | null) => {
    setActiveIndex(idx);
    activeIndexRef.current = idx;
    pulseElement(triggerEl, 'detent');
  };

  return (
    <section
      id="signal-chain"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)] bg-surface-primary/45"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              02 / Mastering Signal Chain
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Three continuous analog stages, zero digital harshness.
            </h2>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-sm leading-[1.65] text-ink-secondary">
              From Class-A tube warmth to passive inductor sculpting and 1/4&quot; master tape cohesion before final high-resolution conversion.
            </p>
          </div>
        </div>

        {/* Desktop scroll-coupled 2-column stage */}
        <div
          ref={trackRef}
          className="signal-stage-desktop hidden lg:grid lg:grid-cols-12 gap-12 items-start"
        >
          {/* Left 5 columns: 3 calibrated sensory + technical chapter detents */}
          <div className="lg:col-span-5 divide-y divide-[rgba(255,255,255,0.08)]">
            {SIGNAL_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.code}
                  type="button"
                  aria-pressed={isActive}
                  onClick={(event) => handleJumpStage(idx, event.currentTarget)}
                  className="w-full min-h-[340px] py-12 text-left flex flex-col justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
                >
                  <div
                    className={`pl-5 border-l-2 transition-colors duration-200 ${
                      isActive
                        ? 'border-tube-bright'
                        : 'border-[rgba(255,255,255,0.1)] group-hover:border-[rgba(255,255,255,0.28)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-xs tracking-[0.08em] ${
                          isActive ? 'text-tube-bright' : 'text-ink-muted'
                        }`}
                      >
                        {stage.code}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-ink-secondary">
                        {stage.metricLabel}:{' '}
                        <strong className="text-ink-primary font-medium">
                          {stage.metricValue}
                        </strong>
                      </span>
                    </div>

                    <h3
                      className={`mt-3 font-display text-2xl font-semibold leading-[1.24] transition-colors duration-150 ${
                        isActive ? 'text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary'
                      }`}
                    >
                      {stage.title}
                    </h3>

                    <p className="mt-1.5 text-sm font-medium text-tube-bright">
                      {stage.sensoryEffect}
                    </p>

                    <p className="mt-3 text-sm leading-[1.65] text-ink-secondary">
                      {stage.detail}
                    </p>

                    <p className="mt-3 font-mono text-xs text-ink-muted">
                      {stage.metricMeaning}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 7 columns: Sticky continuous --scroll-p shutter monitor */}
          <div className="lg:col-span-7 sticky top-[calc(var(--header-h)+24px)] self-start">
            <div
              ref={stageRef}
              className="surface-card rounded-[6px] overflow-hidden"
            >
              <div className="relative px-5 py-3.5 border-b border-[rgba(255,255,255,0.08)] bg-surface-primary flex items-center justify-between gap-4 overflow-hidden">
                {stagePulseSeq > 0 && (
                  <span
                    key={`stage-hdr-pulse-${stagePulseSeq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-tube/30 relay-pulse-overlay"
                  />
                )}
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-primary">
                  {currentStage.code} · {currentStage.hardwareTag}
                </span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                  {SIGNAL_STAGES.map((st, idx) => (
                    <button
                      key={st.code}
                      type="button"
                      onClick={(event) => handleJumpStage(idx, event.currentTarget)}
                      aria-label={`Jump to ${st.code}: ${st.title}`}
                      className={`min-h-[32px] px-2.5 py-1 leading-[1.45] border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
                        idx === activeIndex
                          ? 'border-tube-bright/60 text-tube-bright bg-tube/10'
                          : 'border-[rgba(255,255,255,0.1)] text-ink-muted hover:text-ink-primary'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full aspect-[3/2] overflow-hidden bg-[#0E1014]">
                <div className="absolute inset-0 signal-stage-layer-1">
                  <SignalStageOnePlate />
                </div>

                <div className="absolute inset-0 signal-stage-layer-2">
                  <SignalStageTwoPlate />
                </div>

                <div className="absolute inset-0 signal-stage-layer-3">
                  <SignalStageThreePlate />
                </div>

                {/* Directional floor scrim keeping bottom telemetry plate crisp */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090A0C]/95 via-[#090A0C]/65 to-transparent"
                />

                {/* Secondary-plane parallax telemetry plate (unobstructed clear zone) */}
                <div className="pointer-events-none absolute left-5 right-5 bottom-4 signal-parallax-plate">
                  <div
                    ref={telemetryPlateRef}
                    className="flex items-end justify-between gap-4"
                  >
                    <div className="px-3.5 py-2.5 bg-[#090A0C]/92 border border-[rgba(255,255,255,0.14)] rounded-[4px] max-w-[68%]">
                      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-tube-bright">
                        {currentStage.code} · {currentStage.title}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-ink-primary leading-[1.38]">
                        {currentStage.sensoryEffect}
                      </p>
                    </div>
                    <div className="px-3.5 py-2.5 bg-[#090A0C]/92 border border-[rgba(255,255,255,0.14)] rounded-[4px] text-right shrink-0">
                      <p className="font-mono text-[11px] text-ink-muted">
                        {currentStage.metricLabel}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-medium text-ink-primary tabular-nums">
                        {currentStage.metricValue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-[3px] w-full bg-[rgba(255,255,255,0.07)] overflow-hidden">
                <div className="h-full w-full bg-tube-bright signal-progress-bar" />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile, Tablet (< 1024px) & reduced-motion fallback */}
        <div className="signal-stage-stacked lg:hidden space-y-8">
          {SIGNAL_STAGES.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={stage.code}
                type="button"
                aria-pressed={isSelected}
                onClick={(event) => handleMobileStageToggle(idx, event.currentTarget)}
                className={`block w-full text-left surface-card rounded-[6px] overflow-hidden border-l-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${
                  isSelected
                    ? 'border-l-tube-bright'
                    : 'border-l-[rgba(255,255,255,0.12)]'
                }`}
              >
                <div className="relative w-full aspect-[3/2] bg-[#0E1014] overflow-hidden">
                  {idx === 0 && <SignalStageOnePlate />}
                  {idx === 1 && <SignalStageTwoPlate />}
                  {idx === 2 && <SignalStageThreePlate />}
                </div>
                <div className="relative p-5 border-t border-[rgba(255,255,255,0.08)] space-y-2 overflow-hidden">
                  {isSelected && stagePulseSeq > 0 && (
                    <span
                      key={`mob-stage-pulse-${stage.code}-${stagePulseSeq}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-tube/20 relay-pulse-overlay"
                    />
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-tube-bright">
                      {stage.code} · {stage.hardwareTag}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-ink-primary">
                      {stage.metricValue}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-[1.28] text-ink-primary">
                    {stage.title}
                  </h3>
                  <p className="text-sm font-medium text-tube-bright">
                    {stage.sensoryEffect}
                  </p>
                  <p className="text-sm leading-[1.6] text-ink-secondary">
                    {stage.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
