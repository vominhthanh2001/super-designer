import React, { useLayoutEffect, useRef, useState } from 'react';
import { Check, Copy, Layers, RotateCcw, SlidersHorizontal, TableProperties } from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
} from '../../data/vortexConfig';
import { BrandLogo, Button, RevealRegion, StatusBadge, StatusTone, copyTextToClipboard } from '../ui';

export interface TelemetryRefs {
  az: React.RefObject<HTMLSpanElement>;
  el: React.RefObject<HTMLSpanElement>;
  dist: React.RefObject<HTMLSpanElement>;
  fps: React.RefObject<HTMLSpanElement>;
}

export interface ViewportHudProps {
  presetId: CameraPresetId;
  onSelectPreset: (id: CameraPresetId) => void;
  onResetView: () => void;
  onToggleMobileControls: () => void;
  onOpenMobileConsole: () => void;
  onQuickExplode: () => void;
  explodePct: number;
  statusLabel: string;
  statusTone: StatusTone;
  telemetryRefs: TelemetryRefs;
  controlsDisabled?: boolean;
  showTelemetry?: boolean;
}

export function ViewportHud({
  presetId,
  onSelectPreset,
  onResetView,
  onToggleMobileControls,
  onOpenMobileConsole,
  onQuickExplode,
  explodePct,
  statusLabel,
  statusTone,
  telemetryRefs,
  controlsDisabled = false,
  showTelemetry = true,
}: ViewportHudProps) {
  const [poseCopied, setPoseCopied] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  });
  const activeIdx = Math.max(
    0,
    CAMERA_PRESETS.findIndex((p) => p.id === presetId)
  );

  // #11 Sliding Active Pill on Camera Presets bar
  useLayoutEffect(() => {
    const sync = () => {
      const nav = navRef.current;
      const btn = btnRefs.current[activeIdx];
      if (!nav || !btn) return;
      const nr = nav.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      setPill({
        x: br.left - nr.left + nav.scrollLeft,
        w: br.width,
        ready: br.width > 0,
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    if (navRef.current) ro.observe(navRef.current);
    return () => ro.disconnect();
  }, [activeIdx]);

  const handleCopyPose = async () => {
    const az = telemetryRefs.az.current?.textContent ?? '44°';
    const el = telemetryRefs.el.current?.textContent ?? '18°';
    const dist = telemetryRefs.dist.current?.textContent ?? '3.1m';
    const text = `AZ=${az} EL=${el} D=${dist} EXPL=${explodePct}%`;
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setPoseCopied(true);
    window.setTimeout(() => setPoseCopied(false), 1200);
  };

  const handleResetClick = () => {
    onResetView();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 1200);
  };

  return (
    <>
      <RevealRegion
        direction="from-top"
        className="pointer-events-none absolute inset-x-0 top-0 z-20"
      >
        <header className="flex items-center justify-between gap-2 px-3 sm:px-5 safe-top">
          <div className="pointer-events-auto flex h-11 sm:h-10 items-center gap-3 rounded-input border border-studio-border bg-studio-panel/95 px-3">
            <BrandLogo size={20} showWordmark />
            <span className="hidden h-3.5 w-px bg-studio-border sm:inline-block" aria-hidden="true" />
            <span className="hidden text-xs leading-[1.4] text-ink-secondary sm:inline whitespace-nowrap">
              Camera Cinema Modular
            </span>
            <StatusBadge tone={statusTone} label={statusLabel} className="hidden sm:inline-flex" />
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 lg:hidden">
            <Button
              variant="secondary"
              size="icon"
              onClick={onOpenMobileConsole}
              aria-label="Mở cấu trúc cơ khí"
            >
              <TableProperties className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={onQuickExplode}
              disabled={controlsDisabled}
              aria-label={explodePct > 0 ? 'Thu gọn tách lớp' : 'Tách lớp cơ khí'}
              aria-pressed={explodePct > 0}
              className={explodePct > 0 ? 'border-accent text-accent' : ''}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onToggleMobileControls}
            >
              <span>Tùy chỉnh</span>
            </Button>
          </div>
        </header>
      </RevealRegion>

      {showTelemetry && (
        <RevealRegion
          direction="from-left"
          delayMs={60}
          className="absolute bottom-4 left-5 z-20 hidden lg:block"
        >
          <button
            type="button"
            onClick={handleCopyPose}
            title="Sao chép tọa độ camera"
            aria-label="Sao chép tọa độ camera"
            className={`group flex h-9 items-center gap-3 rounded-input border bg-studio-panel/95 px-3 py-1 font-mono text-[11px] leading-[1.4] text-ink-secondary tabular-nums transition-colors duration-150 ease-micro active:scale-[0.98] ${
              poseCopied ? 'border-accent/60' : 'border-studio-border hover:border-studio-border-strong'
            }`}
          >
            <span>
              AZ <strong ref={telemetryRefs.az} className="font-medium text-ink-primary">44°</strong>
            </span>
            <span className="h-3 w-px bg-studio-border" aria-hidden="true" />
            <span>
              EL <strong ref={telemetryRefs.el} className="font-medium text-ink-primary">18°</strong>
            </span>
            <span className="h-3 w-px bg-studio-border" aria-hidden="true" />
            <span>
              D <strong ref={telemetryRefs.dist} className="font-medium text-ink-primary">3.1m</strong>
            </span>
            <span className="h-3 w-px bg-studio-border" aria-hidden="true" />
            <span>
              EXPL <strong className="font-medium text-accent">{explodePct}%</strong>
            </span>
            <span className="h-3 w-px bg-studio-border" aria-hidden="true" />
            <span>
              <strong ref={telemetryRefs.fps} className="font-medium text-ink-primary">60</strong> FPS
            </span>
            {poseCopied ? (
              <Check className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <Copy
                className="h-3 w-3 shrink-0 text-ink-muted opacity-55 transition-opacity duration-150 group-hover:opacity-100 group-hover:text-ink-primary"
                aria-hidden="true"
              />
            )}
          </button>
        </RevealRegion>
      )}

      {/* #5 Asymmetric Peek Scroll-Snap Rail on mobile + #11 Sliding Active Pill (glass-bar outside scroll container -> 0 scrollingBlurs!) */}
      <RevealRegion
        direction="from-bottom"
        delayMs={90}
        className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 safe-bottom lg:inset-x-auto lg:bottom-4 lg:right-5 lg:justify-end lg:px-0 lg:pb-0"
      >
        <div className="glass-bar w-full max-w-md rounded-card border border-studio-border p-1 lg:w-auto lg:max-w-none">
          <nav
            ref={navRef}
            aria-label="Góc camera dựng sẵn"
            className="scroll-snap-rail relative flex items-center gap-1 sm:overflow-visible"
          >
            {pill.ready && (
              <span
                aria-hidden="true"
                className="sliding-pill pointer-events-none absolute left-0 top-0 bottom-0 rounded-input border border-accent/60 bg-studio-elevated"
                style={{
                  width: `${pill.w}px`,
                  transform: `translate3d(${pill.x}px, 0, 0)`,
                }}
              />
            )}
            {CAMERA_PRESETS.map((preset, idx) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  disabled={controlsDisabled}
                  aria-pressed={active}
                  onClick={() => onSelectPreset(preset.id)}
                  className={`relative z-10 inline-flex h-11 sm:h-9 shrink-0 snap-start flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-input px-3.5 sm:px-2 py-1 text-xs leading-[1.4] font-medium lg:flex-initial lg:px-3 transition-colors duration-150 ease-micro active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
                    active
                      ? 'text-ink-primary'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span>{preset.label}</span>
                  <kbd className="hidden font-mono text-[10px] text-ink-muted xl:inline">
                    {preset.shortcut}
                  </kbd>
                </button>
              );
            })}
            <span className="relative z-10 mx-0.5 hidden h-4 w-px shrink-0 bg-studio-border sm:inline-block" aria-hidden="true" />
            <Button
              variant="ghost"
              size="icon"
              actionState={resetDone ? 'success' : 'idle'}
              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleResetClick}
              disabled={controlsDisabled}
              aria-label="Đặt lại góc nhìn"
              className="relative z-10 hidden shrink-0 sm:inline-flex"
            />
          </nav>
        </div>
      </RevealRegion>
    </>
  );
}
