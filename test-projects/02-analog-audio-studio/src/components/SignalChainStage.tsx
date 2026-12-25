import { useEffect, useRef, useState } from 'react';
import { SIGNAL_STAGES } from '../data/studioData';
import {
  SignalStageOnePlate,
  SignalStageThreePlate,
  SignalStageTwoPlate,
} from './Schematics';
import { RevealItem, RevealRegion } from './ui/RevealRegion';
import { smoothScrollTo } from './ui/useSmoothScroll';

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

export function SignalChainStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.58);
      const rawProgress = clamp01((window.innerHeight * 0.34 - rect.top) / totalScrollable);

      // Continuous normalized stage shutters without React per-pixel state churn
      const stage1 = clamp01(0.45 + rawProgress * 1.4);
      const stage2 = clamp01((rawProgress - 0.22) / 0.32);
      const stage3 = clamp01((rawProgress - 0.6) / 0.32);

      const nextIndex = rawProgress < 0.36 ? 0 : rawProgress < 0.74 ? 1 : 2;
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

  const currentStage = SIGNAL_STAGES[activeIndex] ?? SIGNAL_STAGES[0];

  const handleJumpStage = (idx: number) => {
    const stepNode = stepRefs.current[idx];
    if (stepNode) {
      smoothScrollTo(stepNode);
    }
  };

  return (
    <section
      id="chuoi-tin-hieu"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)] bg-surface-primary/45"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
          <RevealRegion direction="from-left" className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              02 / Chuỗi tín hiệu Mastering
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Ba tầng analog liền mạch từ đầu vào đến bản master.
            </h2>
          </RevealRegion>

          <RevealRegion
            direction="from-right"
            delayMs={60}
            className="lg:col-span-4 lg:col-start-9"
          >
            <p className="text-sm leading-[1.65] text-ink-secondary">
              Cuộn theo từng tầng để kiểm tra cửa chớp mạch điện, ổn định pha tần số và cân chỉnh băng từ 1/4 inch.
            </p>
          </RevealRegion>
        </div>

        {/* Desktop scroll-coupled 2-column stage */}
        <div
          ref={trackRef}
          className="hidden lg:grid lg:grid-cols-12 gap-12 items-start"
        >
          {/* Left 5 columns: 3 calibrated chapter detents */}
          <div className="lg:col-span-5 divide-y divide-[rgba(255,255,255,0.08)]">
            {SIGNAL_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.code}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleJumpStage(idx)}
                  className="w-full min-h-[250px] py-10 text-left flex flex-col justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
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
                        {stage.metricLabel}: <strong className="text-ink-primary font-medium">{stage.metricValue}</strong>
                      </span>
                    </div>

                    <h3
                      className={`mt-3 font-display text-2xl font-semibold leading-[1.24] transition-colors duration-150 ${
                        isActive ? 'text-ink-primary' : 'text-ink-secondary group-hover:text-ink-primary'
                      }`}
                    >
                      {stage.title}
                    </h3>

                    <p className="mt-1.5 text-sm font-medium text-tube-bright/95">
                      {stage.subtitle}
                    </p>

                    <p className="mt-3 text-sm leading-[1.65] text-ink-secondary">
                      {stage.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right 7 columns: Sticky continuous --scroll-p shutter monitor */}
          <div className="lg:col-span-7 sticky top-[88px] self-start">
            <div
              ref={stageRef}
              className="surface-card rounded-[6px] overflow-hidden"
            >
              {/* Top stage header & stage detent ticks */}
              <div className="px-5 py-3.5 border-b border-[rgba(255,255,255,0.08)] bg-surface-primary flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-primary">
                  {currentStage.code} · {currentStage.hardwareTag}
                </span>
                <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                  {SIGNAL_STAGES.map((st, idx) => (
                    <span
                      key={st.code}
                      className={`px-1.5 py-0.5 leading-[1.35] border transition-colors duration-150 ${
                        idx === activeIndex
                          ? 'border-tube-bright/60 text-tube-bright bg-tube/10'
                          : 'border-[rgba(255,255,255,0.08)] text-ink-muted'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  ))}
                </div>
              </div>

              {/* Continuous scroll-scrubbed clip-path shutter stack (locked 3:2) */}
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

                {/* Secondary-plane parallax telemetry plate */}
                <div className="pointer-events-none absolute left-5 right-5 bottom-5 flex items-end justify-between gap-4 signal-parallax-plate">
                  <div className="px-3.5 py-2.5 bg-[#090A0C]/90 border border-[rgba(255,255,255,0.14)] rounded-[4px]">
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-tube-bright">
                      {currentStage.code}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-ink-primary leading-[1.35]">
                      {currentStage.title}
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5 bg-[#090A0C]/90 border border-[rgba(255,255,255,0.14)] rounded-[4px] text-right">
                    <p className="font-mono text-[11px] text-ink-muted">
                      {currentStage.metricLabel}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-medium text-ink-primary tabular-nums">
                      {currentStage.metricValue}
                    </p>
                  </div>
                </div>
              </div>

              {/* Continuous GPU mechanical progress rail */}
              <div className="h-[3px] w-full bg-[rgba(255,255,255,0.07)] overflow-hidden">
                <div className="h-full w-full bg-tube-bright signal-progress-bar" />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet (< 1024px): Clean stacked visual + step pairs */}
        <div className="lg:hidden space-y-8">
          {SIGNAL_STAGES.map((stage, idx) => (
            <RevealItem key={stage.code} index={idx}>
              <article className="surface-card rounded-[6px] overflow-hidden">
                <div className="relative w-full aspect-[3/2] bg-[#0E1014] overflow-hidden">
                  {idx === 0 && <SignalStageOnePlate />}
                  {idx === 1 && <SignalStageTwoPlate />}
                  {idx === 2 && <SignalStageThreePlate />}
                </div>
                <div className="p-5 border-t border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-tube-bright">
                      {stage.code} · {stage.hardwareTag}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-ink-primary">
                      {stage.metricValue}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-[1.28] text-ink-primary">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.6] text-ink-secondary">
                    {stage.detail}
                  </p>
                </div>
              </article>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}
