import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeartTrendPoint } from '../../data/biometrics';

interface HrvRhrCanvasProps {
  points: HeartTrendPoint[];
  privacyLocked: boolean;
}

const CANVAS_HEIGHT = 188;
const PAD_LEFT = 36;
const PAD_RIGHT = 34; // >= 28px guaranteed right tick clearance
const PAD_TOP = 16;
const PAD_BOTTOM = 26;

export function HrvRhrCanvas({ points, privacyLocked }: HrvRhrCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(320);
  const [activeIdx, setActiveIdx] = useState(points.length - 1);

  useEffect(() => {
    setActiveIdx(points.length - 1);
  }, [points]);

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

    const minVal = 44;
    const maxVal = 82;
    const xForIndex = (i: number) =>
      points.length === 1
        ? PAD_LEFT + plotW / 2
        : PAD_LEFT + (i / (points.length - 1)) * plotW;
    const yForVal = (v: number) =>
      PAD_TOP + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    // Horizontal calibrated grid rules
    const yTicks = [48, 60, 72, 80];
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    yTicks.forEach((val) => {
      const y = Math.round(yForVal(val)) + 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, y);
      ctx.lineTo(PAD_LEFT + plotW, y);
      ctx.stroke();

      ctx.fillStyle = '#9CA6B5';
      ctx.fillText(String(val), 4, y);
    });

    // Subtle HRV baseline band (62 ± 4 ms)
    const bandTop = yForVal(66);
    const bandBottom = yForVal(58);
    ctx.fillStyle = 'rgba(88, 184, 148, 0.08)';
    ctx.fillRect(PAD_LEFT, bandTop, plotW, bandBottom - bandTop);

    // Draw HRV series (#58B894 clinical sage)
    ctx.strokeStyle = '#58B894';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      const y = yForVal(p.hrvMs);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw RHR series (#D9A45B warm amber)
    ctx.strokeStyle = '#D9A45B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      const y = yForVal(p.rhrBpm);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Subtle dots on all points
    points.forEach((p, idx) => {
      const x = xForIndex(idx);
      ctx.fillStyle = '#58B894';
      ctx.beginPath();
      ctx.arc(x, yForVal(p.hrvMs), idx === activeIdx ? 4 : 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#D9A45B';
      ctx.beginPath();
      ctx.arc(x, yForVal(p.rhrBpm), idx === activeIdx ? 4 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active scrub guide line & focus ring
    const ax = Math.round(xForIndex(activeIdx)) + 0.5;
    ctx.strokeStyle = 'rgba(242, 244, 247, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, PAD_TOP - 2);
    ctx.lineTo(ax, PAD_TOP + plotH + 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // X-axis date ticks (first, middle, last; never clip rightmost date)
    const labelIndices =
      points.length <= 7
        ? [0, 2, 4, points.length - 1]
        : [0, Math.floor(points.length / 3), Math.floor((points.length * 2) / 3), points.length - 1];

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#9CA6B5';
    ctx.textBaseline = 'top';
    labelIndices.forEach((idx, pos) => {
      const x = xForIndex(idx);
      ctx.textAlign = pos === 0 ? 'left' : 'center';
      ctx.fillText(points[idx].label, x, CANVAS_HEIGHT - PAD_BOTTOM + 9);
    });
  }, [width, points, activeIdx]);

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

  const delta = current.hrvMs - current.baselineHrv;
  const deltaText = `${delta >= 0 ? '+' : ''}${delta} ms`;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-medium text-ink-2">{current.fullDate}</span>
        <div className="flex items-center gap-3 font-mono text-[12px] tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-sage">
            <span className="h-2 w-2 rounded-full bg-sage" aria-hidden="true" />
            {privacyLocked ? 'HRV ••' : `HRV ${current.hrvMs} ms (${deltaText})`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-accent">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            {privacyLocked ? 'RHR ••' : `${current.rhrBpm} bpm`}
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Biểu đồ xu hướng HRV và nhịp tim nghỉ"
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
