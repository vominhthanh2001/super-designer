import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatDuration,
  formatSignedMin,
  type SevenDaySleepPoint,
} from '../../data/biometrics';

interface SleepDebtCanvasProps {
  points: SevenDaySleepPoint[];
  selectedNightId: string;
  privacyLocked: boolean;
}

const CANVAS_HEIGHT = 166;
const PAD_LEFT = 36;
const PAD_RIGHT = 32; // >= 28px right margin clearance
const PAD_TOP = 16;
const PAD_BOTTOM = 26;
const MAX_MIN = 540; // 9h scale ceiling
const MIN_MIN = 240; // 4h scale floor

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
    const yForMin = (min: number) => {
      const ratio = (min - MIN_MIN) / (MAX_MIN - MIN_MIN);
      return PAD_TOP + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
    };

    // Subtle horizontal hour rules (5g, 7g30, 9g)
    const ticks = [
      { min: 300, label: '5g' },
      { min: 450, label: '7g30', isTarget: true },
      { min: 540, label: '9g' },
    ];

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    ticks.forEach((t) => {
      const y = Math.round(yForMin(t.min)) + 0.5;
      ctx.strokeStyle = t.isTarget
        ? 'rgba(217, 164, 91, 0.42)'
        : 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 1;
      if (t.isTarget) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, y);
      ctx.lineTo(PAD_LEFT + plotW, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = t.isTarget ? '#D9A45B' : '#9CA6B5';
      ctx.fillText(t.label, 2, y);
    });

    // 7 rounded vertical bars
    const slotW = plotW / points.length;
    const barW = Math.min(26, Math.max(14, slotW * 0.56));
    const baseLineY = PAD_TOP + plotH;

    points.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * slotW + slotW / 2;
      const topY = Math.min(yForMin(pt.durationMin), baseLineY - 8);
      const x = cx - barW / 2;
      const isSelected = idx === activeIdx;

      const fillColor =
        pt.debtDeltaMin >= 0
          ? '#58B894'
          : pt.debtDeltaMin <= -45
            ? '#E26D6D'
            : '#D9A45B';

      ctx.fillStyle = fillColor;
      ctx.globalAlpha = isSelected ? 1 : 0.58;

      const r = 5;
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
        ctx.strokeStyle = 'rgba(242, 244, 247, 0.65)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Day short tick label
      ctx.globalAlpha = 1;
      ctx.font = isSelected
        ? '600 11px "JetBrains Mono", monospace'
        : '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = isSelected ? '#F2F4F7' : '#9CA6B5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(pt.dayShort, cx, baseLineY + 9);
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
        <div className="flex items-center gap-2 font-mono text-[12.5px] tabular-nums">
          <span className="text-ink font-medium">
            {privacyLocked ? '••g ••p' : formatDuration(activePoint.durationMin)}
          </span>
          <span
            className={
              activePoint.debtDeltaMin >= 0
                ? 'text-sage'
                : activePoint.debtDeltaMin <= -45
                  ? 'text-danger'
                  : 'text-accent'
            }
          >
            {privacyLocked ? '(••)' : `(${formatSignedMin(activePoint.debtDeltaMin)})`}
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Biểu đồ thời lượng ngủ và nợ ngủ 7 ngày gần nhất"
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
