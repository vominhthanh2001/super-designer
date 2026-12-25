import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatClockFromOffset,
  STAGE_META,
  type NightRecord,
  type SleepStage,
} from '../../data/biometrics';

interface HypnogramCanvasProps {
  night: NightRecord;
  privacyLocked: boolean;
}

const TRACK_ORDER: SleepStage[] = ['awake', 'rem', 'light', 'deep'];
const CANVAS_HEIGHT = 164;
const PAD_LEFT = 64;
const PAD_RIGHT = 28;
const PAD_TOP = 14;
const PAD_BOTTOM = 26;

function drawRoundedBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

export function HypnogramCanvas({ night, privacyLocked }: HypnogramCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(320);
  const [scrubMin, setScrubMin] = useState<number | null>(null);

  const totalMin = night.timeInBedMin;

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
    const barH = 14;

    const xForMin = (min: number) => PAD_LEFT + (min / totalMin) * plotW;
    const yCenterForStage = (stage: SleepStage) =>
      PAD_TOP + STAGE_META[stage].rowIndex * rowStep + rowStep / 2;

    // Soft reference highlight along the Deep Sleep track (the restorative zone)
    const deepY = yCenterForStage('deep');
    ctx.fillStyle = 'rgba(76, 124, 168, 0.08)';
    drawRoundedBar(ctx, PAD_LEFT, deepY - 12, plotW, 24, 8);

    // Plain Vietnamese stage labels (zero gridline clutter)
    ctx.font = '500 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    TRACK_ORDER.forEach((stage, idx) => {
      const cy = PAD_TOP + idx * rowStep + rowStep / 2;
      ctx.fillStyle = stage === 'deep' ? '#BDC4D0' : '#9CA6B5';
      ctx.fillText(STAGE_META[stage].label, 0, cy);
    });

    // Subtle transition connectors between segments
    ctx.lineWidth = 1;
    for (let i = 0; i < night.hypnogram.length - 1; i++) {
      const a = night.hypnogram[i];
      const b = night.hypnogram[i + 1];
      const tx = Math.round(xForMin(a.endMin)) + 0.5;
      const ya = yCenterForStage(a.stage);
      const yb = yCenterForStage(b.stage);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.beginPath();
      ctx.moveTo(tx, ya);
      ctx.lineTo(tx, yb);
      ctx.stroke();
    }

    // Stage bars
    night.hypnogram.forEach((seg) => {
      const x1 = xForMin(seg.startMin);
      const x2 = xForMin(seg.endMin);
      const w = Math.max(3, x2 - x1);
      const cy = yCenterForStage(seg.stage);
      const isActive = activeSegment === seg;

      ctx.fillStyle = STAGE_META[seg.stage].color;
      ctx.globalAlpha = scrubMin === null ? 0.92 : isActive ? 1 : 0.42;
      drawRoundedBar(ctx, x1, cy - barH / 2, w, barH, 4);
    });
    ctx.globalAlpha = 1;

    // Clean start / mid / wake time ticks
    const tickFractions = [0, 0.5, 1];
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#9CA6B5';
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
      ctx.textAlign = idx === 0 ? 'left' : idx === tickFractions.length - 1 ? 'right' : 'center';
      ctx.fillText(label, tx, CANVAS_HEIGHT - PAD_BOTTOM + 8);
    });

    // Interactive scrub crosshair
    if (scrubMin !== null && activeSegment) {
      const sx = Math.round(xForMin(scrubMin)) + 0.5;
      const sy = yCenterForStage(activeSegment.stage);

      ctx.strokeStyle = 'rgba(242, 244, 247, 0.42)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, PAD_TOP - 2);
      ctx.lineTo(sx, CANVAS_HEIGHT - PAD_BOTTOM + 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#090B0E';
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = STAGE_META[activeSegment.stage].color;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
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
      <div className="flex items-center justify-between gap-2 min-h-[22px]">
        <div className="flex items-center gap-2 min-w-0">
          {activeSegment && scrubMin !== null ? (
            <>
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: STAGE_META[activeSegment.stage].color }}
                aria-hidden="true"
              />
              <span className="font-mono text-[12.5px] tabular-nums text-ink font-medium">
                {formatClockFromOffset(night.startClockMin, scrubMin)}
              </span>
              <span className="text-[12.5px] text-ink-2 truncate">
                {STAGE_META[activeSegment.stage].label}
              </span>
            </>
          ) : (
            <span className="text-[12px] leading-[1.4] text-ink-3">
              Chạm vào biểu đồ để xem từng giờ
            </span>
          )}
        </div>

        <span className="font-mono text-[12px] tabular-nums text-ink-2 shrink-0">
          {activeSegment
            ? privacyLocked
              ? 'Tim •• nhịp/p'
              : `Tim ${activeSegment.hr} nhịp/p`
            : `${night.bedtimeLabel} → ${night.waketimeLabel}`}
        </span>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Diễn biến giấc ngủ từ ${night.bedtimeLabel} đến ${night.waketimeLabel}`}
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
