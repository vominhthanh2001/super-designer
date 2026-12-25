import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatDeltaHuman,
  formatDuration,
  PERSONAL_BASELINES,
  type SevenDaySleepPoint,
} from '../../data/biometrics';

interface SleepDebtCanvasProps {
  points: SevenDaySleepPoint[];
  selectedNightId: string;
  privacyLocked: boolean;
}

const CANVAS_HEIGHT = 158;
const PAD_LEFT = 42;
const PAD_RIGHT = 14;
const PAD_TOP = 18;
const PAD_BOTTOM = 26;
const MAX_MIN = 530;
const MIN_MIN = 260;

export function SleepDebtCanvas({
  points,
  selectedNightId,
  privacyLocked,
}: SleepDebtCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(320);

  const initialIdx = Math.max(
    0,
    points.findIndex((p) => p.id === selectedNightId)
  );
  const [activeIdx, setActiveIdx] = useState(initialIdx);

  useEffect(() => {
    const match = points.findIndex((p) => p.id === selectedNightId);
    if (match >= 0) setActiveIdx(match);
  }, [selectedNightId, points]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => setWidth(Math.max(240, Math.floor(wrap.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const activePoint = points[activeIdx] ?? points[points.length - 1];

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
    const baseLineY = PAD_TOP + plotH;

    const yForMin = (min: number) => {
      const ratio = (min - MIN_MIN) / (MAX_MIN - MIN_MIN);
      return PAD_TOP + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
    };

    // Single clear reference anchor: Personal sleep target (7g 30p) — zero gridline clutter
    const targetY = Math.round(yForMin(PERSONAL_BASELINES.sleepTargetMin)) + 0.5;
    ctx.strokeStyle = 'rgba(217, 164, 91, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, targetY);
    ctx.lineTo(PAD_LEFT + plotW, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D9A45B';
    ctx.fillText('7g30', 0, targetY);

    // Subtle baseline floor
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, Math.round(baseLineY) + 0.5);
    ctx.lineTo(PAD_LEFT + plotW, Math.round(baseLineY) + 0.5);
    ctx.stroke();

    // 7 rounded vertical bars (calm consumer palette — zero harsh red alarm for 1 short night)
    const slotW = plotW / points.length;
    const barW = Math.min(26, Math.max(14, slotW * 0.54));

    points.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * slotW + slotW / 2;
      const topY = Math.min(yForMin(pt.durationMin), baseLineY - 10);
      const x = cx - barW / 2;
      const isSelected = idx === activeIdx;

      const fillColor =
        pt.debtDeltaMin >= 0
          ? '#58B894'
          : pt.debtDeltaMin <= -45
            ? '#C8855E'
            : '#D9A45B';

      ctx.fillStyle = fillColor;
      ctx.globalAlpha = isSelected ? 1 : 0.55;

      const r = 6;
      ctx.beginPath();
      ctx.moveTo(x + r, topY);
      ctx.lineTo(x + barW - r, topY);
      ctx.quadraticCurveTo(x + barW, topY, x + barW, topY + r);
      ctx.lineTo(x + barW, baseLineY);
      ctx.lineTo(x, baseLineY);
      ctx.lineTo(x, topY + r);
      ctx.quadraticCurveTo(x, topY, x + r, topY);
      ctx.closePath();
      ctx.fill();

      if (isSelected) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(242, 244, 247, 0.72)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.font = isSelected
        ? '600 11px "Be Vietnam Pro", sans-serif'
        : '500 11px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = isSelected ? '#F2F4F7' : '#9CA6B5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(pt.dayShort, cx, baseLineY + 8);
    });
  }, [width, points, activeIdx]);

  const handleSelect = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const plotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const relX = clientX - rect.left - PAD_LEFT;
      const idx = Math.floor((relX / plotW) * points.length);
      setActiveIdx(Math.max(0, Math.min(points.length - 1, idx)));
    },
    [points.length]
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ink-2">
          {activePoint.dayShort} · {activePoint.dateLabel}
        </span>
        <div className="flex items-center gap-2 text-[12.5px] tabular-nums">
          <span className="font-mono text-ink font-medium">
            {privacyLocked ? '••g ••p' : formatDuration(activePoint.durationMin)}
          </span>
          <span
            className={
              activePoint.debtDeltaMin >= 0 ? 'text-sage' : 'text-accent'
            }
          >
            {privacyLocked ? '••' : formatDeltaHuman(activePoint.debtDeltaMin)}
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Biểu đồ thời lượng ngủ 7 ngày gần đây so với mục tiêu 7 giờ 30 phút"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => handleSelect(e.clientX)}
          onPointerMove={(e) => {
            if (e.buttons === 1) handleSelect(e.clientX);
          }}
          className="block w-full cursor-pointer rounded-lg"
        />
      </div>
    </div>
  );
}
