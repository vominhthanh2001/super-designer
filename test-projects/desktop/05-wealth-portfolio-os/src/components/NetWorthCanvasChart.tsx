import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PERIOD_BENCHMARKS, PeriodKey, TimeSeriesPoint } from '../data/wealthData';
import { formatPct, formatUsd, formatUsdAxis, formatUsdCompact } from '../lib/format';
import { SegmentedTabs } from './ui/SegmentedTabs';

export type ChartViewMode = 'networth' | 'cashflow';

export interface NetWorthCanvasChartProps {
  series: TimeSeriesPoint[];
  period: PeriodKey;
}

export const NetWorthCanvasChart: React.FC<NetWorthCanvasChartProps> = ({ series, period }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [chartMode, setChartMode] = useState<ChartViewMode>('networth');
  const [modeSeq, setModeSeq] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 720, height: 284 });

  // Smooth rAF reveal progress (0 -> 1) on mode/period change; instant 1 under prefers-reduced-motion
  const revealRef = useRef(1);
  const [revealTick, setRevealTick] = useState(0);

  const benchmark = PERIOD_BENCHMARKS[period];

  const handleChangeChartMode = (next: ChartViewMode) => {
    if (next === chartMode) return;
    setChartMode(next);
    setModeSeq((s) => s + 1);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setSize({
          width: Math.floor(rect.width),
          height: rect.width < 460 ? 236 : 284,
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
    setPinnedIdx(null);
  }, [period, chartMode]);

  useEffect(() => {
    if (modeSeq === 0) {
      revealRef.current = 1;
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      revealRef.current = 1;
      setRevealTick((t) => t + 1);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 220;
    revealRef.current = 0;
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      // Crisp mechanical ease-out cubic
      revealRef.current = 1 - Math.pow(1 - raw, 3);
      setRevealTick((t) => t + 1);
      if (raw < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [chartMode, period, modeSeq]);

  // Story-first declarative takeaway headline derived dynamically from live series
  const story = useMemo(() => {
    if (series.length < 2) {
      return {
        headline: 'Not enough data points to compare trend',
        subline: benchmark.periodLabel,
        refLabel: benchmark.netWorthTargetLabel,
      };
    }
    const first = series[0];
    const last = series[series.length - 1];

    if (chartMode === 'networth') {
      const deltaUsd = last.netWorthUsd - first.netWorthUsd;
      const deltaPct = first.netWorthUsd > 0 ? (deltaUsd / first.netWorthUsd) * 100 : 0;
      const gapToTarget = last.netWorthUsd - benchmark.netWorthTargetUsd;
      const verb = deltaUsd >= 0 ? 'grew' : 'declined';
      const targetNote =
        gapToTarget >= 0
          ? `${formatUsdCompact(gapToTarget, true)} ahead of target`
          : `${formatUsdCompact(Math.abs(gapToTarget))} below target`;

      return {
        headline: `Net worth ${verb} ${formatUsd(deltaUsd, true)} (${formatPct(deltaPct, true)}) over the ${benchmark.periodLabel}`,
        subline: targetNote,
        refLabel: benchmark.netWorthTargetLabel,
      };
    }

    const totalIn = series.reduce((s, p) => s + p.inflowUsd, 0);
    const totalOut = series.reduce((s, p) => s + p.outflowUsd, 0);
    const netSurplus = totalIn - totalOut;
    const withinBudgetCount = series.filter((p) => p.outflowUsd <= benchmark.outflowBudgetUsd).length;
    const headline =
      netSurplus >= 0
        ? `Cash flow surplus of ${formatUsd(netSurplus, true)} — ${withinBudgetCount}/${series.length} cycles within ceiling`
        : `Net outflow of ${formatUsd(Math.abs(netSurplus))} — ${withinBudgetCount}/${series.length} cycles within ceiling`;

    return {
      headline,
      subline: `Total inflow ${formatUsdCompact(totalIn)} · Total outflow ${formatUsdCompact(totalOut)}`,
      refLabel: benchmark.outflowBudgetLabel,
    };
  }, [series, chartMode, benchmark]);

  const inspectedIdx = hoverIdx !== null ? hoverIdx : pinnedIdx;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || series.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cap DPR <= 1.5 for 60-144 FPS smoothness across Chrome & Microsoft Edge (4x CPU)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const { width, height } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padTop = 20;
    const padRight = 22;
    const padBottom = 36;
    const padLeft = width < 460 ? 60 : 72;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(40, height - padTop - padBottom);
    const reveal = revealRef.current;

    ctx.clearRect(0, 0, width, height);

    const count = series.length;
    const xAt = (i: number) =>
      count === 1 ? padLeft + plotW / 2 : padLeft + (i / (count - 1)) * plotW;

    const axisFont = '500 12px "JetBrains Mono", ui-monospace, monospace';

    if (chartMode === 'networth') {
      const targetUsd = benchmark.netWorthTargetUsd;
      const values = [...series.map((p) => p.netWorthUsd), targetUsd];
      const rawMin = Math.min(...values);
      const rawMax = Math.max(...values);
      const spread = Math.max(rawMax - rawMin, rawMax * 0.04, 40_000);
      const minVal = rawMin - spread * 0.18;
      const maxVal = rawMax + spread * 0.06;
      const midVal = (minVal + maxVal) / 2;
      const yAt = (v: number) => padTop + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

      // Refined 3-tick Y-axis with delicate horizontal hairlines
      ctx.font = axisFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const yTicks = [
        { val: maxVal, y: Math.round(padTop) + 0.5, alpha: 0.06 },
        { val: midVal, y: Math.round(padTop + plotH / 2) + 0.5, alpha: 0.06 },
        { val: minVal, y: Math.round(padTop + plotH) + 0.5, alpha: 0.14 },
      ];

      yTicks.forEach((tick) => {
        ctx.strokeStyle = `rgba(255, 255, 255, ${tick.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, tick.y);
        ctx.lineTo(width - padRight, tick.y);
        ctx.stroke();

        ctx.fillStyle = '#B0BAC8';
        ctx.fillText(formatUsdAxis(tick.val), padLeft - 14, tick.y);
      });

      // Refined warm-gold dashed target benchmark hairline
      const refY = Math.round(yAt(targetUsd)) + 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 163, 89, 0.62)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, refY);
      ctx.lineTo(width - padRight, refY);
      ctx.stroke();
      ctx.restore();

      // Right-edge warm gold reference pip
      ctx.beginPath();
      ctx.arc(width - padRight + 6, refY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#D4A359';
      ctx.fill();

      // Progressive left-to-right clip reveal on mode switch
      ctx.save();
      ctx.beginPath();
      ctx.rect(padLeft - 6, padTop - 8, (plotW + 14) * reveal, plotH + 16);
      ctx.clip();

      const isUp = series[count - 1].netWorthUsd >= series[0].netWorthUsd;
      const lineStroke = isUp ? '#5DD39E' : '#F07F7F';
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      if (isUp) {
        grad.addColorStop(0, 'rgba(93, 211, 158, 0.16)');
        grad.addColorStop(0.7, 'rgba(93, 211, 158, 0.03)');
        grad.addColorStop(1, 'rgba(93, 211, 158, 0)');
      } else {
        grad.addColorStop(0, 'rgba(240, 127, 127, 0.16)');
        grad.addColorStop(1, 'rgba(240, 127, 127, 0)');
      }

      ctx.beginPath();
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthUsd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(xAt(count - 1), padTop + plotH);
      ctx.lineTo(xAt(0), padTop + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthUsd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = lineStroke;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      if (inspectedIdx !== null && series[inspectedIdx]) {
        const hx = Math.round(xAt(inspectedIdx)) + 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 163, 89, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx, padTop);
        ctx.lineTo(hx, padTop + plotH);
        ctx.stroke();
        ctx.restore();
      }

      series.forEach((pt, i) => {
        const x = xAt(i);
        const y = yAt(pt.netWorthUsd);
        const isLast = i === count - 1;
        const active = inspectedIdx === i || (inspectedIdx === null && isLast);
        ctx.beginPath();
        ctx.arc(x, y, active ? 4.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#F2F4F7' : lineStroke;
        ctx.fill();
        if (active) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = lineStroke;
          ctx.stroke();
        }
      });

      ctx.restore();
    } else {
      // Cash Flow view: crisp emerald Inflow vs muted Outflow bars + warm gold ceiling hairline
      const budgetUsd = benchmark.outflowBudgetUsd;
      const maxFlow = Math.max(
        ...series.flatMap((p) => [p.inflowUsd, p.outflowUsd]),
        budgetUsd * 1.15,
        10_000
      );
      const yMax = Math.ceil((maxFlow * 1.12) / 5_000) * 5_000;
      const yAt = (v: number) => padTop + plotH - (v / yMax) * plotH;

      ctx.font = axisFont;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const yTicks = [
        { val: yMax, y: Math.round(padTop) + 0.5, alpha: 0.06 },
        { val: yMax / 2, y: Math.round(padTop + plotH / 2) + 0.5, alpha: 0.06 },
        { val: 0, y: Math.round(padTop + plotH) + 0.5, alpha: 0.14 },
      ];

      yTicks.forEach((tick) => {
        ctx.strokeStyle = `rgba(255, 255, 255, ${tick.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, tick.y);
        ctx.lineTo(width - padRight, tick.y);
        ctx.stroke();

        ctx.fillStyle = '#B0BAC8';
        ctx.fillText(formatUsdAxis(tick.val), padLeft - 14, tick.y);
      });

      const slotW = plotW / Math.max(count, 1);
      const singleBarW = Math.max(7, Math.min(20, slotW * 0.28));
      const barGap = 4;

      series.forEach((pt, i) => {
        const cx = padLeft + slotW * (i + 0.5);
        const active = inspectedIdx === i;

        if (active) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
          ctx.fillRect(cx - slotW * 0.42, padTop, slotW * 0.84, plotH);
        }

        const inHeight = (padTop + plotH - yAt(pt.inflowUsd)) * reveal;
        const outHeight = (padTop + plotH - yAt(pt.outflowUsd)) * reveal;
        const overBudget = pt.outflowUsd > budgetUsd;

        ctx.fillStyle = active ? '#5DD39E' : 'rgba(93, 211, 158, 0.78)';
        ctx.fillRect(cx - singleBarW - barGap / 2, padTop + plotH - inHeight, singleBarW, inHeight);

        ctx.fillStyle = overBudget
          ? active
            ? '#F07F7F'
            : 'rgba(240, 127, 127, 0.85)'
          : active
            ? '#BCC4D0'
            : 'rgba(154, 165, 180, 0.58)';
        ctx.fillRect(cx + barGap / 2, padTop + plotH - outHeight, singleBarW, outHeight);
      });

      // Warm gold dashed outflow ceiling hairline
      const refY = Math.round(yAt(budgetUsd)) + 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 163, 89, 0.68)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, refY);
      ctx.lineTo(width - padRight, refY);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(width - padRight + 6, refY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#D4A359';
      ctx.fill();
    }

    // Crisp collision-free 12px X-axis date labels
    ctx.font = axisFont;
    ctx.textBaseline = 'top';
    const slotW = plotW / Math.max(count, 1);
    const minLabelGap = width < 480 ? 58 : 54;
    let lastDrawnX = -Infinity;

    series.forEach((pt, i) => {
      const cx = chartMode === 'networth' ? xAt(i) : padLeft + slotW * (i + 0.5);
      const isLast = i === count - 1;
      const nextLastX =
        chartMode === 'networth' ? xAt(count - 1) : padLeft + slotW * (count - 0.5);

      if (!isLast) {
        if (cx - lastDrawnX < minLabelGap) return;
        if (nextLastX - cx < minLabelGap * 0.85) return;
      }

      ctx.textAlign =
        i === 0 && chartMode === 'networth'
          ? 'left'
          : isLast && chartMode === 'networth'
            ? 'right'
            : 'center';
      ctx.fillStyle = inspectedIdx === i ? '#F2F4F7' : '#B0BAC8';
      ctx.fillText(pt.label, cx, padTop + plotH + 14);
      lastDrawnX = cx;
    });
  }, [series, size, chartMode, inspectedIdx, benchmark, revealTick]);

  const idxFromClientX = (clientX: number, rect: DOMRect): number => {
    const relX = clientX - rect.left;
    const padLeft = size.width < 460 ? 60 : 72;
    const padRight = 22;
    const plotW = Math.max(40, size.width - padLeft - padRight);
    const ratio = Math.min(1, Math.max(0, (relX - padLeft) / plotW));
    return chartMode === 'networth'
      ? Math.round(ratio * (series.length - 1))
      : Math.min(series.length - 1, Math.floor(ratio * series.length));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (series.length === 0) return;
    const idx = idxFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
    setHoverIdx(idx);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (series.length === 0) return;
    const idx = idxFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
    setPinnedIdx((cur) => (cur === idx ? null : idx));
  };

  const activePoint =
    inspectedIdx !== null && series[inspectedIdx]
      ? series[inspectedIdx]
      : series[series.length - 1];

  return (
    <section
      aria-label="Net worth trajectory and cash flow chart"
      className="flex-1 rounded-[10px] bg-surface border border-line specular-top p-5 flex flex-col"
    >
      {/* Story-first Declarative Takeaway Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-3.5 border-b border-line">
        <div
          key={`${chartMode}-${period}`}
          className={modeSeq > 0 ? 'min-w-0 flex-1 chart-mode-settle' : 'min-w-0 flex-1'}
        >
          <h2 className="font-display text-sm sm:text-[15px] font-semibold leading-[1.35] text-ink-primary">
            {story.headline}
          </h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs leading-[1.4] text-ink-muted">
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
          ariaLabel="Switch chart view"
          size="compact"
          value={chartMode}
          onChange={handleChangeChartMode}
          items={[
            { value: 'networth', label: 'Net Worth' },
            { value: 'cashflow', label: 'Cash Flow' },
          ]}
        />
      </div>

      {/* Hover / Pinned / Latest Point Exact Value Readout */}
      {activePoint && (
        <div
          key={`readout-${chartMode}-${modeSeq}`}
          className={`flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3 text-xs ${
            modeSeq > 0 ? 'chart-mode-settle' : ''
          }`}
        >
          <div className="inline-flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.05em] text-ink-muted">
              {hoverIdx !== null ? 'Inspecting' : pinnedIdx !== null ? 'Pinned' : 'Latest'}
            </span>
            <span className="font-mono tabular-nums font-medium text-ink-primary">
              {activePoint.fullDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono tabular-nums">
            {chartMode === 'networth' ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span className="h-2 w-2 rounded-[2px] bg-status-ok" aria-hidden="true" />
                  <span>Net Worth:</span>
                  <strong className="font-semibold text-ink-primary">
                    {formatUsd(activePoint.netWorthUsd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>Cycle Net:</span>
                  <span
                    className={
                      activePoint.netCashflowUsd >= 0
                        ? 'text-status-ok font-medium'
                        : 'text-status-bad font-medium'
                    }
                  >
                    {formatUsd(activePoint.netCashflowUsd, true)}
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span className="h-2 w-2 rounded-[2px] bg-status-ok" aria-hidden="true" />
                  <span>Inflow:</span>
                  <strong className="font-medium text-status-ok">
                    {formatUsd(activePoint.inflowUsd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span
                    className={`h-2 w-2 rounded-[2px] ${
                      activePoint.outflowUsd > benchmark.outflowBudgetUsd
                        ? 'bg-status-bad'
                        : 'bg-ink-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Outflow:</span>
                  <strong
                    className={`font-medium ${
                      activePoint.outflowUsd > benchmark.outflowBudgetUsd
                        ? 'text-status-bad'
                        : 'text-ink-primary'
                    }`}
                  >
                    {formatUsd(activePoint.outflowUsd)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>Net:</span>
                  <span
                    className={
                      activePoint.netCashflowUsd >= 0
                        ? 'text-status-ok font-medium'
                        : 'text-status-bad font-medium'
                    }
                  >
                    {formatUsd(activePoint.netCashflowUsd, true)}
                  </span>
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Responsive HiDPI Canvas Stage (DPR capped <= 1.5) */}
      <div ref={containerRef} className="relative w-full mt-auto pt-1">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIdx(null)}
          onClick={handleCanvasClick}
          style={{ width: size.width, height: size.height }}
          className="block w-full touch-pan-y select-none cursor-crosshair"
          aria-label="Interactive net worth and cash flow chart"
        />
      </div>
    </section>
  );
};
