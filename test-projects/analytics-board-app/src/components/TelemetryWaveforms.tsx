import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ChannelKey, TelemetryPoint, TimeframeId } from '../data/types';
import {
  CHANNEL_META,
  computeChannelStats,
  formatNumber,
  formatTimeTick,
} from '../data/telemetryData';
import { Button, OdometerNumber } from './ui';

export interface TelemetryWaveformsProps {
  series: TelemetryPoint[];
  timeframe: TimeframeId;
  zoomRange: [number, number]; // normalized [0..1, 0..1]
  onZoomChange: (range: [number, number]) => void;
  cpuThreshold: number;
  p95Threshold: number;
  regionLabel: string;
}

const CHANNELS: ChannelKey[] = ['rps', 'p95', 'cpu', 'io'];
const PAD_LEFT = 46;
const PAD_RIGHT = 10;
const PAD_TOP = 8;
const PAD_BOTTOM = 18;
const PLOT_H = 96;

interface ChannelCanvasProps {
  channel: ChannelKey;
  points: TelemetryPoint[];
  hoverIdx: number | null;
  onHoverIdx: (idx: number | null) => void;
  threshold?: number;
  timeframe: TimeframeId;
  unveilKey: string;
}

function ChannelCanvas({
  channel,
  points,
  hoverIdx,
  onHoverIdx,
  threshold,
  timeframe,
  unveilKey,
}: ChannelCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);

  const meta = CHANNEL_META[channel];
  const stats = useMemo(() => computeChannelStats(points, channel), [points, channel]);

  // Precompute Y bounds once per series/threshold update so crosshair dot & tooltip glide without canvas redraw
  const bounds = useMemo(() => {
    if (points.length < 2) return { minVal: 0, maxVal: 1, ySpan: 1 };
    const vals = points.map((p) => p[channel]);
    let minVal = Math.min(...vals);
    let maxVal = Math.max(...vals);
    if (threshold !== undefined) {
      maxVal = Math.max(maxVal, threshold * 1.12);
    }
    const span = Math.max(1, maxVal - minVal);
    minVal = Math.max(0, minVal - span * 0.14);
    maxVal = maxVal + span * 0.14;
    return { minVal, maxVal, ySpan: Math.max(1, maxVal - minVal) };
  }, [points, channel, threshold]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Draw base trace + area + threshold (does NOT re-run on hoverIdx changes!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || points.length < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = PLOT_H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, PLOT_H);

    const plotW = width - PAD_LEFT - PAD_RIGHT;
    const plotH = PLOT_H - PAD_TOP - PAD_BOTTOM;
    const vals = points.map((p) => p[channel]);

    const xOf = (i: number) => PAD_LEFT + (i / Math.max(1, points.length - 1)) * plotW;
    const yOf = (v: number) => PAD_TOP + plotH - ((v - bounds.minVal) / bounds.ySpan) * plotH;

    // Horizontal hairlines + Y labels
    ctx.strokeStyle = '#1B232B';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#8696A8';
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const ticks = [bounds.minVal, bounds.minVal + bounds.ySpan * 0.5, bounds.maxVal];
    for (let t = 0; t < ticks.length; t++) {
      const y = Math.round(yOf(ticks[t])) + 0.5;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, y);
      ctx.lineTo(width - PAD_RIGHT, y);
      ctx.stroke();
      const label =
        channel === 'rps' && ticks[t] >= 1000
          ? `${(ticks[t] / 1000).toFixed(1)}k`
          : formatNumber(ticks[t], 0);
      ctx.fillText(label, PAD_LEFT - 6, y);
    }

    // X-axis sparse timestamps
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xTickIndices = [
      0,
      Math.floor((points.length - 1) * 0.33),
      Math.floor((points.length - 1) * 0.66),
      points.length - 1,
    ];
    for (const idx of xTickIndices) {
      const x = xOf(idx);
      const clampedX = Math.max(PAD_LEFT + 18, Math.min(width - PAD_RIGHT - 18, x));
      ctx.fillText(formatTimeTick(points[idx].ts, timeframe), clampedX, PLOT_H - 13);
    }

    // Threshold breach shading + dashed rule
    if (threshold !== undefined) {
      const ty = yOf(threshold);
      if (ty > PAD_TOP && ty < PAD_TOP + plotH) {
        ctx.fillStyle = 'rgba(248, 113, 113, 0.08)';
        ctx.fillRect(PAD_LEFT, PAD_TOP, plotW, ty - PAD_TOP);

        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.72)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(PAD_LEFT, Math.round(ty) + 0.5);
        ctx.lineTo(width - PAD_RIGHT, Math.round(ty) + 0.5);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Subtle area fill
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const x = xOf(i);
      const y = yOf(vals[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(xOf(points.length - 1), PAD_TOP + plotH);
    ctx.lineTo(xOf(0), PAD_TOP + plotH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, PAD_TOP, 0, PAD_TOP + plotH);
    grad.addColorStop(0, `${meta.color}28`);
    grad.addColorStop(1, `${meta.color}03`);
    ctx.fillStyle = grad;
    ctx.fill();

    // Waveform crisp trace
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const x = xOf(i);
      const y = yOf(vals[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.65;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Highlight breach points over threshold
    if (threshold !== undefined) {
      ctx.fillStyle = '#F87171';
      for (let i = 0; i < points.length; i++) {
        if (vals[i] >= threshold) {
          ctx.beginPath();
          ctx.arc(xOf(i), yOf(vals[i]), 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [points, width, bounds, channel, meta.color, threshold, timeframe]);

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const activeVal = activePoint ? activePoint[channel] : stats.latest;
  const isBreaching = threshold !== undefined && activeVal >= threshold;

  // #27 Magnetic glide coords (GPU translate3d crosshair hairline + snapped dot)
  const snapCoords = useMemo(() => {
    if (hoverIdx === null || width <= 0 || points.length < 2) return null;
    const clampedIdx = Math.max(0, Math.min(points.length - 1, hoverIdx));
    const plotW = width - PAD_LEFT - PAD_RIGHT;
    const plotH = PLOT_H - PAD_TOP - PAD_BOTTOM;
    const x = PAD_LEFT + (clampedIdx / Math.max(1, points.length - 1)) * plotW;
    const v = points[clampedIdx][channel];
    const y = PAD_TOP + plotH - ((v - bounds.minVal) / bounds.ySpan) * plotH;
    return { x, y, breaching: threshold !== undefined && v >= threshold };
  }, [hoverIdx, width, points, channel, bounds, threshold]);

  const handlePointer = (clientX: number) => {
    const el = wrapRef.current;
    if (!el || points.length < 2) return;
    const rect = el.getBoundingClientRect();
    const rel = (clientX - rect.left - PAD_LEFT) / Math.max(1, rect.width - PAD_LEFT - PAD_RIGHT);
    const idx = Math.max(0, Math.min(points.length - 1, Math.round(rel * (points.length - 1))));
    onHoverIdx(idx);
  };

  return (
    <div
      className={[
        // #5 Mobile asymmetric peek scroll-snap card; stacked full-width divider row on desktop
        'snap-start shrink-0 w-[86%] max-w-[340px] rounded-lg border border-line bg-inset/40 px-3.5 py-2.5',
        'md:w-auto md:max-w-none md:rounded-none md:border-0 md:bg-transparent md:px-4 md:py-2.5',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-[2px] rounded-full shrink-0"
            style={{ backgroundColor: meta.color }}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-ink leading-[1.35]">
            {meta.label}
          </span>
          <span
            className={`font-mono tabular-nums text-[13px] font-semibold leading-[1.35] inline-flex items-baseline ${
              isBreaching ? 'text-bad' : 'text-ink'
            }`}
          >
            {activePoint ? (
              <span>{formatNumber(activeVal, meta.decimals)}</span>
            ) : (
              <OdometerNumber value={activeVal} decimals={meta.decimals} />
            )}
            <span className="text-[11px] font-sans font-normal text-ink-muted ml-1">{meta.unit}</span>
          </span>
          {threshold !== undefined && (
            <span className="font-mono text-[11px] text-ink-subtle tabular-nums hidden sm:inline">
              ngưỡng {formatNumber(threshold)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 md:gap-3 font-mono text-[11px] tabular-nums text-ink-muted">
          <span>
            Min <span className="text-ink"><OdometerNumber value={stats.min} decimals={meta.decimals} /></span>
          </span>
          <span>
            TB <span className="text-ink"><OdometerNumber value={stats.avg} decimals={meta.decimals} /></span>
          </span>
          <span className="hidden sm:inline">
            P95 <span className="text-ink"><OdometerNumber value={stats.p95} decimals={meta.decimals} /></span>
          </span>
          <span>
            Đỉnh{' '}
            <span className={threshold !== undefined && stats.peak >= threshold ? 'text-bad' : 'text-ink'}>
              <OdometerNumber value={stats.peak} decimals={meta.decimals} />
            </span>
          </span>
        </div>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full h-[96px] cursor-crosshair select-none overflow-hidden"
        onMouseMove={(e) => handlePointer(e.clientX)}
        onMouseLeave={() => onHoverIdx(null)}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          if (touch) handlePointer(touch.clientX);
        }}
        onTouchEnd={() => onHoverIdx(null)}
      >
        {/* #28 Left-to-Right Clip-Path Area Wave Unveil */}
        <div key={unveilKey} className="wave-unveil w-full h-full">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        {/* #27 GPU-gliding synchronized crosshair rule & dot (zero canvas repaint on hover) */}
        {snapCoords && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[8px] bottom-[18px] left-0 w-px bg-ink/35 transition-transform duration-150 ease-micro"
              style={{ transform: `translate3d(${snapCoords.x.toFixed(1)}px, 0, 0)` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-2 h-2 -ml-1 -mt-1 rounded-full border border-canvas transition-transform duration-150 ease-micro"
              style={{
                backgroundColor: snapCoords.breaching ? '#F87171' : meta.color,
                transform: `translate3d(${snapCoords.x.toFixed(1)}px, ${snapCoords.y.toFixed(1)}px, 0)`,
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function TelemetryWaveforms({
  series,
  timeframe,
  zoomRange,
  onZoomChange,
  cpuThreshold,
  p95Threshold,
  regionLabel,
}: TelemetryWaveformsProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  const brushRef = useRef<HTMLDivElement>(null);
  const brushCanvasRef = useRef<HTMLCanvasElement>(null);
  const [brushW, setBrushW] = useState(0);
  const dragMode = useRef<{ type: 'move' | 'left' | 'right'; startX: number; initRange: [number, number] } | null>(null);

  const unveilKey = `${timeframe}-${regionLabel}`;

  const visibleSlice = useMemo(() => {
    if (series.length < 2) return series;
    const start = Math.floor(zoomRange[0] * (series.length - 1));
    const end = Math.max(start + 4, Math.ceil(zoomRange[1] * (series.length - 1)));
    return series.slice(start, Math.min(series.length, end + 1));
  }, [series, zoomRange]);

  const isZoomed = zoomRange[0] > 0.01 || zoomRange[1] < 0.99;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setStageWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = brushRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setBrushW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = brushCanvasRef.current;
    if (!canvas || brushW <= 0 || series.length < 2) return;
    const h = 48;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = brushW * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, brushW, h);

    const rpsVals = series.map((p) => p.rps);
    const minR = Math.min(...rpsVals);
    const spanR = Math.max(1, Math.max(...rpsVals) - minR);

    ctx.beginPath();
    for (let i = 0; i < series.length; i++) {
      const x = (i / (series.length - 1)) * brushW;
      const y = h - 6 - ((series[i].rps - minR) / spanR) * (h - 14);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#0EA5A4';
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const p95Vals = series.map((p) => p.p95);
    const minP = Math.min(...p95Vals);
    const spanP = Math.max(1, Math.max(...p95Vals) - minP);
    ctx.beginPath();
    for (let i = 0; i < series.length; i++) {
      const x = (i / (series.length - 1)) * brushW;
      const y = h - 6 - ((series[i].p95 - minP) / spanP) * (h - 14);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#E5A93C';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }, [series, brushW]);

  const startDrag = (type: 'move' | 'left' | 'right', clientX: number) => {
    dragMode.current = { type, startX: clientX, initRange: [...zoomRange] };
    const onMove = (ev: MouseEvent) => {
      if (!dragMode.current || !brushRef.current) return;
      const rect = brushRef.current.getBoundingClientRect();
      const dx = (ev.clientX - dragMode.current.startX) / Math.max(1, rect.width);
      const [s0, e0] = dragMode.current.initRange;
      const minW = 0.14;
      if (dragMode.current.type === 'move') {
        const w = e0 - s0;
        const ns = Math.max(0, Math.min(1 - w, s0 + dx));
        onZoomChange([ns, ns + w]);
      } else if (dragMode.current.type === 'left') {
        onZoomChange([Math.max(0, Math.min(e0 - minW, s0 + dx)), e0]);
      } else {
        onZoomChange([s0, Math.min(1, Math.max(s0 + minW, e0 + dx))]);
      }
    };
    const onUp = () => {
      dragMode.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const hoverPoint =
    hoverIdx !== null && visibleSlice[hoverIdx] ? visibleSlice[hoverIdx] : null;
  const hoverTs = hoverPoint ? formatTimeTick(hoverPoint.ts, timeframe) : null;

  // #27 Magnetic gliding tooltip horizontal clamp inside desktop waveform stage
  const tooltipX = useMemo(() => {
    if (hoverIdx === null || stageWidth <= 0 || visibleSlice.length < 2) return 0;
    const tipW = 196;
    const rawX =
      16 + PAD_LEFT + (hoverIdx / Math.max(1, visibleSlice.length - 1)) * (stageWidth - 32 - PAD_LEFT - PAD_RIGHT);
    const placeRight = rawX + tipW + 18 <= stageWidth - 8;
    const desired = placeRight ? rawX + 12 : rawX - tipW - 12;
    return Math.max(8, Math.min(stageWidth - tipW - 8, desired));
  }, [hoverIdx, stageWidth, visibleSlice.length]);

  return (
    <section
      aria-label="Biểu đồ sóng telemetry 4 kênh"
      className="rounded-lg border border-line bg-surface overflow-hidden flex flex-col h-full"
    >
      <div className="px-4 py-3 border-b border-line flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-[13px] font-semibold text-ink leading-[1.35]">
            Sóng thông số thời gian thực
          </h2>
          <span className="font-mono text-xs text-ink-subtle truncate">
            {regionLabel}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-ink-muted">
          {hoverTs ? (
            <span className="text-accent-bright">Mốc {hoverTs}</span>
          ) : (
            <span className="hidden md:inline">Di chuột để soi đồng bộ</span>
          )}
          <span className="md:hidden">Vuốt ngang xem 4 kênh</span>
        </div>
      </div>

      {/* 4 Synchronized Waveform Channels: #5 Peek Card Scroll-Snap Rail on mobile, stacked hairline grid on desktop */}
      <div ref={stageRef} className="relative flex-1">
        <div
          className={[
            'peek-rail flex overflow-x-auto snap-x snap-mandatory gap-3 px-4 py-3',
            'md:block md:overflow-visible md:p-0 md:divide-y md:divide-line',
          ].join(' ')}
          style={{ scrollPaddingInline: '16px' }}
        >
          {CHANNELS.map((ch) => (
            <ChannelCanvas
              key={ch}
              channel={ch}
              points={visibleSlice}
              hoverIdx={hoverIdx}
              onHoverIdx={setHoverIdx}
              threshold={ch === 'cpu' ? cpuThreshold : ch === 'p95' ? p95Threshold : undefined}
              timeframe={timeframe}
              unveilKey={unveilKey}
            />
          ))}
        </div>

        {/* #27 Floating Synchronized Magnetic Crosshair Tooltip (sits below header strip, zero text overlap) */}
        {hoverPoint && hoverTs && (
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-[34px] left-0 z-20 w-[196px] rounded-md bg-elevated border border-line-strong shadow-popover px-3 py-2 text-[11px] font-mono tabular-nums transition-transform duration-150 ease-micro"
            style={{ transform: `translate3d(${tooltipX.toFixed(1)}px, 0, 0)` }}
          >
            <div className="text-accent-bright font-semibold border-b border-line pb-1 mb-1">
              Mốc {hoverTs}
            </div>
            <div className="space-y-0.5 text-ink-muted">
              <div className="flex items-center justify-between">
                <span>RPS</span>
                <span className="text-ink">{formatNumber(hoverPoint.rps)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>P95</span>
                <span className={hoverPoint.p95 >= p95Threshold ? 'text-bad' : 'text-ink'}>
                  {formatNumber(hoverPoint.p95)} ms
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>CPU</span>
                <span className={hoverPoint.cpu >= cpuThreshold ? 'text-bad' : 'text-ink'}>
                  {formatNumber(hoverPoint.cpu, 1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>I/O</span>
                <span className="text-ink">{formatNumber(hoverPoint.io)} Mbps</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mini-Map Viewport Scrubber / Brush Window */}
      <div className="px-4 py-3 border-t border-line bg-inset">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-medium text-ink-subtle leading-[1.35]">
            Cửa sổ thu phóng thời gian
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] tabular-nums text-ink-muted">
              {visibleSlice.length > 0
                ? `${formatTimeTick(visibleSlice[0].ts, timeframe)} → ${formatTimeTick(
                    visibleSlice[visibleSlice.length - 1].ts,
                    timeframe
                  )}`
                : '--'}
            </span>
            {isZoomed && (
              <Button
                variant="ghost"
                size="compact"
                icon={<RotateCcw className="w-3 h-3" />}
                onClick={() => onZoomChange([0, 1])}
              >
                Đặt lại
              </Button>
            )}
          </div>
        </div>

        <div
          ref={brushRef}
          className="relative h-[48px] w-full rounded border border-line bg-canvas overflow-hidden select-none"
          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
            if (dragMode.current || !brushRef.current) return;
            const rect = brushRef.current.getBoundingClientRect();
            const center = (e.clientX - rect.left) / Math.max(1, rect.width);
            const half = (zoomRange[1] - zoomRange[0]) / 2;
            if (half >= 0.48) return;
            const ns = Math.max(0, Math.min(1 - half * 2, center - half));
            onZoomChange([ns, ns + half * 2]);
          }}
        >
          <canvas ref={brushCanvasRef} className="w-full h-full block" />

          {/* Dimmed excluded areas */}
          <div
            className="absolute inset-y-0 left-0 bg-canvas/70 pointer-events-none"
            style={{ width: `${zoomRange[0] * 100}%` }}
          />
          <div
            className="absolute inset-y-0 right-0 bg-canvas/70 pointer-events-none"
            style={{ width: `${(1 - zoomRange[1]) * 100}%` }}
          />

          {/* Selected brush window */}
          <div
            role="slider"
            aria-label="Kéo cửa sổ thời gian"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(zoomRange[0] * 100)}
            tabIndex={0}
            onMouseDown={(e) => {
              e.stopPropagation();
              startDrag('move', e.clientX);
            }}
            style={{
              left: `${zoomRange[0] * 100}%`,
              width: `${(zoomRange[1] - zoomRange[0]) * 100}%`,
            }}
            className="absolute inset-y-0 border border-accent bg-accent/10 cursor-grab active:cursor-grabbing"
          >
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                startDrag('left', e.clientX);
              }}
              title="Kéo cạnh trái"
              className="absolute inset-y-0 -left-1 w-2.5 cursor-ew-resize flex items-center justify-center"
            >
              <span className="w-1 h-5 rounded-full bg-accent-bright" />
            </div>
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                startDrag('right', e.clientX);
              }}
              title="Kéo cạnh phải"
              className="absolute inset-y-0 -right-1 w-2.5 cursor-ew-resize flex items-center justify-center"
            >
              <span className="w-1 h-5 rounded-full bg-accent-bright" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
