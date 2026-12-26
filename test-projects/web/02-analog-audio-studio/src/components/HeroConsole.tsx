import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  MASTERING_FORMATS,
  MASTERING_MODES,
  type MasteringFormatId,
  type MasteringModeId,
} from '../data/studioData';
import { useToneAudition } from '../hooks/useToneAudition';
import { Button } from './ui/Button';
import { RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';
import { prefersReducedMotion, pulseElement } from './ui/tactileFeedback';

interface HeroConsoleProps {
  selectedFormat: MasteringFormatId;
  onOpenBooking: (triggerEl?: HTMLElement | null) => void;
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

const DB_LABELS = [6, 0, -6];

function freqToNorm(hz: number): number {
  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  return (Math.log10(hz) - minLog) / (maxLog - minLog);
}

function normToFreq(norm: number): number {
  const clamped = Math.max(0, Math.min(1, norm));
  const minLog = Math.log10(20);
  const maxLog = Math.log10(20000);
  return Math.pow(10, minLog + clamped * (maxLog - minLog));
}

function formatFreq(hz: number): string {
  if (hz >= 1000) {
    return `${(hz / 1000).toFixed(hz >= 10000 ? 0 : 1)} kHz`;
  }
  return `${Math.round(hz)} Hz`;
}

function describeFreqBand(hz: number): string {
  if (hz < 95) return 'Sub & Low · Kick weight & bass';
  if (hz < 380) return 'Low-Mid · Warmth & body';
  if (hz < 2400) return 'Midrange · Vocal core & focus';
  if (hz < 6800) return 'Presence · Detail & articulation';
  return 'Air Band · Shimmer & openness';
}

function formatDb(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  if (rounded === 0) return '0.0 dB';
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)} dB`;
}

function evalResponseDb(hz: number, state: CanvasAnimState): number {
  const logF = Math.log10(hz);

  const lowDist = (logF - Math.log10(60)) / 0.36;
  const lowBand = (state.low + state.lowWarmth) * Math.exp(-0.5 * lowDist * lowDist);

  const midDist = (logF - Math.log10(1200)) / 0.34;
  const midBand = (state.mid + state.midPres) * Math.exp(-0.5 * midDist * midDist);

  const highShift = 1 / (1 + Math.exp(-(logF - Math.log10(6500)) / 0.2));
  const highBand = (state.high + state.highShelf) * highShift;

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
  const hoverNormRef = useRef<number | null>(null);
  const meterDeckRef = useRef<HTMLDivElement>(null);
  const verdictBarRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);
  const [relayPulseSeq, setRelayPulseSeq] = useState(0);

  const audition = useToneAudition({
    lowDb: eq.low,
    midDb: eq.mid,
    highDb: eq.high,
    modeId,
    formatId: selectedFormat,
  });

  const activeFormat = useMemo(
    () => MASTERING_FORMATS.find((f) => f.id === selectedFormat) ?? MASTERING_FORMATS[0],
    [selectedFormat],
  );

  const activeMode = useMemo(
    () => MASTERING_MODES.find((m) => m.id === modeId) ?? MASTERING_MODES[0],
    [modeId],
  );

  // Story-first sonic verdict headline + calibrated 1-line musical descriptors
  const liveReadout = useMemo(() => {
    const eqEnergy = eq.low * 0.18 + eq.mid * 0.22 + eq.high * 0.14;
    const lufs = activeFormat.targetLufs + eqEnergy;
    const thd = Math.max(
      0.02,
      activeMode.harmonicThd + Math.max(0, eq.low) * 0.025 + Math.abs(eq.mid) * 0.01,
    );
    const phasePenalty = (Math.abs(eq.low) + Math.abs(eq.mid) + Math.abs(eq.high)) * 0.005;
    const phase = Math.max(0.84, Math.min(0.99, activeMode.phaseCorr - phasePenalty));

    let verdict = `Warm vocals, silky top end — ready for ${activeFormat.humanAudienceHint}`;
    if (eq.low >= 4) {
      verdict = 'Heavy low-end lift — check sub translation on full-range monitors';
    } else if (eq.high >= 4) {
      verdict = 'Bright air lift — ideal for dark mixes; monitor vocal sibilance';
    } else if (eq.mid <= -3.5) {
      verdict = 'Deep midrange scoop — vocals sit softly behind the rhythm section';
    } else if (modeId === 'studio-neutral') {
      verdict = `Transparent transient detail — ready for ${activeFormat.humanAudienceHint}`;
    } else if (modeId === 'tape-comp') {
      verdict = `Glued low end, rounded peaks — tape character for ${activeFormat.humanAudienceHint}`;
    } else if (selectedFormat === 'vinyl-180g') {
      verdict = 'Tight mono-safe bass, intimate mids — ready for 180g vinyl cutting';
    }

    const lufsMeaning =
      selectedFormat === 'hires-24-96'
        ? lufs > -12.5
          ? 'Hot master — watch headroom'
          : 'Streaming-ready loudness'
        : selectedFormat === 'vinyl-180g'
          ? 'Safe vinyl groove headroom'
          : 'Sweet spot on 15 ips tape';

    const phaseMeaning =
      phase >= 0.91
        ? 'Locked center, tight low end'
        : 'Wide image, stable stereo';

    const thdMeaning =
      thd < 0.08
        ? 'Pure, transparent wire path'
        : thd < 0.3
          ? 'Warm even-order tube sheen'
          : 'Rich analog tape saturation';

    return {
      verdict,
      lufsVal: lufs,
      phaseVal: phase,
      thdVal: thd,
      lufsMeaning,
      phaseMeaning,
      thdMeaning,
    };
  }, [activeFormat, activeMode, eq, modeId, selectedFormat]);

  // Smooth rolling LUFS / CORR / THD numeric readouts synchronized with analog meter response
  const [displayMeters, setDisplayMeters] = useState({
    lufs: liveReadout.lufsVal,
    phase: liveReadout.phaseVal,
    thd: liveReadout.thdVal,
  });
  const meterCurrentRef = useRef({
    lufs: liveReadout.lufsVal,
    phase: liveReadout.phaseVal,
    thd: liveReadout.thdVal,
  });
  const meterRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (meterRafRef.current !== null) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }

    const target = {
      lufs: liveReadout.lufsVal,
      phase: liveReadout.phaseVal,
      thd: liveReadout.thdVal,
    };

    if (prefersReducedMotion()) {
      meterCurrentRef.current = target;
      setDisplayMeters(target);
      return;
    }

    const start = { ...meterCurrentRef.current };
    const startTime = performance.now();
    const duration = 260;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const next = {
        lufs: start.lufs + (target.lufs - start.lufs) * ease,
        phase: start.phase + (target.phase - start.phase) * ease,
        thd: start.thd + (target.thd - start.thd) * ease,
      };
      meterCurrentRef.current = next;
      setDisplayMeters(next);

      if (t < 1) {
        meterRafRef.current = window.requestAnimationFrame(step);
      } else {
        meterCurrentRef.current = target;
        setDisplayMeters(target);
        meterRafRef.current = null;
      }
    };

    meterRafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (meterRafRef.current !== null) {
        window.cancelAnimationFrame(meterRafRef.current);
        meterRafRef.current = null;
      }
    };
  }, [liveReadout.lufsVal, liveReadout.phaseVal, liveReadout.thdVal]);

  // Tactile WAAPI relay pulse when circuit voicing or target release format changes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    setRelayPulseSeq((seq) => seq + 1);
    pulseElement(verdictBarRef.current, 'meter');
    pulseElement(meterDeckRef.current, 'meter');
  }, [modeId, selectedFormat]);

  const lufsRatio = Math.max(0.12, Math.min(1, (displayMeters.lufs + 20) / 11));
  const phaseRatio = Math.max(0.15, Math.min(1, (displayMeters.phase - 0.78) / 0.22));
  const thdRatio = Math.max(0.08, Math.min(1, displayMeters.thd / 0.52));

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
  const plotBoundsRef = useRef({ x: 42, y: 20, w: 570, h: 280 });

  const drawCanvas = useCallback((state: CanvasAnimState) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    if (width < 10 || height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const backingW = Math.round(width * dpr);
    const backingH = Math.round(height * dpr);
    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0B0D10';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 40;
    const padRight = 24;
    const padTop = 18;
    const meterAreaH = 72;
    const padBottom = meterAreaH + 28;

    const plotX = padLeft;
    const plotY = padTop;
    const plotW = width - padLeft - padRight;
    const plotH = Math.max(100, height - padTop - padBottom);
    plotBoundsRef.current = { x: plotX, y: plotY, w: plotW, h: plotH };

    const dbRange = 8;
    const dbToY = (db: number) => plotY + ((dbRange - db) / (dbRange * 2)) * plotH;

    // 1. Single unobstructed balanced reference corridor (±1.5 dB mastering target band)
    const bandTop = dbToY(1.5);
    const bandBot = dbToY(-1.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.036)';
    ctx.fillRect(plotX, bandTop, plotW, bandBot - bandTop);

    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotX, Math.floor(bandTop) + 0.5);
    ctx.lineTo(plotX + plotW, Math.floor(bandTop) + 0.5);
    ctx.moveTo(plotX, Math.floor(bandBot) + 0.5);
    ctx.lineTo(plotX + plotW, Math.floor(bandBot) + 0.5);
    ctx.stroke();
    ctx.restore();

    // 2. Minimal dB anchors (+6, 0, -6)
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const db of DB_LABELS) {
      const y = Math.floor(dbToY(db)) + 0.5;
      if (db === 0) {
        ctx.beginPath();
        ctx.moveTo(plotX, y);
        ctx.lineTo(plotX + plotW, y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = db === 0 ? '#B7BDC8' : '#97A0AE';
      ctx.fillText(db > 0 ? `+${db}` : `${db}`, plotX - 8, y);
    }

    // 3. Subtle bottom frequency tick marks
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tick of FREQ_TICKS) {
      const x = Math.floor(plotX + freqToNorm(tick.hz) * plotW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, plotY + plotH - 5);
      ctx.lineTo(x, plotY + plotH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (width < 420 && tick.hz === 20000) continue;
      ctx.fillStyle = '#97A0AE';
      ctx.fillText(tick.label, x, plotY + plotH + 7);
    }

    // Outer calibrated hairline frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.floor(plotX) + 0.5,
      Math.floor(plotY) + 0.5,
      Math.floor(plotW),
      Math.floor(plotH),
    );

    // 4. Subtle dashed target-format contour
    ctx.save();
    ctx.beginPath();
    const samples = 110;
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = normToFreq(norm);
      const refDb = evalFormatReferenceDb(hz, state.subContour, state.airRoll);
      const x = plotX + norm * plotW;
      const y = dbToY(refDb);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(183, 189, 200, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 5. Warm amber EQ frequency response fill + crisp 2px line
    const zeroY = dbToY(0);
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = normToFreq(norm);
      const db = evalResponseDb(hz, state);
      const x = plotX + norm * plotW;
      const y = dbToY(db);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.save();
    ctx.lineTo(plotX + plotW, zeroY);
    ctx.lineTo(plotX, zeroY);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
    fillGrad.addColorStop(0, 'rgba(229, 149, 66, 0.24)');
    fillGrad.addColorStop(0.5, 'rgba(217, 130, 43, 0.05)');
    fillGrad.addColorStop(1, 'rgba(217, 130, 43, 0.14)');
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const norm = i / samples;
      const hz = normToFreq(norm);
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

    // 6. Diamond control nodes at 60Hz, 1.2kHz, 12kHz
    const controlFreqs = [60, 1200, 12000];
    for (const hz of controlFreqs) {
      const cx = plotX + freqToNorm(hz) * plotW;
      const cy = dbToY(evalResponseDb(hz, state));
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4.5);
      ctx.lineTo(cx + 4.5, cy);
      ctx.lineTo(cx, cy + 4.5);
      ctx.lineTo(cx - 4.5, cy);
      ctx.closePath();
      ctx.fillStyle = '#0B0D10';
      ctx.fill();
      ctx.strokeStyle = '#E59542';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // 7. Interactive hover / touch scrub readout
    const hoverNorm = hoverNormRef.current;
    if (hoverNorm !== null) {
      const clampedNorm = Math.max(0, Math.min(1, hoverNorm));
      const hz = normToFreq(clampedNorm);
      const db = evalResponseDb(hz, state);
      const hx = plotX + clampedNorm * plotW;
      const hy = dbToY(db);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(Math.floor(hx) + 0.5, plotY);
      ctx.lineTo(Math.floor(hx) + 0.5, plotY + plotH);
      ctx.strokeStyle = 'rgba(229, 149, 66, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#E59542';
      ctx.fill();

      const line1 = `${formatFreq(hz)} · ${formatDb(db)}`;
      const line2 = describeFreqBand(hz);
      ctx.font = '11px "JetBrains Mono", monospace';
      const w1 = ctx.measureText(line1).width;
      ctx.font = '11px "Inter", system-ui, sans-serif';
      const w2 = ctx.measureText(line2).width;

      const boxW = Math.max(w1, w2) + 20;
      const boxH = 42;
      const placeLeft = hx + boxW + 14 > plotX + plotW;
      const bx = placeLeft
        ? Math.max(plotX + 8, hx - boxW - 10)
        : Math.min(plotX + plotW - boxW - 8, hx + 10);
      const by = hy < plotY + plotH * 0.45 ? plotY + plotH - boxH - 10 : plotY + 10;

      ctx.fillStyle = 'rgba(9, 10, 12, 0.95)';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = 'rgba(229, 149, 66, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.floor(bx) + 0.5, Math.floor(by) + 0.5, boxW, boxH);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#E59542';
      ctx.fillText(line1, bx + 10, by + 7);
      ctx.font = '400 11px "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#F3F4F6';
      ctx.fillText(line2, bx + 10, by + 23);
      ctx.restore();
    }

    // 8. Dual Analog VU / Peak Bar Meter strip below plot
    const meterTop = plotY + plotH + 34;
    const meterW = plotW;
    const segments = 32;
    const gap = 3;
    const segW = (meterW - gap * (segments - 1)) / segments;

    const channels = [
      { label: 'L', level: state.vuLeft, y: meterTop },
      { label: 'R', level: state.vuRight, y: meterTop + 18 },
    ];

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';

    for (const ch of channels) {
      ctx.fillStyle = '#B7BDC8';
      ctx.fillText(ch.label, plotX - 10, ch.y + 4.5);

      const litCount = Math.round(ch.level * segments);
      for (let s = 0; s < segments; s++) {
        const sx = plotX + s * (segW + gap);
        const isLit = s < litCount;
        const isHot = s >= Math.floor(segments * 0.82);

        if (isLit) {
          ctx.fillStyle = isHot ? '#E59542' : '#D9822B';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
        }
        ctx.fillRect(sx, ch.y, Math.max(2, segW), 9);
      }
    }

    ctx.fillStyle = '#97A0AE';
    ctx.textAlign = 'left';
    ctx.fillText('-24 dB', plotX, meterTop + 40);
    ctx.textAlign = 'center';
    ctx.fillText('-6 dB', plotX + meterW * 0.62, meterTop + 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E59542';
    ctx.fillText('0 dBVU · PEAK', plotX + meterW, meterTop + 40);
  }, []);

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
  }, [drawCanvas]);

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
    const duration = 240;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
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
  }, [drawCanvas, targetState]);

  const handleCanvasPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const { x: px, y: py, w: pw, h: ph } = plotBoundsRef.current;
    if (x >= px && x <= px + pw && y >= py && y <= py + ph + 16) {
      hoverNormRef.current = (x - px) / pw;
      drawCanvas(currentRef.current);
    } else if (hoverNormRef.current !== null) {
      hoverNormRef.current = null;
      drawCanvas(currentRef.current);
    }
  };

  const handleCanvasLeave = () => {
    if (hoverNormRef.current !== null) {
      hoverNormRef.current = null;
      drawCanvas(currentRef.current);
    }
  };

  const isEqAdjusted = eq.low !== 0 || eq.mid !== 0 || eq.high !== 0;

  return (
    <section
      id="tone"
      className="min-h-[calc(100svh-4rem)] flex items-center py-9 sm:py-12 lg:py-14"
    >
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* Left 5 columns: Sculpted 2-line display lockup + tactile analog console controls */}
          <div className="lg:col-span-5 space-y-5">
            <RevealRegion direction="from-left" immediate>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.04em] sm:tracking-[0.09em] text-ink-muted whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-tube-bright shrink-0"
                />
                <span>Class-A Analog Mastering · Nashville &amp; London</span>
              </p>
              <h1 className="mt-3 display-hero text-ink-primary">
                Class-A tube warmth
                <span className="block">
                  for your final master<span className="text-tube-bright">.</span>
                </span>
              </h1>
              <p className="mt-3.5 text-[15px] leading-[1.6] text-ink-secondary max-w-[46ch]">
                Hand-wound transformers, passive inductor EQ, and 1/4&quot; master tape — preserving the breath and depth of every mix.
              </p>
            </RevealRegion>

            {/* Circuit voicing tabs + 1-line musical description */}
            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                  Analog Circuit Voicing
                </span>
                <span className="font-mono text-[11px] text-tube-bright tabular-nums">
                  {activeFormat.shortLabel}
                </span>
              </div>

              <SegmentedTabs
                value={modeId}
                items={MODE_TABS}
                onChange={setModeId}
                ariaLabel="Select analog circuit voicing"
              />

              <p className="text-[13px] leading-[1.55] text-ink-secondary">
                {activeMode.sensorySummary}
              </p>
            </div>

            {/* 3-Band Passive EQ + Real Web Audio Tone Audition */}
            <div className="surface-panel rounded-[6px] p-4 sm:p-5 space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-2 pb-3 sm:pb-2.5 border-b border-[rgba(255,255,255,0.09)]">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-secondary">
                  3-Band Passive EQ
                </span>
                <div className="flex items-center justify-between sm:justify-end gap-1.5">
                  <Button
                    variant={audition.isPlaying ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={audition.toggle}
                    icon={
                      audition.isPlaying ? (
                        <Square className="w-3 h-3 fill-current" strokeWidth={1.6} />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      )
                    }
                  >
                    {audition.isPlaying ? 'Stop Audition' : 'Audition Tone'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!isEqAdjusted}
                    aria-label="Reset EQ bands to 0 dB"
                    onClick={() => setEq({ low: 0, mid: 0, high: 0 })}
                    icon={
                      <RotateCcw
                        className="w-3.5 h-3.5"
                        strokeWidth={1.4}
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                      />
                    }
                  >
                    0 dB
                  </Button>
                </div>
              </div>

              {(
                [
                  { key: 'low', label: 'Low 60Hz', sensory: 'Kick weight & warmth', value: eq.low },
                  { key: 'mid', label: 'Mid 1.2kHz', sensory: 'Vocal presence & focus', value: eq.mid },
                  { key: 'high', label: 'High 12kHz', sensory: 'Air & silk sheen', value: eq.high },
                ] as const
              ).map((band) => (
                <div key={band.key} className="pt-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs leading-[1.45]">
                    <label htmlFor={`eq-${band.key}`} className="flex items-baseline gap-2 min-w-0">
                      <span className="font-medium text-ink-primary shrink-0">{band.label}</span>
                      <span className="text-ink-muted truncate">{band.sensory}</span>
                    </label>
                    <span className="font-mono tabular-nums text-tube-bright shrink-0">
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
                    aria-valuetext={`${band.label}: ${formatDb(band.value)}`}
                  />
                </div>
              ))}
            </div>

            {/* Action strip with exact height parity */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <Button
                variant="primary"
                size="md"
                onClick={(event) => onOpenBooking(event.currentTarget)}
              >
                Book a Session
              </Button>
              <a
                href="#signal-chain"
                className="min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 px-4 rounded-[4px] inline-flex items-center gap-2 text-sm font-medium leading-[1.4] py-1.5 text-ink-secondary bg-surface-elevated border border-[rgba(255,255,255,0.1)] hover:text-ink-primary hover:bg-surface-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright"
              >
                <span>Signal Chain</span>
                <ArrowDown
                  className="w-3.5 h-3.5"
                  strokeWidth={1.5}
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </a>
            </div>
          </div>

          {/* Right 7 columns: Calibrated Mastering Analyzer & Metric Console */}
          <RevealRegion
            direction="from-right"
            immediate
            delayMs={60}
            className="lg:col-span-7"
          >
            <div className="surface-console rounded-[6px] overflow-hidden">
              {/* Subtle amber machined chassis top hairline */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-tube-bright/85 via-tube/35 to-transparent"
              />

              {/* Verdict-first chart header + unobstructed reference band legend */}
              <div
                ref={verdictBarRef}
                className="relative px-5 sm:px-6 py-4 border-b border-[rgba(255,255,255,0.09)] bg-surface-elevated/70 space-y-2 overflow-hidden"
              >
                {relayPulseSeq > 0 && (
                  <span
                    key={`verdict-pulse-${relayPulseSeq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-tube/35 relay-pulse-overlay"
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-tube-bright ring-2 ring-tube/25 shrink-0"
                    />
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                      Live Sonic Verdict · {activeMode.label}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-surface-primary border border-[rgba(255,255,255,0.1)] font-mono text-[11px] leading-[1.45] text-ink-secondary">
                      <span
                        aria-hidden="true"
                        className="w-3 h-2 inline-block bg-[rgba(255,255,255,0.12)] border-y border-dashed border-[rgba(255,255,255,0.4)]"
                      />
                      <span>Reference ±1.5 dB</span>
                    </span>
                  </div>
                </div>

                <p className="font-display text-[15.5px] sm:text-[17px] font-medium leading-[1.35] tracking-[-0.01em] text-ink-primary">
                  {liveReadout.verdict}
                </p>
              </div>

              {/* Locked 3:2 HiDPI Interactive Canvas Stage */}
              <div
                ref={canvasWrapRef}
                className="relative w-full aspect-[3/2] bg-[#0B0D10] cursor-crosshair"
              >
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label={`Frequency response in ${activeMode.label} mode for ${activeFormat.label}: ${liveReadout.verdict}`}
                  onPointerMove={(e) => handleCanvasPointer(e.clientX, e.clientY)}
                  onPointerDown={(e) => handleCanvasPointer(e.clientX, e.clientY)}
                  onPointerLeave={handleCanvasLeave}
                  className="block w-full h-full touch-pan-y"
                />
              </div>

              {/* Calibrated bottom metric strip with rolling readouts & GPU analog runway meters */}
              <div
                ref={meterDeckRef}
                className="relative grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[rgba(255,255,255,0.09)] border-t border-[rgba(255,255,255,0.1)] bg-surface-primary overflow-hidden"
              >
                {relayPulseSeq > 0 && (
                  <span
                    key={`meter-pulse-${relayPulseSeq}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-tube/25 relay-pulse-overlay"
                  />
                )}
                <div className="px-5 py-4 sm:py-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2 sm:block">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                        Output Loudness
                      </p>
                      <p className="sm:mt-2 font-mono text-base sm:text-[17px] font-medium tracking-[-0.02em] text-ink-primary tabular-nums leading-none">
                        {displayMeters.lufs.toFixed(1)} LUFS
                      </p>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2.5 h-[3px] w-full rounded-[1px] bg-[rgba(255,255,255,0.08)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full bg-tube-bright meter-bar-fill"
                        style={{ transform: `scaleX(${lufsRatio.toFixed(3)})` }}
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 pt-2.5 border-t border-[rgba(255,255,255,0.06)] text-xs leading-[1.4] text-ink-secondary">
                    {liveReadout.lufsMeaning}
                  </p>
                </div>

                <div className="px-5 py-4 sm:py-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2 sm:block">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                        Stereo Phase
                      </p>
                      <p className="sm:mt-2 font-mono text-base sm:text-[17px] font-medium tracking-[-0.02em] text-tube-bright tabular-nums leading-none">
                        +{displayMeters.phase.toFixed(2)} CORR
                      </p>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2.5 h-[3px] w-full rounded-[1px] bg-[rgba(255,255,255,0.08)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full bg-tube-bright meter-bar-fill"
                        style={{ transform: `scaleX(${phaseRatio.toFixed(3)})` }}
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 pt-2.5 border-t border-[rgba(255,255,255,0.06)] text-xs leading-[1.4] text-ink-secondary">
                    {liveReadout.phaseMeaning}
                  </p>
                </div>

                <div className="px-5 py-4 sm:py-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2 sm:block">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-muted">
                        Tube Harmonics
                      </p>
                      <p className="sm:mt-2 font-mono text-base sm:text-[17px] font-medium tracking-[-0.02em] text-ink-primary tabular-nums leading-none">
                        {displayMeters.thd.toFixed(2)}% THD
                      </p>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2.5 h-[3px] w-full rounded-[1px] bg-[rgba(255,255,255,0.08)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full bg-tube meter-bar-fill"
                        style={{ transform: `scaleX(${thdRatio.toFixed(3)})` }}
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 pt-2.5 border-t border-[rgba(255,255,255,0.06)] text-xs leading-[1.4] text-ink-secondary">
                    {liveReadout.thdMeaning}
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
