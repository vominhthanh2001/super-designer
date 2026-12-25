import { useCallback, useEffect, useRef, useState } from 'react';
import { PERSONAL_BASELINES, type HeartTrendPoint } from '../../data/biometrics';

export type HeartFocusMetric = 'rhr' | 'hrv';

interface HrvRhrCanvasProps {
  points: HeartTrendPoint[];
  metric: HeartFocusMetric;
  privacyLocked: boolean;
}

const CANVAS_HEIGHT = 172;
const PAD_LEFT = 10;
const PAD_RIGHT = 10;
const PAD_TOP = 24;
const PAD_BOTTOM = 26;

export function HrvRhrCanvas({ points, metric, privacyLocked }: HrvRhrCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(312);
  const [activeIdx, setActiveIdx] = useState(points.length - 1);

  useEffect(() => {
    setActiveIdx(points.length - 1);
  }, [points, metric]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => setWidth(Math.max(240, Math.floor(wrap.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const current = points[activeIdx] ?? points[points.length - 1];

  const isRhr = metric === 'rhr';
  const bandLow = isRhr ? PERSONAL_BASELINES.rhrLow : PERSONAL_BASELINES.hrvLow;
  const bandHigh = isRhr ? PERSONAL_BASELINES.rhrHigh : PERSONAL_BASELINES.hrvHigh;
  const lineColor = isRhr ? '#D9A45B' : '#5CC49E';
  const bandFill = isRhr ? 'rgba(217, 164, 91, 0.10)' : 'rgba(92, 196, 158, 0.10)';
  const bandStroke = isRhr ? 'rgba(217, 164, 91, 0.28)' : 'rgba(92, 196, 158, 0.28)';
  const areaTop = isRhr ? 'rgba(217, 164, 91, 0.14)' : 'rgba(92, 196, 158, 0.14)';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || points.length === 0) return;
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

    const minVal = isRhr ? 48 : 44;
    const maxVal = isRhr ? 64 : 80;
    const valOf = (p: HeartTrendPoint) => (isRhr ? p.rhrBpm : p.hrvMs);

    const xForIndex = (i: number) =>
      points.length === 1
        ? PAD_LEFT + plotW / 2
        : PAD_LEFT + (i / (points.length - 1)) * plotW;
    const yForVal = (v: number) =>
      PAD_TOP + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    // Personal steady reference band
    const bandTop = yForVal(bandHigh);
    const bandBottom = yForVal(bandLow);
    ctx.fillStyle = bandFill;
    ctx.fillRect(PAD_LEFT, bandTop, plotW, bandBottom - bandTop);

    ctx.strokeStyle = bandStroke;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_LEFT, Math.round(bandTop) + 0.5);
    ctx.lineTo(PAD_LEFT + plotW, Math.round(bandTop) + 0.5);
    ctx.moveTo(PAD_LEFT, Math.round(bandBottom) + 0.5);
    ctx.lineTo(PAD_LEFT + plotW, Math.round(bandBottom) + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Quiet single label anchored to personal band
    ctx.font = '500 11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#96A1B2';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `Your baseline (${bandLow}–${bandHigh} ${isRhr ? 'bpm' : 'ms'})`,
      PAD_LEFT + 2,
      Math.max(15, bandTop - 5)
    );

    // Subtle dark-mode area gradient wash beneath line
    const areaGrad = ctx.createLinearGradient(0, PAD_TOP, 0, PAD_TOP + plotH);
    areaGrad.addColorStop(0, areaTop);
    areaGrad.addColorStop(1, 'rgba(17, 20, 26, 0)');
    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      const y = yForVal(valOf(p));
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xForIndex(points.length - 1), PAD_TOP + plotH);
    ctx.lineTo(xForIndex(0), PAD_TOP + plotH);
    ctx.closePath();
    ctx.fill();

    // Primary trend curve
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.15;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      const y = yForVal(valOf(p));
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Active scrub guide hairline
    const ax = Math.round(xForIndex(activeIdx)) + 0.5;
    ctx.strokeStyle = 'rgba(242, 244, 247, 0.28)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2.5, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, PAD_TOP);
    ctx.lineTo(ax, PAD_TOP + plotH + 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Data nodes
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      const y = yForVal(valOf(p));
      const isSelected = idx === activeIdx;
      if (isSelected) {
        ctx.fillStyle = '#181C24';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 4 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Clean X-axis date ticks (first, middle, last)
    const labelIndices = [0, Math.floor((points.length - 1) / 2), points.length - 1];
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8C97A8';
    ctx.textBaseline = 'top';
    labelIndices.forEach((idx, pos) => {
      const x = xForIndex(idx);
      ctx.textAlign =
        pos === 0 ? 'left' : pos === labelIndices.length - 1 ? 'right' : 'center';
      ctx.fillText(points[idx].label, x, CANVAS_HEIGHT - PAD_BOTTOM + 8);
    });
  }, [width, points, activeIdx, isRhr, bandLow, bandHigh, lineColor, bandFill, bandStroke, areaTop]);

  const handleScrub = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas || points.length <= 1) return;
      const rect = canvas.getBoundingClientRect();
      const plotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const relX = Math.max(0, Math.min(plotW, clientX - rect.left - PAD_LEFT));
      const idx = Math.round((relX / plotW) * (points.length - 1));
      setActiveIdx(Math.max(0, Math.min(points.length - 1, idx)));
    },
    [points.length]
  );

  const activeVal = isRhr ? current.rhrBpm : current.hrvMs;
  const inPersonalBand = activeVal >= bandLow && activeVal <= bandHigh;
  const humanVerdict = isRhr
    ? activeVal < bandLow
      ? 'Very calm'
      : activeVal <= bandHigh
        ? 'In your band'
        : 'Slightly elevated'
    : activeVal > bandHigh
      ? 'Well recovered'
      : activeVal >= bandLow
        ? 'In your band'
        : 'Mild strain';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ink-2">{current.fullDate}</span>
        <div className="flex items-baseline gap-2 text-[12.5px] tabular-nums">
          <span className={`font-mono font-semibold ${isRhr ? 'text-accent' : 'text-sage'}`}>
            {privacyLocked
              ? isRhr
                ? '•• bpm'
                : '•• ms'
              : isRhr
                ? `${activeVal} bpm`
                : `${activeVal} ms`}
          </span>
          <span className={inPersonalBand ? 'text-ink-3' : 'text-accent'}>
            {privacyLocked ? '' : `· ${humanVerdict}`}
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            isRhr
              ? 'Resting heart rate trend against your personal baseline'
              : 'Heart rate variability trend against your personal baseline'
          }
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            handleScrub(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'mouse') {
              handleScrub(e.clientX);
            }
          }}
          className="block w-full cursor-crosshair rounded-lg"
        />
      </div>
    </div>
  );
}
