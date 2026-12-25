import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { AtmosphereTheme, OpticalMode } from '../types/luma';
import { contrastOnCompositedChrome, formatRatio } from '../utils/contrast';
import { BrandLogo, Button, RevealRegion, SegmentedTabs } from './ui';

export interface OpticalCalibrationBarProps {
  atmosphere: AtmosphereTheme;
  opticalMode: OpticalMode;
  onOpticalModeChange: (mode: OpticalMode) => void;
  activeBlurCount: number;
  overlayOpen: boolean;
  islandEvent: { key: number; label: string } | null;
  onOpenOpticalInspector: () => void;
}

const MODE_OPTIONS = [
  { value: 'mica' as const, label: 'Mica 12px' },
  { value: 'solid' as const, label: 'Đục 98%' },
];

export function OpticalCalibrationBar({
  atmosphere,
  opticalMode,
  onOpticalModeChange,
  activeBlurCount,
  overlayOpen,
  islandEvent,
  onOpenOpticalInspector,
}: OpticalCalibrationBarProps) {
  const fpsRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [islandVisible, setIslandVisible] = useState(false);
  const islandTimerRef = useRef<number | null>(null);

  // #49 Dynamic Island Split-and-Expand Morph trigger on atmosphere/scene change
  useEffect(() => {
    if (!islandEvent) return;
    setIslandVisible(true);
    if (islandTimerRef.current) window.clearTimeout(islandTimerRef.current);
    islandTimerRef.current = window.setTimeout(() => {
      setIslandVisible(false);
    }, 1800);
    return () => {
      if (islandTimerRef.current) window.clearTimeout(islandTimerRef.current);
    };
  }, [islandEvent]);

  // #6 Smart Stuck Shadow toggled strictly via data-stuck attribute (no setState on scroll ticks)
  useEffect(() => {
    let rafId = 0;
    const syncStuck = () => {
      rafId = 0;
      const y = Math.max(0, window.scrollY || 0);
      if (barRef.current) {
        barRef.current.dataset.stuck = y > 10 ? 'true' : 'false';
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncStuck);
    };
    syncStuck();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Throttled live FPS readout written directly to DOM ref (zero per-frame React re-render)
  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let windowStart = performance.now();
    let active = !document.hidden;

    const tick = (now: number) => {
      if (!active) return;
      frames++;
      const elapsed = now - windowStart;
      if (elapsed >= 750) {
        const fps = Math.min(120, Math.round((frames * 1000) / elapsed));
        if (fpsRef.current) {
          fpsRef.current.textContent = `${fps} FPS`;
        }
        frames = 0;
        windowStart = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      active = !document.hidden;
      if (active) {
        frames = 0;
        windowStart = performance.now();
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    if (active) rafId = requestAnimationFrame(tick);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const alpha =
    opticalMode === 'mica' && !overlayOpen
      ? atmosphere.chromeAlphaMica
      : atmosphere.chromeAlphaSolid;
  const mutedRatio = contrastOnCompositedChrome(
    atmosphere.inkMutedHex,
    atmosphere.chromeRgb,
    alpha,
    atmosphere.backdropWorstHex
  );

  return (
    <header className="sticky top-0 z-30 safe-top-pad px-3 sm:px-5 lg:px-7">
      <RevealRegion direction="from-top">
        <div
          ref={barRef}
          data-optical-name="Top Calibration Bar"
          data-stuck="false"
          data-morphing={islandVisible ? 'true' : 'false'}
          className="optical-chrome optical-stuck-shadow optical-island-ring mx-auto max-w-[1280px] rounded-card shadow-floatbar px-3.5 py-2.5 sm:px-4"
        >
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Brand + Outdoor Atmosphere Telemetry / #49 Dynamic Island Morph Slot */}
            <div className="flex items-center justify-between gap-3 min-w-0 sm:min-h-[36px]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandLogo size={26} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap">
                      LUMA OS
                    </span>
                    <span className="hidden sm:inline text-xs text-[var(--ink-muted)] truncate">
                      {atmosphere.location}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums truncate sm:hidden">
                    {atmosphere.location} · {atmosphere.tempC.toFixed(1)}°C
                  </p>
                </div>
              </div>

              {islandVisible && islandEvent ? (
                <div
                  key={islandEvent.key}
                  role="status"
                  aria-live="polite"
                  className="hidden sm:inline-flex items-center gap-2 px-3 h-7 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-xs font-medium text-[var(--accent)] whitespace-nowrap anim-island-morph"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0"
                  />
                  <span>{islandEvent.label}</span>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-[var(--border-hairline)] font-mono text-xs tabular-nums text-[var(--ink-secondary)] whitespace-nowrap">
                  <span>{atmosphere.tempC.toFixed(1)}°C</span>
                  <span className="text-[var(--ink-muted)]">Ẩm {atmosphere.humidityPct}%</span>
                  <span className="text-[var(--ink-muted)]">AQI {atmosphere.aqi}</span>
                </div>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={onOpenOpticalInspector}
                aria-label="Mở kiểm định quang học"
                title="Kiểm định quang học"
                className="lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {/* Optical Material Calibration Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
              <SegmentedTabs
                ariaLabel="Chế độ vật liệu kính"
                options={MODE_OPTIONS}
                value={opticalMode}
                onChange={onOpticalModeChange}
              />

              <div className="flex items-center gap-3 font-mono text-[11px] sm:text-xs tabular-nums text-[var(--ink-secondary)] px-1">
                <span title="Tương phản chữ phụ thấp nhất">
                  <span className="text-[var(--ink-muted)]">AA </span>
                  <strong className="font-semibold text-[var(--ink-primary)]">
                    {formatRatio(mutedRatio)}
                  </strong>
                </span>
                <span className="h-3 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
                <span title="Số bề mặt backdrop-filter đang bật">
                  <span className="text-[var(--ink-muted)]">Blur </span>
                  <strong className="font-semibold text-[var(--ink-primary)]">
                    {activeBlurCount}/2
                  </strong>
                </span>
                <span className="h-3 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
                <span
                  ref={fpsRef}
                  className="inline-block min-w-[54px] text-right font-semibold text-[var(--ink-primary)]"
                >
                  60 FPS
                </span>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={onOpenOpticalInspector}
                className="hidden lg:inline-flex"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quang học</span>
              </Button>
            </div>
          </div>
        </div>
      </RevealRegion>
    </header>
  );
}
