import { useCallback, useEffect, useRef, useState } from 'react';
import { PERSONAL_BASELINES, type HeartTrendPoint } from '../../data/biometrics';

export type HeartFocusMetric = 'rhr' | 'hrv';

interface HrvRhrCanvasProps {
  points: HeartTrendPoint[];
  metric: HeartFocusMetric;
  privacyLocked: boolean;
}

const CANVAS_HEIGHT = 180;
const PAD_LEFT = 10;
const PAD_RIGHT = 48;
const PAD_TOP = 28;
const PAD_BOTTOM = 30;

export function HrvRhrCanvas({ points, metric, privacyLocked }: HrvRhrCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(312);
  const [activeIdx, setActiveIdx] = useState(points.length - 1);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setActiveIdx(points.length - 1);
    setIsDragging(false);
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

  const minVal = isRhr ? 45 : 40;
  const maxVal = isRhr ? 65 : 80;
  const plotW = Math.max(80, width - PAD_LEFT - PAD_RIGHT);
  const plotH = CANVAS_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const xForIndex = (i: number) =>
    points.length <= 1
      ? PAD_LEFT + plotW / 2
      : PAD_LEFT + (i / (points.length - 1)) * plotW;
  const yForVal = (v: number) =>
    PAD_TOP + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

  const activeVal = current ? (isRhr ? current.rhrBpm : current.hrvMs) : minVal;
  const activeX = xForIndex(activeIdx);
  const activeY = yForVal(activeVal);

  // Static trend curve & right-gutter ticks redraw only on resize, range, or metric switch
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || points.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(CANVAS_HEIGHT * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, CANVAS_HEIGHT);

    const valOf = (p: HeartTrendPoint) => (isRhr ? p.rhrBpm : p.hrvMs);
    const calcX = (i: number) =>
      points.length === 1
        ? PAD_LEFT + plotW / 2
        : PAD_LEFT + (i / (points.length - 1)) * plotW;
    const calcY = (v: number) =>
      PAD_TOP + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    // Clean top baseline band caption strictly above plot ceiling (>= 10px clearance)
    ctx.font = '500 11px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#96A1B2';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `Your baseline (${bandLow}–${bandHigh} ${isRhr ? 'bpm' : 'ms'})`,
      PAD_LEFT,
      6
    );

    // Clean round Y-axis guide ticks in crisp right gutter
    const yTicks = isRhr ? [65, 55, 45] : [80, 60, 40];
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    yTicks.forEach((tick, idx) => {
      const y = Math.round(calcY(tick)) + 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, y);
      ctx.lineTo(PAD_LEFT + plotW, y);
      ctx.stroke();

      ctx.fillStyle = '#8591A3';
      const label = idx === 0 ? `${tick} ${isRhr ? 'bpm' : 'ms'}` : `${tick}`;
      ctx.fillText(label, width - 2, y);
    });

    // Personal steady reference band
    const bandTop = calcY(bandHigh);
    const bandBottom = calcY(bandLow);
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

    // Subtle dark-mode area gradient wash beneath line
    const areaGrad = ctx.createLinearGradient(0, PAD_TOP, 0, PAD_TOP + plotH);
    areaGrad.addColorStop(0, areaTop);
    areaGrad.addColorStop(1, 'rgba(17, 20, 26, 0)');
    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = calcX(idx);
      const y = calcY(valOf(p));
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(calcX(points.length - 1), PAD_TOP + plotH);
    ctx.lineTo(calcX(0), PAD_TOP + plotH);
    ctx.closePath();
    ctx.fill();

    // Primary trend curve
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.15;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = calcX(idx);
      const y = calcY(valOf(p));
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Static data nodes
    points.forEach((p, idx) => {
      const x = calcX(idx);
      const y = calcY(valOf(p));
      ctx.fillStyle = lineColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Clean X-axis date ticks (first, middle, last) with crisp spacing
    const labelIndices = [0, Math.floor((points.length - 1) / 2), points.length - 1];
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8C97A8';
    ctx.textBaseline = 'top';
    labelIndices.forEach((idx, pos) => {
      const x = calcX(idx);
      ctx.textAlign =
        pos === 0 ? 'left' : pos === labelIndices.length - 1 ? 'right' : 'center';
      ctx.fillText(points[idx].label, x, PAD_TOP + plotH + 10);
    });
  }, [
    width,
    points,
    isRhr,
    bandLow,
    bandHigh,
    lineColor,
    bandFill,
    bandStroke,
    areaTop,
    minVal,
    maxVal,
    plotW,
    plotH,
  ]);

  const handleScrub = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas || points.length <= 1) return;
      const rect = canvas.getBoundingClientRect();
      const currentPlotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const relX = Math.max(0, Math.min(currentPlotW, clientX - rect.left - PAD_LEFT));
      const idx = Math.round((relX / currentPlotW) * (points.length - 1));
      setActiveIdx(Math.max(0, Math.min(points.length - 1, idx)));
    },
    [points.length]
  );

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

      <div ref={wrapRef} className="relative w-full select-none">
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
            setIsDragging(true);
            handleScrub(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'mouse') {
              handleScrub(e.clientX);
            }
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          className="block w-full cursor-crosshair rounded-lg"
        />

        {/* GPU-composited scrub beam & active node beacon (translate3d/scale only, zero reflow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
        >
          <span
            data-dragging={isDragging ? 'true' : 'false'}
            className="tactile-scrub-beam absolute left-0 top-0 w-px will-change-transform"
            style={{
              height: `${plotH + 3}px`,
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(242,244,247,0.34) 0px, rgba(242,244,247,0.34) 3px, transparent 3px, transparent 6px)',
              transform: `translate3d(${Math.round(activeX)}px, ${PAD_TOP}px, 0)`,
            }}
          />

          <span
            data-dragging={isDragging ? 'true' : 'false'}
            className="tactile-scrub-node absolute left-0 top-0 -ml-[7px] -mt-[7px] flex h-[14px] w-[14px] items-center justify-center rounded-full bg-elevated border border-white/45 will-change-transform"
            style={{
              transform: `translate3d(${Math.round(activeX)}px, ${Math.round(activeY)}px, 0) scale(${
                isDragging ? 1.22 : 1
              })`,
            }}
          >
            <span
              className="h-[7px] w-[7px] rounded-full"
              style={{ backgroundColor: lineColor }}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
