import React, { useEffect, useRef, useState } from 'react';
import { PeriodKey, TimeSeriesPoint } from '../data/wealthData';
import { formatVnd, formatVndCompact } from '../lib/format';
import { SegmentedTabs } from './ui/SegmentedTabs';

type ChartViewMode = 'networth' | 'cashflow';

export interface NetWorthCanvasChartProps {
  series: TimeSeriesPoint[];
  period: PeriodKey;
}

const PERIOD_TITLE: Record<PeriodKey, string> = {
  '30d': '30 ngày gần nhất',
  quarter: 'Quý IV / 2026',
  '12m': '12 tháng trượt',
};

export const NetWorthCanvasChart: React.FC<NetWorthCanvasChartProps> = ({ series, period }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [chartMode, setChartMode] = useState<ChartViewMode>('networth');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 680, height: 272 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({
          width: Math.floor(rect.width),
          height: rect.width < 460 ? 228 : 272,
        });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Reset hover index when period changes
  useEffect(() => {
    setHoverIdx(null);
  }, [period]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || series.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padTop = 18;
    const padRight = 30;
    const padBottom = 30;
    const padLeft = width < 460 ? 54 : 68;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(40, height - padTop - padBottom);

    ctx.clearRect(0, 0, width, height);

    const count = series.length;
    const xAt = (i: number) =>
      count === 1 ? padLeft + plotW / 2 : padLeft + (i / (count - 1)) * plotW;

    const monoFont = '11px "JetBrains Mono", ui-monospace, monospace';

    if (chartMode === 'networth') {
      const values = series.map((p) => p.netWorthVnd);
      const rawMin = Math.min(...values);
      const rawMax = Math.max(...values);
      const spread = Math.max(rawMax - rawMin, rawMax * 0.04, 50_000_000);
      const minVal = rawMin - spread * 0.22;
      const maxVal = rawMax + spread * 0.14;
      const yAt = (v: number) => padTop + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

      // Hairline horizontal gridlines + right-aligned Y labels
      const ticks = 4;
      ctx.font = monoFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let t = 0; t <= ticks; t++) {
        const ratio = t / ticks;
        const val = minVal + (maxVal - minVal) * (1 - ratio);
        const y = Math.round(padTop + plotH * ratio) + 0.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();

        ctx.fillStyle = '#9AA5B4';
        ctx.fillText(formatVndCompact(val), padLeft - 10, y);
      }

      // Subtle cashflow momentum histogram along bottom 26% of plot
      const maxAbsCf = Math.max(...series.map((p) => Math.abs(p.netCashflowVnd)), 1);
      const cfZoneH = plotH * 0.22;
      const barW = Math.max(6, Math.min(18, (plotW / count) * 0.34));
      series.forEach((pt, i) => {
        const cx = xAt(i);
        const h = Math.max(2, (Math.abs(pt.netCashflowVnd) / maxAbsCf) * cfZoneH);
        const isPos = pt.netCashflowVnd >= 0;
        ctx.fillStyle = isPos
          ? hoverIdx === i
            ? 'rgba(93, 211, 158, 0.42)'
            : 'rgba(93, 211, 158, 0.20)'
          : hoverIdx === i
            ? 'rgba(240, 127, 127, 0.45)'
            : 'rgba(240, 127, 127, 0.24)';
        ctx.fillRect(cx - barW / 2, padTop + plotH - h, barW, h);
      });

      // Calibrated vertical brass gradient fill under net worth curve
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      grad.addColorStop(0, 'rgba(212, 163, 89, 0.20)');
      grad.addColorStop(1, 'rgba(212, 163, 89, 0.01)');

      ctx.beginPath();
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthVnd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(xAt(count - 1), padTop + plotH);
      ctx.lineTo(xAt(0), padTop + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Primary crisp brass curve
      ctx.beginPath();
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthVnd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#D4A359';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'miter';
      ctx.stroke();

      // Data vertices
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthVnd);
        const active = hoverIdx === i;
        ctx.beginPath();
        ctx.arc(x, y, active ? 4.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#F2F4F7' : '#D4A359';
        ctx.fill();
        if (active) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#D4A359';
          ctx.stroke();
        }
      });

      // Hover crosshair
      if (hoverIdx !== null && series[hoverIdx]) {
        const hx = Math.round(xAt(hoverIdx)) + 0.5;
        const hy = Math.round(yAt(series[hoverIdx].netWorthVnd)) + 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 163, 89, 0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, padTop);
        ctx.lineTo(hx, padTop + plotH);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(padLeft, hy);
        ctx.lineTo(width - padRight, hy);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Cashflow mode: grouped inflow vs outflow bars + net line
      const maxFlow = Math.max(
        ...series.flatMap((p) => [p.inflowVnd, p.outflowVnd]),
        50_000_000
      );
      const yMax = maxFlow * 1.15;
      const yAt = (v: number) => padTop + plotH - (v / yMax) * plotH;

      const ticks = 4;
      ctx.font = monoFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let t = 0; t <= ticks; t++) {
        const ratio = t / ticks;
        const val = yMax * (1 - ratio);
        const y = Math.round(padTop + plotH * ratio) + 0.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();

        ctx.fillStyle = '#9AA5B4';
        ctx.fillText(formatVndCompact(val), padLeft - 10, y);
      }

      const slotW = plotW / Math.max(count, 1);
      const singleBarW = Math.max(5, Math.min(16, slotW * 0.28));
      const barGap = 3;

      series.forEach((pt, i) => {
        const cx = padLeft + slotW * (i + 0.5);
        const active = hoverIdx === i;

        if (active) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fillRect(cx - slotW * 0.44, padTop, slotW * 0.88, plotH);
        }

        const inY = yAt(pt.inflowVnd);
        const outY = yAt(pt.outflowVnd);
        ctx.fillStyle = active ? '#5DD39E' : 'rgba(93, 211, 158, 0.72)';
        ctx.fillRect(cx - singleBarW - barGap / 2, inY, singleBarW, padTop + plotH - inY);

        ctx.fillStyle = active ? '#F07F7F' : 'rgba(240, 127, 127, 0.68)';
        ctx.fillRect(cx + barGap / 2, outY, singleBarW, padTop + plotH - outY);
      });

      // Net cashflow brass trend line overlaid across grouped bars
      ctx.beginPath();
      series.forEach((pt, i) => {
        const cx = padLeft + slotW * (i + 0.5);
        const y = yAt(Math.max(0, pt.netCashflowVnd));
        if (i === 0) ctx.moveTo(cx, y);
        else ctx.lineTo(cx, y);
      });
      ctx.strokeStyle = '#D4A359';
      ctx.lineWidth = 1.75;
      ctx.stroke();

      series.forEach((pt, i) => {
        const cx = padLeft + slotW * (i + 0.5);
        const y = yAt(Math.max(0, pt.netCashflowVnd));
        ctx.beginPath();
        ctx.arc(cx, y, hoverIdx === i ? 4 : 2.4, 0, Math.PI * 2);
        ctx.fillStyle = hoverIdx === i ? '#F2F4F7' : '#D4A359';
        ctx.fill();
      });
    }

    // X-axis tick labels
    ctx.font = monoFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const labelStep = width < 480 && count > 6 ? 2 : 1;
    const slotW = plotW / Math.max(count, 1);

    series.forEach((pt, i) => {
      if (i % labelStep !== 0 && i !== count - 1) return;
      const cx = chartMode === 'networth' ? xAt(i) : padLeft + slotW * (i + 0.5);
      ctx.fillStyle = hoverIdx === i ? '#F2F4F7' : '#9AA5B4';
      ctx.fillText(pt.label, cx, padTop + plotH + 10);
    });
  }, [series, size, chartMode, hoverIdx]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (series.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const padLeft = size.width < 460 ? 54 : 68;
    const padRight = 30;
    const plotW = Math.max(40, size.width - padLeft - padRight);
    const ratio = Math.min(1, Math.max(0, (relX - padLeft) / plotW));
    const idx =
      chartMode === 'networth'
        ? Math.round(ratio * (series.length - 1))
        : Math.min(series.length - 1, Math.floor(ratio * series.length));
    setHoverIdx(idx);
  };

  const activePoint =
    hoverIdx !== null && series[hoverIdx] ? series[hoverIdx] : series[series.length - 1];

  return (
    <section
      aria-label="Biểu đồ tài sản ròng và dòng tiền"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-4 sm:p-5 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
        <div className="min-w-0">
          <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
            Biến động Tài sản & Dòng tiền
          </h2>
          <p className="text-xs leading-[1.4] text-ink-muted mt-0.5">
            {PERIOD_TITLE[period]} · Đơn vị VND
          </p>
        </div>

        <SegmentedTabs<ChartViewMode>
          ariaLabel="Chế độ biểu đồ"
          size="compact"
          value={chartMode}
          onChange={setChartMode}
          items={[
            { value: 'networth', label: 'Tài sản ròng' },
            { value: 'cashflow', label: 'Thu & Chi' },
          ]}
        />
      </div>

      {/* Live crosshair telemetry readout strip */}
      {activePoint && (
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3 text-xs">
          <div className="inline-flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
              {hoverIdx !== null ? 'Điểm chọn' : 'Mới nhất'}
            </span>
            <span className="font-mono tabular-nums font-medium text-ink-primary">
              {activePoint.fullDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <span className="h-2 w-2 rounded-[2px] bg-brass" aria-hidden="true" />
              <span>Ròng:</span>
              <strong className="font-semibold text-ink-primary">
                {formatVnd(activePoint.netWorthVnd)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <span className="h-2 w-2 rounded-[2px] bg-status-ok" aria-hidden="true" />
              <span>Thu:</span>
              <span className="text-status-ok">{formatVndCompact(activePoint.inflowVnd)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <span className="h-2 w-2 rounded-[2px] bg-status-bad" aria-hidden="true" />
              <span>Chi:</span>
              <span className="text-status-bad">{formatVndCompact(activePoint.outflowVnd)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
              <span>Chênh lệch:</span>
              <span
                className={
                  activePoint.netCashflowVnd >= 0 ? 'text-status-ok font-medium' : 'text-status-bad font-medium'
                }
              >
                {formatVnd(activePoint.netCashflowVnd, true)}
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Responsive HiDPI canvas stage */}
      <div ref={containerRef} className="relative w-full">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          style={{ width: size.width, height: size.height }}
          className="block w-full touch-pan-y select-none cursor-crosshair"
          aria-label="Đồ thị tài sản ròng và dòng tiền tương tác"
        />
      </div>
    </section>
  );
};
