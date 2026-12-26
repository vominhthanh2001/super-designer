import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatClockFromOffset,
  formatDuration,
  STAGE_META,
  type NightRecord,
  type SleepStage,
} from '../../data/biometrics';

interface HypnogramCanvasProps {
  night: NightRecord;
  privacyLocked: boolean;
}

const TRACK_ORDER: SleepStage[] = ['awake', 'rem', 'light', 'deep'];
const CANVAS_HEIGHT = 176;
const PAD_LEFT = 56;
const PAD_RIGHT = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 30;

function drawCapsulePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  maxRadius: number
) {
  const r = Math.max(0, Math.min(maxRadius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function getDefaultScrubMin(night: NightRecord): number {
  const deepSegments = night.hypnogram.filter((s) => s.stage === 'deep');
  const pool = deepSegments.length > 0 ? deepSegments : night.hypnogram;
  if (pool.length === 0) return 0;
  let longest = pool[0];
  for (const seg of pool) {
    if (seg.endMin - seg.startMin > longest.endMin - longest.startMin) {
      longest = seg;
    }
  }
  return Math.round((longest.startMin + longest.endMin) / 2);
}

export function HypnogramCanvas({ night, privacyLocked }: HypnogramCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(312);
  const [scrubMin, setScrubMin] = useState<number>(() => getDefaultScrubMin(night));
  const [isDragging, setIsDragging] = useState(false);
  const [userScrubbed, setUserScrubbed] = useState(false);

  const totalMin = night.timeInBedMin;

  // Reset to pinned peak restorative deep-sleep stage whenever the period changes
  useEffect(() => {
    setScrubMin(getDefaultScrubMin(night));
    setUserScrubbed(false);
    setIsDragging(false);
  }, [night]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => {
      const next = Math.max(240, Math.floor(wrap.clientWidth));
      setWidth(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const activeSegIndex = useMemo(() => {
    const found = night.hypnogram.findIndex(
      (seg) => scrubMin >= seg.startMin && scrubMin <= seg.endMin
    );
    return found >= 0 ? found : Math.max(0, night.hypnogram.length - 1);
  }, [night.hypnogram, scrubMin]);

  const activeSegment = night.hypnogram[activeSegIndex] ?? night.hypnogram[0];

  const plotW = Math.max(80, width - PAD_LEFT - PAD_RIGHT);
  const plotH = CANVAS_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const rowStep = plotH / TRACK_ORDER.length;

  const scrubX = PAD_LEFT + (Math.max(0, Math.min(totalMin, scrubMin)) / Math.max(1, totalMin)) * plotW;
  const scrubY = activeSegment
    ? PAD_TOP + STAGE_META[activeSegment.stage].rowIndex * rowStep + rowStep / 2
    : PAD_TOP + plotH / 2;

  // Base hypnogram canvas only repaints when layout, period, or active stage segment changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(CANVAS_HEIGHT * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, CANVAS_HEIGHT);

    const barH = 10;
    const xForMin = (min: number) => PAD_LEFT + (min / Math.max(1, totalMin)) * plotW;
    const yCenterForStage = (stage: SleepStage) =>
      PAD_TOP + STAGE_META[stage].rowIndex * rowStep + rowStep / 2;

    // Restorative Deep Sleep nocturnal band
    const deepY = yCenterForStage('deep');
    const deepBandH = Math.min(22, rowStep - 6);
    ctx.fillStyle = 'rgba(78, 134, 184, 0.085)';
    drawCapsulePath(ctx, PAD_LEFT, deepY - deepBandH / 2, plotW, deepBandH, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(78, 134, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle hairline horizontal guide lines + stage legend on left
    ctx.font = '500 11px "Inter", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    TRACK_ORDER.forEach((stage, idx) => {
      const cy = PAD_TOP + idx * rowStep + rowStep / 2;
      const lineY = Math.round(cy) + 0.5;
      const isActiveTrack = activeSegment?.stage === stage;

      ctx.strokeStyle =
        stage === 'deep'
          ? 'rgba(78, 134, 184, 0.18)'
          : isActiveTrack
            ? 'rgba(255, 255, 255, 0.1)'
            : 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, lineY);
      ctx.lineTo(PAD_LEFT + plotW, lineY);
      ctx.stroke();

      // Stage color dot + crisp label with clear spacing off plot area
      ctx.fillStyle = STAGE_META[stage].color;
      ctx.globalAlpha = isActiveTrack ? 1 : stage === 'light' ? 0.78 : 0.9;
      ctx.beginPath();
      ctx.arc(4, cy, isActiveTrack ? 3 : 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = isActiveTrack ? '#F2F4F7' : stage === 'deep' ? '#C5CFDE' : '#96A1B2';
      ctx.fillText(STAGE_META[stage].label, 12, cy);
    });

    // Hairline bottom axis rule
    const axisY = Math.round(PAD_TOP + plotH + 4) + 0.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, axisY);
    ctx.lineTo(PAD_LEFT + plotW, axisY);
    ctx.stroke();

    // Gradient-blended nocturnal transition connectors
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    for (let i = 0; i < night.hypnogram.length - 1; i++) {
      const a = night.hypnogram[i];
      const b = night.hypnogram[i + 1];
      const tx = Math.max(PAD_LEFT + 3, Math.min(PAD_LEFT + plotW - 3, xForMin(a.endMin)));
      const ya = yCenterForStage(a.stage);
      const yb = yCenterForStage(b.stage);
      const grad = ctx.createLinearGradient(tx, ya, tx, yb);
      grad.addColorStop(0, STAGE_META[a.stage].color);
      grad.addColorStop(1, STAGE_META[b.stage].color);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = i === activeSegIndex || i + 1 === activeSegIndex ? 0.42 : 0.2;
      ctx.beginPath();
      ctx.moveTo(tx, ya);
      ctx.lineTo(tx, yb);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Smooth rounded stage capsules with subtle top-to-bottom dark-surface luminance
    night.hypnogram.forEach((seg, idx) => {
      const rawX1 = xForMin(seg.startMin);
      const rawX2 = xForMin(seg.endMin);
      const rawW = rawX2 - rawX1;
      const inset = rawW > 10 ? 0.75 : 0;
      const w = Math.max(5.5, rawW - inset * 2);
      const rawLeft = rawW < 5.5 ? (rawX1 + rawX2) / 2 - w / 2 : rawX1 + inset;
      const x = Math.max(PAD_LEFT, Math.min(PAD_LEFT + plotW - w, rawLeft));
      const cy = yCenterForStage(seg.stage);
      const y = cy - barH / 2;
      const isActive = idx === activeSegIndex;
      const meta = STAGE_META[seg.stage];

      const fillGrad = ctx.createLinearGradient(x, y, x, y + barH);
      fillGrad.addColorStop(0, meta.colorTop);
      fillGrad.addColorStop(1, meta.color);

      ctx.globalAlpha = isActive ? 1 : 0.46;
      ctx.fillStyle = fillGrad;
      drawCapsulePath(ctx, x, y, w, barH, barH / 2);
      ctx.fill();

      if (w >= 7) {
        ctx.strokeStyle = isActive
          ? 'rgba(255, 255, 255, 0.42)'
          : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = isActive ? 1 : 0.75;
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;

    // Balanced nocturnal clock ticks (Start · Midpoint · Wake) with crisp axis clearance
    const tickFractions = [0, 0.5, 1];
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8C97A8';
    ctx.textBaseline = 'top';

    tickFractions.forEach((f, idx) => {
      const min = Math.round(totalMin * f);
      const tx = xForMin(min);
      const label =
        idx === 0
          ? night.bedtimeLabel
          : idx === tickFractions.length - 1
            ? night.waketimeLabel
            : formatClockFromOffset(night.startClockMin, min);
      ctx.textAlign =
        idx === 0 ? 'left' : idx === tickFractions.length - 1 ? 'right' : 'center';
      ctx.fillText(label, tx, axisY + 9);
    });
  }, [width, night, totalMin, activeSegIndex, activeSegment, plotW, plotH, rowStep]);

  const handlePointer = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const currentPlotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const relX = clientX - rect.left - PAD_LEFT;
      const clamped = Math.max(0, Math.min(currentPlotW, relX));
      setScrubMin(Math.round((clamped / currentPlotW) * totalMin));
      setUserScrubbed(true);
    },
    [totalMin]
  );

  const stepSegment = useCallback(
    (delta: number) => {
      const nextIdx = Math.max(
        0,
        Math.min(night.hypnogram.length - 1, activeSegIndex + delta)
      );
      const seg = night.hypnogram[nextIdx];
      if (!seg) return;
      setScrubMin(Math.round((seg.startMin + seg.endMin) / 2));
      setUserScrubbed(true);
    },
    [activeSegIndex, night.hypnogram]
  );

  const segDurationMin = activeSegment
    ? Math.max(1, activeSegment.endMin - activeSegment.startMin)
    : 0;
  const activeColor = activeSegment ? STAGE_META[activeSegment.stage].color : '#4E86B8';
  const activeColorTop = activeSegment ? STAGE_META[activeSegment.stage].colorTop : '#6BA2D4';

  return (
    <div className="space-y-2">
      {/* Pinned Default Active Stage Readout (always populated, updates live on scrub) */}
      <div className="flex items-center justify-between gap-2 min-h-[22px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="h-2 w-2 rounded-full shrink-0 transition-transform duration-150"
            style={{
              backgroundColor: activeColor,
              transform: isDragging ? 'scale(1.25)' : 'scale(1)',
            }}
            aria-hidden="true"
          />
          <span className="font-mono text-[12px] tabular-nums text-ink font-medium whitespace-nowrap">
            {formatClockFromOffset(night.startClockMin, scrubMin)}
          </span>
          {activeSegment && (
            <span className="text-[12px] font-medium text-ink-2 whitespace-nowrap">
              {STAGE_META[activeSegment.stage].label}
            </span>
          )}
          <span className="font-mono text-[11px] tabular-nums text-ink-3 truncate">
            · {privacyLocked ? '••m' : formatDuration(segDurationMin)}
            {!userScrubbed ? ' · Peak' : ''}
          </span>
        </div>

        <span className="font-mono text-[11.5px] tabular-nums text-ink-2 shrink-0 whitespace-nowrap">
          {activeSegment
            ? privacyLocked
              ? '•• bpm · •• ms'
              : `${activeSegment.hr} bpm · ${activeSegment.hrv} ms`
            : privacyLocked
              ? '••%'
              : `${night.efficiencyPct}%`}
        </span>
      </div>

      <div ref={wrapRef} className="relative w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          tabIndex={0}
          aria-label={`Sleep stages from ${night.bedtimeLabel} to ${night.waketimeLabel}. Currently inspecting ${activeSegment ? STAGE_META[activeSegment.stage].label : 'sleep'} at ${formatClockFromOffset(night.startClockMin, scrubMin)}. Use left or right arrow keys or drag to scrub.`}
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setIsDragging(true);
            handlePointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'mouse') {
              handlePointer(e.clientX);
            }
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepSegment(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepSegment(-1);
            }
          }}
          className="block w-full cursor-crosshair rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
        />

        {/* GPU-composited scrub beam & tactile stage beacon (translate3d/scale only, zero reflow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
        >
          <span
            data-dragging={isDragging ? 'true' : 'false'}
            className="tactile-scrub-beam absolute left-0 top-0 w-px will-change-transform"
            style={{
              height: `${plotH + 6}px`,
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(242,244,247,0.42) 0px, rgba(242,244,247,0.42) 3px, transparent 3px, transparent 6px)',
              transform: `translate3d(${Math.round(scrubX)}px, ${PAD_TOP - 2}px, 0)`,
            }}
          />

          <span
            data-dragging={isDragging ? 'true' : 'false'}
            className="tactile-scrub-node absolute left-0 top-0 -ml-[7px] -mt-[7px] flex h-[14px] w-[14px] items-center justify-center will-change-transform"
            style={{
              transform: `translate3d(${Math.round(scrubX)}px, ${Math.round(scrubY)}px, 0) scale(${
                isDragging ? 1.2 : 1
              })`,
            }}
          >
            <span
              key={`${night.id}-${activeSegIndex}`}
              className="tactile-beacon-pulse absolute inset-0 rounded-full"
              style={{ border: `1.5px solid ${activeColorTop}` }}
            />
            <span
              className="flex h-[12px] w-[12px] items-center justify-center rounded-full bg-surface border border-white/60"
            >
              <span
                className="h-[6px] w-[6px] rounded-full"
                style={{ backgroundColor: activeColorTop }}
              />
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
