import { useCallback, useEffect, useRef, useState } from 'react';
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
const CANVAS_HEIGHT = 172;
const PAD_LEFT = 54;
const PAD_RIGHT = 6;
const PAD_TOP = 14;
const PAD_BOTTOM = 28;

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

export function HypnogramCanvas({ night, privacyLocked }: HypnogramCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(312);
  const [scrubMin, setScrubMin] = useState<number | null>(null);

  const totalMin = night.timeInBedMin;
  const deepStage = night.stages.find((s) => s.stage === 'deep');

  useEffect(() => {
    setScrubMin(null);
  }, [night.id]);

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

  const activeSegment =
    scrubMin !== null
      ? night.hypnogram.find((seg) => scrubMin >= seg.startMin && scrubMin <= seg.endMin) ??
        night.hypnogram[night.hypnogram.length - 1]
      : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(CANVAS_HEIGHT * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, CANVAS_HEIGHT);

    const plotW = Math.max(80, width - PAD_LEFT - PAD_RIGHT);
    const plotH = CANVAS_HEIGHT - PAD_TOP - PAD_BOTTOM;
    const rowStep = plotH / TRACK_ORDER.length;
    const barH = 10;

    const xForMin = (min: number) => PAD_LEFT + (min / totalMin) * plotW;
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

      // Quiet horizontal hairline track across plot width
      ctx.strokeStyle =
        stage === 'deep' ? 'rgba(78, 134, 184, 0.16)' : 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, lineY);
      ctx.lineTo(PAD_LEFT + plotW, lineY);
      ctx.stroke();

      // Stage color dot + crisp label
      ctx.fillStyle = STAGE_META[stage].color;
      ctx.globalAlpha = stage === 'light' ? 0.8 : 0.95;
      ctx.beginPath();
      ctx.arc(3, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = stage === 'deep' ? '#D2DAE6' : '#96A1B2';
      ctx.fillText(STAGE_META[stage].label, 11, cy);
    });

    // Hairline bottom axis rule
    const axisY = Math.round(PAD_TOP + plotH + 3) + 0.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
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
      ctx.globalAlpha = scrubMin === null ? 0.3 : 0.16;
      ctx.beginPath();
      ctx.moveTo(tx, ya);
      ctx.lineTo(tx, yb);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Smooth rounded stage capsules with subtle top-to-bottom dark-surface luminance
    night.hypnogram.forEach((seg) => {
      const rawX1 = xForMin(seg.startMin);
      const rawX2 = xForMin(seg.endMin);
      const rawW = rawX2 - rawX1;
      const inset = rawW > 10 ? 0.75 : 0;
      const w = Math.max(5.5, rawW - inset * 2);
      const rawLeft = rawW < 5.5 ? (rawX1 + rawX2) / 2 - w / 2 : rawX1 + inset;
      const x = Math.max(PAD_LEFT, Math.min(PAD_LEFT + plotW - w, rawLeft));
      const cy = yCenterForStage(seg.stage);
      const y = cy - barH / 2;
      const isActive = activeSegment === seg;
      const meta = STAGE_META[seg.stage];

      const fillGrad = ctx.createLinearGradient(x, y, x, y + barH);
      fillGrad.addColorStop(0, meta.colorTop);
      fillGrad.addColorStop(1, meta.color);

      ctx.globalAlpha = scrubMin === null ? 0.94 : isActive ? 1 : 0.34;
      ctx.fillStyle = fillGrad;
      drawCapsulePath(ctx, x, y, w, barH, barH / 2);
      ctx.fill();

      if (w >= 7 && (scrubMin === null || isActive)) {
        ctx.strokeStyle = isActive
          ? 'rgba(255, 255, 255, 0.34)'
          : 'rgba(255, 255, 255, 0.13)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;

    // Balanced nocturnal clock ticks (Start · Midpoint · Wake)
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
      ctx.fillText(label, tx, axisY + 7);
    });

    // Interactive scrub crosshair
    if (scrubMin !== null && activeSegment) {
      const sx = Math.round(xForMin(scrubMin)) + 0.5;
      const sy = yCenterForStage(activeSegment.stage);

      ctx.strokeStyle = 'rgba(242, 244, 247, 0.38)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2.5, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, PAD_TOP - 2);
      ctx.lineTo(sx, axisY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#11141A';
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(242, 244, 247, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = STAGE_META[activeSegment.stage].colorTop;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [width, night, totalMin, scrubMin, activeSegment]);

  const handlePointer = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const plotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const relX = clientX - rect.left - PAD_LEFT;
      const clamped = Math.max(0, Math.min(plotW, relX));
      setScrubMin(Math.round((clamped / plotW) * totalMin));
    },
    [totalMin]
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 min-h-[20px]">
        <div className="flex items-center gap-2 min-w-0">
          {activeSegment && scrubMin !== null ? (
            <>
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: STAGE_META[activeSegment.stage].color }}
                aria-hidden="true"
              />
              <span className="font-mono text-[12px] tabular-nums text-ink font-medium">
                {formatClockFromOffset(night.startClockMin, scrubMin)}
              </span>
              <span className="text-[12px] text-ink-2 truncate">
                {STAGE_META[activeSegment.stage].label}
              </span>
            </>
          ) : (
            <span className="text-[11.5px] leading-[1.4] text-ink-3">
              Touch to inspect timeline
            </span>
          )}
        </div>

        <span className="font-mono text-[11.5px] tabular-nums text-ink-2 shrink-0">
          {activeSegment
            ? privacyLocked
              ? '•• bpm'
              : `${activeSegment.hr} bpm`
            : privacyLocked
              ? '•• deep · ••%'
              : `${deepStage ? formatDuration(deepStage.minutes) : '1h 54m'} deep · ${night.efficiencyPct}%`}
        </span>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Sleep stages from ${night.bedtimeLabel} to ${night.waketimeLabel}`}
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            handlePointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'mouse') {
              handlePointer(e.clientX);
            }
          }}
          onPointerLeave={() => setScrubMin(null)}
          className="block w-full cursor-crosshair rounded-lg"
        />
      </div>
    </div>
  );
}
