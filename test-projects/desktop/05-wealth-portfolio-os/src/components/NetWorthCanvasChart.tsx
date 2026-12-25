import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PERIOD_BENCHMARKS, PeriodKey, TimeSeriesPoint } from '../data/wealthData';
import { formatPct, formatVnd, formatVndAxis, formatVndCompact } from '../lib/format';
import { SegmentedTabs } from './ui/SegmentedTabs';

type ChartViewMode = 'networth' | 'cashflow';

export interface NetWorthCanvasChartProps {
  series: TimeSeriesPoint[];
  period: PeriodKey;
}

export const NetWorthCanvasChart: React.FC<NetWorthCanvasChartProps> = ({ series, period }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [chartMode, setChartMode] = useState<ChartViewMode>('networth');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 680, height: 264 });

  const benchmark = PERIOD_BENCHMARKS[period];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({
          width: Math.floor(rect.width),
          height: rect.width < 460 ? 220 : 264,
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

  useEffect(() => {
    setHoverIdx(null);
  }, [period, chartMode]);

  // Story-first declarative takeaway headline derived dynamically from live series
  const story = useMemo(() => {
    if (series.length < 2) {
      return {
        headline: 'Chưa đủ mốc dữ liệu để so sánh xu hướng',
        subline: benchmark.periodLabel,
        refLabel: benchmark.netWorthTargetLabel,
      };
    }
    const first = series[0];
    const last = series[series.length - 1];

    if (chartMode === 'networth') {
      const deltaVnd = last.netWorthVnd - first.netWorthVnd;
      const deltaPct = first.netWorthVnd > 0 ? (deltaVnd / first.netWorthVnd) * 100 : 0;
      const gapToTarget = last.netWorthVnd - benchmark.netWorthTargetVnd;
      const verb = deltaVnd >= 0 ? 'tăng' : 'giảm';
      const targetNote =
        gapToTarget >= 0
          ? `Vượt mốc kế hoạch ${formatVndCompact(gapToTarget, true)}`
          : `Còn cách mốc kế hoạch ${formatVndCompact(Math.abs(gapToTarget))}`;

      return {
        headline: `Tài sản ròng ${verb} ${formatVndCompact(deltaVnd, true)} (${formatPct(deltaPct, true)}) trong ${benchmark.periodLabel.toLowerCase()}`,
        subline: targetNote,
        refLabel: benchmark.netWorthTargetLabel,
      };
    }

    const totalIn = series.reduce((s, p) => s + p.inflowVnd, 0);
    const totalOut = series.reduce((s, p) => s + p.outflowVnd, 0);
    const netSurplus = totalIn - totalOut;
    const withinBudgetCount = series.filter((p) => p.outflowVnd <= benchmark.outflowBudgetVnd).length;
    const headline =
      netSurplus >= 0
        ? `Thu vượt chi ${formatVndCompact(netSurplus, true)} — ${withinBudgetCount}/${series.length} kỳ chi trong hạn mức`
        : `Chi vượt thu ${formatVndCompact(Math.abs(netSurplus))} — ${withinBudgetCount}/${series.length} kỳ trong hạn mức`;

    return {
      headline,
      subline: `Tổng thu ${formatVndCompact(totalIn)} · Tổng chi ${formatVndCompact(totalOut)}`,
      refLabel: benchmark.outflowBudgetLabel,
    };
  }, [series, chartMode, benchmark]);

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
    const padRight = 32;
    const padBottom = 30;
    const padLeft = width < 460 ? 54 : 66;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(40, height - padTop - padBottom);

    ctx.clearRect(0, 0, width, height);

    const count = series.length;
    const xAt = (i: number) =>
      count === 1 ? padLeft + plotW / 2 : padLeft + (i / (count - 1)) * plotW;

    const monoFont = '11px "JetBrains Mono", ui-monospace, monospace';

    if (chartMode === 'networth') {
      const targetVnd = benchmark.netWorthTargetVnd;
      const values = [...series.map((p) => p.netWorthVnd), targetVnd];
      const rawMin = Math.min(...values);
      const rawMax = Math.max(...values);
      const spread = Math.max(rawMax - rawMin, rawMax * 0.04, 50_000_000);
      const minVal = rawMin - spread * 0.18;
      const maxVal = rawMax + spread * 0.16;
      const yAt = (v: number) => padTop + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

      // Quiet baseline + minimal Y boundary ticks (zero dense gridline cage)
      ctx.font = monoFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const baselineY = Math.round(padTop + plotH) + 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, baselineY);
      ctx.lineTo(width - padRight, baselineY);
      ctx.stroke();

      ctx.fillStyle = '#9AA5B4';
      ctx.fillText(formatVndAxis(maxVal), padLeft - 10, padTop + 4);
      ctx.fillText(formatVndAxis(minVal), padLeft - 10, padTop + plotH - 2);

      // Single unobstructed dashed reference line (goal anchor — label lives cleanly in header legend!)
      const refY = Math.round(yAt(targetVnd)) + 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 163, 89, 0.52)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, refY);
      ctx.lineTo(width - padRight, refY);
      ctx.stroke();
      ctx.restore();

      // Right-edge tiny reference marker dot (zero text collision with peaks)
      ctx.beginPath();
      ctx.arc(width - padRight + 6, refY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#D4A359';
      ctx.fill();

      // Subtle brass area fill under net worth trajectory
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      grad.addColorStop(0, 'rgba(212, 163, 89, 0.18)');
      grad.addColorStop(1, 'rgba(212, 163, 89, 0.005)');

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

      // Crisp primary trajectory curve
      ctx.beginPath();
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthVnd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#D4A359';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Subtle hover vertical guide + vertices
      if (hoverIdx !== null && series[hoverIdx]) {
        const hx = Math.round(xAt(hoverIdx)) + 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx, padTop);
        ctx.lineTo(hx, padTop + plotH);
        ctx.stroke();
        ctx.restore();
      }

      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthVnd);
        const isLast = i === count - 1;
        const active = hoverIdx === i || (hoverIdx === null && isLast);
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
    } else {
      // Story-first Cashflow view: clean Inflow vs Outflow bars + 1 horizontal spending budget reference line
      const budgetVnd = benchmark.outflowBudgetVnd;
      const maxFlow = Math.max(
        ...series.flatMap((p) => [p.inflowVnd, p.outflowVnd]),
        budgetVnd * 1.15,
        50_000_000
      );
      const yMax = maxFlow * 1.12;
      const yAt = (v: number) => padTop + plotH - (v / yMax) * plotH;

      // Clean baseline + 2 boundary Y ticks (zero gridline clutter)
      ctx.font = monoFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const baselineY = Math.round(padTop + plotH) + 0.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, baselineY);
      ctx.lineTo(width - padRight, baselineY);
      ctx.stroke();

      ctx.fillStyle = '#9AA5B4';
      ctx.fillText(formatVndAxis(yMax), padLeft - 10, padTop + 4);
      ctx.fillText('0', padLeft - 10, padTop + plotH - 2);

      const slotW = plotW / Math.max(count, 1);
      const singleBarW = Math.max(6, Math.min(18, slotW * 0.28));
      const barGap = 4;

      series.forEach((pt, i) => {
        const cx = padLeft + slotW * (i + 0.5);
        const active = hoverIdx === i;

        if (active) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fillRect(cx - slotW * 0.42, padTop, slotW * 0.84, plotH);
        }

        const inY = yAt(pt.inflowVnd);
        const outY = yAt(pt.outflowVnd);
        const overBudget = pt.outflowVnd > budgetVnd;

        ctx.fillStyle = active ? '#5DD39E' : 'rgba(93, 211, 158, 0.74)';
        ctx.fillRect(cx - singleBarW - barGap / 2, inY, singleBarW, padTop + plotH - inY);

        ctx.fillStyle = overBudget
          ? active
            ? '#F07F7F'
            : 'rgba(240, 127, 127, 0.85)'
          : active
            ? '#BCC4D0'
            : 'rgba(154, 165, 180, 0.56)';
        ctx.fillRect(cx + barGap / 2, outY, singleBarW, padTop + plotH - outY);
      });

      // Single unobstructed dashed spending-budget reference line
      const refY = Math.round(yAt(budgetVnd)) + 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 184, 99, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, refY);
      ctx.lineTo(width - padRight, refY);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(width - padRight + 6, refY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#E8B863';
      ctx.fill();
    }

    // Crisp X-axis labels with guaranteed right clearance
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
  }, [series, size, chartMode, hoverIdx, benchmark]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (series.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const padLeft = size.width < 460 ? 54 : 66;
    const padRight = 32;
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
      aria-label="Diễn biến tài sản ròng và dòng tiền thu chi"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-4 sm:p-5 flex flex-col"
    >
      {/* Story-first Declarative Takeaway Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-3 border-b border-line">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
            {story.headline}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-[1.4] text-ink-muted">
            <span>{story.subline}</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-brass">
              <span
                className="inline-block w-3.5 border-t border-dashed border-brass"
                aria-hidden="true"
              />
              <span>{story.refLabel}</span>
            </span>
          </div>
        </div>

        <SegmentedTabs<ChartViewMode>
          ariaLabel="Chế độ xem biểu đồ"
          size="compact"
          value={chartMode}
          onChange={setChartMode}
          items={[
            { value: 'networth', label: 'Tài sản ròng' },
            { value: 'cashflow', label: 'Thu & Chi' },
          ]}
        />
      </div>

      {/* Hover / Latest Point Exact Value Readout */}
      {activePoint && (
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-2.5 text-xs">
          <div className="inline-flex items-center gap-2">
            <span className="text-[11px] text-ink-muted">
              {hoverIdx !== null ? 'Đang xem' : 'Mới nhất'}
            </span>
            <span className="font-mono tabular-nums font-medium text-ink-primary">
              {activePoint.fullDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
            {chartMode === 'networth' ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span className="h-2 w-2 rounded-[2px] bg-brass" aria-hidden="true" />
                  <span>Tài sản ròng:</span>
                  <strong className="font-semibold text-ink-primary">
                    {formatVnd(activePoint.netWorthVnd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>Chênh lệch thu chi:</span>
                  <span
                    className={
                      activePoint.netCashflowVnd >= 0
                        ? 'text-status-ok font-medium'
                        : 'text-status-bad font-medium'
                    }
                  >
                    {formatVnd(activePoint.netCashflowVnd, true)}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span className="h-2 w-2 rounded-[2px] bg-status-ok" aria-hidden="true" />
                  <span>Thu:</span>
                  <strong className="font-medium text-status-ok">
                    {formatVnd(activePoint.inflowVnd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span
                    className={`h-2 w-2 rounded-[2px] ${
                      activePoint.outflowVnd > benchmark.outflowBudgetVnd
                        ? 'bg-status-bad'
                        : 'bg-ink-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Chi:</span>
                  <strong
                    className={`font-medium ${
                      activePoint.outflowVnd > benchmark.outflowBudgetVnd
                        ? 'text-status-bad'
                        : 'text-ink-primary'
                    }`}
                  >
                    {formatVnd(activePoint.outflowVnd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>Còn lại:</span>
                  <span
                    className={
                      activePoint.netCashflowVnd >= 0
                        ? 'text-status-ok font-medium'
                        : 'text-status-bad font-medium'
                    }
                  >
                    {formatVnd(activePoint.netCashflowVnd, true)}
                  </span>
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Responsive HiDPI Canvas Stage */}
      <div ref={containerRef} className="relative w-full mt-auto pt-2">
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
