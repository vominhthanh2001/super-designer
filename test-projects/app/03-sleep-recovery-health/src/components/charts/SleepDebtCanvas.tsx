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

const CANVAS_HEIGHT = 160;
const PAD_LEFT = 46;
const PAD_RIGHT = 8;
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
  const [width, setWidth] = useState(312);

  const matchIndex = points.findIndex((p) => p.id === selectedNightId);
  const [activeIdx, setActiveIdx] = useState(
    matchIndex >= 0 ? matchIndex : Math.max(0, points.length - 1)
  );

  useEffect(() => {
    const match = points.findIndex((p) => p.id === selectedNightId);
    setActiveIdx(match >= 0 ? match : Math.max(0, points.length - 1));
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

    // Single clear reference anchor: Personal sleep goal (7h 30m)
    const targetY = Math.round(yForMin(PERSONAL_BASELINES.sleepTargetMin)) + 0.5;
    ctx.strokeStyle = 'rgba(217, 164, 91, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, targetY);
    ctx.lineTo(PAD_LEFT + plotW, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D9A45B';
    ctx.fillText('7h 30', 0, targetY);

    // Subtle baseline floor
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, Math.round(baseLineY) + 0.5);
    ctx.lineTo(PAD_LEFT + plotW, Math.round(baseLineY) + 0.5);
    ctx.stroke();

    // 7 rounded vertical bars with subtle top-to-bottom sheen
    const slotW = plotW / points.length;
    const barW = Math.min(26, Math.max(14, slotW * 0.52));

    points.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * slotW + slotW / 2;
      const topY = Math.min(yForMin(pt.durationMin), baseLineY - 10);
      const x = cx - barW / 2;
      const isSelected = idx === activeIdx;

      const [topColor, baseColor] =
        pt.debtDeltaMin >= 0
          ? ['#76D6B2', '#5CC49E']
          : pt.debtDeltaMin <= -45
            ? ['#D79973', '#C4815A']
            : ['#E7BC7C', '#D9A45B'];

      const grad = ctx.createLinearGradient(x, topY, x, baseLineY);
      grad.addColorStop(0, topColor);
      grad.addColorStop(1, baseColor);

      ctx.fillStyle = grad;
      ctx.globalAlpha = isSelected ? 0.98 : 0.52;

      const r = 6.5;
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
        ctx.strokeStyle = 'rgba(242, 244, 247, 0.52)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.font = isSelected
        ? '600 11px "Inter", system-ui, sans-serif'
        : '500 11px "Inter", system-ui, sans-serif';
      ctx.fillStyle = isSelected ? '#F2F4F7' : '#8E99AA';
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
            {privacyLocked ? '••h ••m' : formatDuration(activePoint.durationMin)}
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
          aria-label="Seven-day sleep duration compared against your 7h 30m nightly goal"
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
