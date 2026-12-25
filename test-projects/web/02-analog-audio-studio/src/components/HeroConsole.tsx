import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, RotateCcw } from 'lucide-react';
import {
  MASTERING_FORMATS,
  MASTERING_MODES,
  type MasteringFormatId,
  type MasteringModeId,
} from '../data/studioData';
import { Button } from './ui/Button';
import { RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';

interface HeroConsoleProps {
  selectedFormat: MasteringFormatId;
  onOpenBooking: () => void;
}

interface EqBands {
  low: number; // 60Hz (-6 to +6 dB)
  mid: number; // 1.2kHz (-6 to +6 dB)
  high: number; // 12kHz (-6 to +6 dB)
}

interface CanvasAnimState {
  low: number;
  mid: number;
  high: number;
  lowWarmth: number;
  midPres: number;
  highShelf: number;
  subContour: number;
  airRoll: number;
  vuLeft: number;
  vuRight: number;
}

const MODE_TABS: SegmentedTabItem<MasteringModeId>[] = MASTERING_MODES.map((m) => ({
  value: m.id,
  label: m.label,
}));

const FREQ_TICKS = [
  { hz: 20, label: '20' },
  { hz: 60, label: '60' },
  { hz: 250, label: '250' },
  { hz: 1200, label: '1.2k' },
  { hz: 4000, label: '4k' },
  { hz: 12000, label: '12k' },
  { hz: 20000, label: '20k' },
];

const DB_TICKS = [6, 3, 0, -3, -6];

function freqToNorm(hz: number): number {
  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  return (Math.log10(hz) - minLog) / (maxLog - minLog);
}

function formatDb(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  if (rounded === 0) return '0.0 dB';
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)} dB`;
}

/**
 * Passive analog bell/shelf curve evaluation in log-frequency space
 */
function evalResponseDb(hz: number, state: CanvasAnimState): number {
  const logF = Math.log10(hz);

  // 60Hz warm shelf + bell
  const lowDist = (logF - Math.log10(60)) / 0.36;
  const lowBand = (state.low + state.lowWarmth) * Math.exp(-0.5 * lowDist * lowDist);

  // 1.2kHz broad passive inductor bell
  const midDist = (logF - Math.log10(1200)) / 0.34;
  const midBand = (state.mid + state.midPres) * Math.exp(-0.5 * midDist * midDist);

  // 12kHz smooth air shelf
  const highShift = 1 / (1 + Math.exp(-(logF - Math.log10(6500)) / 0.2));
  const highBand = (state.high + state.highShelf) * highShift;

  // Format inherent contour (Vinyl RIAA subsonic roll-off / Tape head bump)
  const subFactor = 1 / (1 + Math.exp((logF - Math.log10(38)) / 0.14));
  const airFactor = 1 / (1 + Math.exp(-(logF - Math.log10(13500)) / 0.15));
  const formatOffset = state.subContour * subFactor + state.airRoll * airFactor;

  return Math.max(-7.5, Math.min(7.5, lowBand + midBand + highBand + formatOffset));
}

function evalFormatReferenceDb(hz: number, subContour: number, airRoll: number): number {
  const logF = Math.log10(hz);
  const subFactor = 1 / (1 + Math.exp((logF - Math.log10(38)) / 0.14));
  const airFactor = 1 / (1 + Math.exp(-(logF - Math.log10(13500)) / 0.15));
  return subContour * subFactor + airRoll * airFactor;
}

export function HeroConsole({ selectedFormat, onOpenBooking }: HeroConsoleProps) {
  const [modeId, setModeId] = useState<MasteringModeId>('tube-class-a');
  const [eq, setEq] = useState<EqBands>({ low: 1.5, mid: 0.5, high: 1.0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const activeFormat = useMemo(
    () => MASTERING_FORMATS.find((f) => f.id === selectedFormat) ?? MASTERING_FORMATS[0],
    [selectedFormat],
  );

  const activeMode = useMemo(
    () => MASTERING_MODES.find((m) => m.id === modeId) ?? MASTERING_MODES[0],
    [modeId],
  );

  // Computed live telemetry readouts
  const liveTelemetry = useMemo(() => {
    const eqEnergy = eq.low * 0.18 + eq.mid * 0.22 + eq.high * 0.14;
    const lufs = activeFormat.targetLufs + eqEnergy;
    const thd = Math.max(
      0.02,
      activeMode.harmonicThd + Math.max(0, eq.low) * 0.025 + Math.abs(eq.mid) * 0.01,
    );
    const phasePenalty = (Math.abs(eq.low) + Math.abs(eq.mid) + Math.abs(eq.high)) * 0.005;
    const phase = Math.max(0.84, Math.min(0.99, activeMode.phaseCorr - phasePenalty));
    return {
      lufs: `${lufs.toFixed(1)} LUFS`,
      phase: `+${phase.toFixed(2)} CORR`,
      thd: `${thd.toFixed(2)}% THD`,
    };
  }, [activeFormat, activeMode, eq]);

  // Target visual state for canvas transition (stops rAF completely once settled!)
  const targetState = useMemo<CanvasAnimState>(() => {
    const energyBias = (eq.low * 0.35 + eq.mid * 0.4 + eq.high * 0.25) * 0.04;
    const baseLevel =
      modeId === 'tape-comp' ? 0.78 : modeId === 'tube-class-a' ? 0.72 : 0.66;
    return {
      low: eq.low,
      mid: eq.mid,
      high: eq.high,
      lowWarmth: activeMode.lowWarmthDb,
      midPres: activeMode.midPresenceDb,
      highShelf: activeMode.highShelfDb,
      subContour: activeFormat.subContourDb,
      airRoll: activeFormat.airRollDb,
      vuLeft: Math.max(0.25, Math.min(0.94, baseLevel + energyBias)),
      vuRight: Math.max(0.25, Math.min(0.92, baseLevel + energyBias - 0.025)),
    };
  }, [activeFormat, activeMode, eq, modeId]);

  const currentRef = useRef<CanvasAnimState>(targetState);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 640, height: 426 });

  const drawCanvas = (state: CanvasAnimState) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    if (width < 10 || height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingW = Math.round(width * dpr);
    const backingH = Math.round(height * dpr);
    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Calibrated dark instrument background
    ctx.fillStyle = '#0D0F13';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 42;
    const padRight = 28;
    const padTop = 22;
    const meterAreaH = 74;
    const padBottom = meterAreaH + 26;

    const plotX = padLeft;
    const plotY = padTop;
    const plotW = width - padLeft - padRight;
    const plotH = Math.max(100, height - padTop - padBottom);
    const dbRange = 8; // +8 to -8 dB

    const dbToY = (db: number) => plotY + ((dbRange - db) / (dbRange * 2)) * plotH;

    // 1. Horizontal dB hairlines
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const db of DB_TICKS) {
      const y = Math.floor(dbToY(db)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(plotX, y);
      ctx.lineTo(plotX + plotW, y);
      ctx.strokeStyle =
        db === 0 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.065)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = db === 0 ? '#B7BDC8' : '#97A0AE';
      ctx.fillText(db > 0 ? `+${db}` : `${db}`, plotX - 8, y);
    }

    // 2. Vertical logarithmic frequency grid
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tick of FREQ_TICKS) {
      const x = Math.floor(plotX + freqToNorm(tick.hz) * plotW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, plotY);
      ctx.lineTo(x, plotY + plotH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (width < 420 && tick.hz === 20000) {
        continue;
      }
      ctx.fillStyle = '#97A0AE';
      ctx.fillText(tick.label, x, plotY + plotH + 7);
    }

    // Plot outer hairline border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.floor(plotX) + 0.5,
      Math.floor(plotY) + 0.5,
      Math.floor(plotW),
      Math.floor(plotH),
    );

    // 3. Reference format contour (dashed muted hairline)
    ctx.save();
    ctx.beginPath();
    const samples = 110;
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = Math.pow(10, Math.log10(20) + norm * (Math.log10(20000) - Math.log10(20)));
      const refDb = evalFormatReferenceDb(hz, state.subContour, state.airRoll);
      const x = plotX + norm * plotW;
      const y = dbToY(refDb);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(183, 189, 200, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 4. Warm amber EQ frequency response fill + crisp 2px curve
    const zeroY = dbToY(0);
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = Math.pow(10, Math.log10(20) + norm * (Math.log10(20000) - Math.log10(20)));
      const db = evalResponseDb(hz, state);
      const x = plotX + norm * plotW;
      const y = dbToY(db);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    // Subtle fill to 0 dB axis
    ctx.save();
    ctx.lineTo(plotX + plotW, zeroY);
    ctx.lineTo(plotX, zeroY);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
    fillGrad.addColorStop(0, 'rgba(229, 149, 66, 0.22)');
    fillGrad.addColorStop(0.5, 'rgba(217, 130, 43, 0.06)');
    fillGrad.addColorStop(1, 'rgba(217, 130, 43, 0.14)');
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // Re-stroke curve cleanly on top
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = Math.pow(10, Math.log10(20) + norm * (Math.log10(20000) - Math.log10(20)));
      const db = evalResponseDb(hz, state);
      const x = plotX + norm * plotW;
      const y = dbToY(db);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#E59542';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'miter';
    ctx.stroke();

    // 5. Calibrated diamond control nodes at 60Hz, 1.2kHz, 12kHz
    const controlFreqs = [60, 1200, 12000];
    for (const hz of controlFreqs) {
      const cx = plotX + freqToNorm(hz) * plotW;
      const cy = dbToY(evalResponseDb(hz, state));
      ctx.beginPath();
      ctx.moveTo(cx, cy - 5);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx, cy + 5);
      ctx.lineTo(cx - 5, cy);
      ctx.closePath();
      ctx.fillStyle = '#0D0F13';
      ctx.fill();
      ctx.strokeStyle = '#E59542';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // 6. Dual Analog VU / Peak Bar Meter strip below plot
    const meterTop = plotY + plotH + 34;
    const meterW = plotW;
    const segments = 32;
    const gap = 3;
    const segW = (meterW - gap * (segments - 1)) / segments;

    const channels = [
      { label: 'L', level: state.vuLeft, y: meterTop },
      { label: 'R', level: state.vuRight, y: meterTop + 20 },
    ];

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';

    for (const ch of channels) {
      ctx.fillStyle = '#B7BDC8';
      ctx.fillText(ch.label, plotX - 10, ch.y + 5);

      const litCount = Math.round(ch.level * segments);
      for (let s = 0; s < segments; s++) {
        const sx = plotX + s * (segW + gap);
        const isLit = s < litCount;
        const isHot = s >= Math.floor(segments * 0.82);

        if (isLit) {
          ctx.fillStyle = isHot ? '#E59542' : '#D9822B';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        }
        ctx.fillRect(sx, ch.y, Math.max(2, segW), 10);
      }
    }

    // Meter dB calibration scale
    ctx.fillStyle = '#97A0AE';
    ctx.textAlign = 'left';
    ctx.fillText('-24 dB', plotX, meterTop + 42);
    ctx.textAlign = 'center';
    ctx.fillText('-6 dB', plotX + meterW * 0.62, meterTop + 42);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E59542';
    ctx.fillText('0 dBVU · PEAK', plotX + meterW, meterTop + 42);
  };

  // Observe container resize for sharp HiDPI backing canvas
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      sizeRef.current = { width: rect.width, height: rect.height };
      drawCanvas(currentRef.current);
    };

    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Animate canvas smoothly only during user interaction; auto-stop when settled (0 idle CPU)
  useEffect(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      currentRef.current = targetState;
      drawCanvas(targetState);
      return;
    }

    const startState = { ...currentRef.current };
    const startTime = performance.now();
    const duration = 260;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Mechanical critically damped cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);

      const lerp = (a: number, b: number) => a + (b - a) * ease;
      const next: CanvasAnimState = {
        low: lerp(startState.low, targetState.low),
        mid: lerp(startState.mid, targetState.mid),
        high: lerp(startState.high, targetState.high),
        lowWarmth: lerp(startState.lowWarmth, targetState.lowWarmth),
        midPres: lerp(startState.midPres, targetState.midPres),
        highShelf: lerp(startState.highShelf, targetState.highShelf),
        subContour: lerp(startState.subContour, targetState.subContour),
        airRoll: lerp(startState.airRoll, targetState.airRoll),
        vuLeft: lerp(startState.vuLeft, targetState.vuLeft),
        vuRight: lerp(startState.vuRight, targetState.vuRight),
      };

      currentRef.current = next;
      drawCanvas(next);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = targetState;
        drawCanvas(targetState);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [targetState]);

  const isEqAdjusted = eq.low !== 0 || eq.mid !== 0 || eq.high !== 0;

  return (
    <section
      id="am-thanh"
      className="min-h-[calc(100svh-4rem)] flex items-center py-10 sm:py-16 lg:py-20"
    >
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 5 columns: Showcase headline (Tier 1 carriage) + Interactive EQ controls (Tier 2 immediate) */}
          <div className="lg:col-span-5 space-y-6">
            <RevealRegion direction="from-left" immediate>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                Phòng thu Mastering Analog · Đà Nẵng &amp; Hà Nội
              </p>
              <h1 className="mt-3 display-hero text-ink-primary">
                Âm sắc đèn lớp A cho bản thu cuối cùng.
              </h1>
              <p className="mt-4 text-[15px] sm:text-base leading-[1.6] text-ink-secondary">
                Biến áp quấn tay, EQ thụ động bước cơ khí và cân chỉnh băng từ 1/4 inch theo đúng chuẩn phát hành.
              </p>
            </RevealRegion>

            {/* Mastering Mode selector (immediate functional mount, zero lateral slide) */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                  Chế độ mạch âm sắc
                </span>
                <span className="font-mono text-[11px] text-tube-bright tabular-nums">
                  {activeFormat.shortLabel}
                </span>
              </div>

              <SegmentedTabs
                value={modeId}
                items={MODE_TABS}
                onChange={setModeId}
                ariaLabel="Chọn chế độ mạch âm sắc"
              />

              <p className="text-xs leading-[1.55] text-ink-muted">
                {activeMode.circuitNote}
              </p>
            </div>

            {/* 3-Band Passive EQ Sliders */}
            <div className="surface-panel rounded-[6px] p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[rgba(255,255,255,0.08)]">
                <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-secondary">
                  Cân chỉnh EQ thụ động 3 dải
                </span>
                <button
                  type="button"
                  disabled={!isEqAdjusted}
                  onClick={() => setEq({ low: 0, mid: 0, high: 0 })}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[28px] px-2 -mr-2 text-xs font-mono text-ink-muted hover:text-tube-bright disabled:opacity-40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.4} strokeLinecap="square" strokeLinejoin="miter" />
                  <span>0 dB</span>
                </button>
              </div>

              {(
                [
                  { key: 'low', label: 'Trầm 60Hz', value: eq.low },
                  { key: 'mid', label: 'Trung 1.2kHz', value: eq.mid },
                  { key: 'high', label: 'Cao 12kHz', value: eq.high },
                ] as const
              ).map((band) => (
                <div key={band.key} className="pt-1">
                  <div className="flex items-center justify-between text-xs leading-[1.4]">
                    <label
                      htmlFor={`eq-${band.key}`}
                      className="font-medium text-ink-primary"
                    >
                      {band.label}
                    </label>
                    <span className="font-mono tabular-nums text-tube-bright">
                      {formatDb(band.value)}
                    </span>
                  </div>
                  <input
                    id={`eq-${band.key}`}
                    type="range"
                    min={-6}
                    max={6}
                    step={0.5}
                    value={band.value}
                    onChange={(event) => {
                      const nextVal = parseFloat(event.target.value);
                      setEq((prev) => ({ ...prev, [band.key]: nextVal }));
                    }}
                    className="eq-slider"
                    aria-valuetext={formatDb(band.value)}
                  />
                </div>
              ))}
            </div>

            {/* Action strip with height parity */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="md" onClick={onOpenBooking}>
                Đặt lịch Mastering
              </Button>
              <a
                href="#chuoi-tin-hieu"
                className="h-11 sm:h-9 px-4 rounded-[4px] inline-flex items-center gap-2 text-sm font-medium leading-[1.4] py-1.5 text-ink-secondary bg-surface-elevated border border-[rgba(255,255,255,0.1)] hover:text-ink-primary hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
              >
                <span>Chuỗi tín hiệu</span>
                <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter" />
              </a>
            </div>
          </div>

          {/* Right 7 columns: Calibrated HiDPI Canvas Console Instrument */}
          <RevealRegion
            direction="from-right"
            immediate
            delayMs={60}
            className="lg:col-span-7"
          >
            <div className="surface-panel rounded-[6px] overflow-hidden">
              {/* Instrument faceplate header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-[rgba(255,255,255,0.08)] bg-surface-elevated/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-tube shrink-0"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-primary truncate">
                    Đáp tuyến tần số &amp; Đồng hồ VU
                  </span>
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {activeFormat.label} · {activeFormat.headroomDb.toFixed(1)} dBTP
                </span>
              </div>

              {/* Locked 3:2 HiDPI Canvas Stage */}
              <div
                ref={canvasWrapRef}
                className="relative w-full aspect-[3/2] bg-[#0D0F13]"
              >
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label={`Biểu đồ đáp tuyến tần số EQ chế độ ${activeMode.label} cho định dạng ${activeFormat.label}`}
                  className="block w-full h-full"
                />
              </div>

              {/* Calibrated numeric telemetry strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[rgba(255,255,255,0.08)] border-t border-[rgba(255,255,255,0.08)] bg-surface-primary">
                <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex sm:block items-baseline justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Mục tiêu LUFS
                  </p>
                  <p className="sm:mt-1 font-mono text-sm sm:text-base font-medium text-ink-primary tabular-nums">
                    {liveTelemetry.lufs}
                  </p>
                </div>
                <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex sm:block items-baseline justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Ổn định pha tần số
                  </p>
                  <p className="sm:mt-1 font-mono text-sm sm:text-base font-medium text-tube-bright tabular-nums">
                    {liveTelemetry.phase}
                  </p>
                </div>
                <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex sm:block items-baseline justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Méo hài bậc 2
                  </p>
                  <p className="sm:mt-1 font-mono text-sm sm:text-base font-medium text-ink-primary tabular-nums">
                    {liveTelemetry.thd}
                  </p>
                </div>
              </div>
            </div>
          </RevealRegion>
        </div>
      </div>
    </section>
  );
}
