import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EVN_TIER_META, formatVnd } from '../data/smartHomeData';
import type { HourlyEnergyPoint } from '../types';

interface EnergyChartCanvasProps {
  data: HourlyEnergyPoint[];
  liveKw: number;
}

const PAD_LEFT = 34;
const PAD_RIGHT = 32; // >= 28px contract to protect 23:00 label and right edge
const PAD_TOP = 18;
const PAD_BOTTOM = 28;

export const EnergyChartCanvas: React.FC<EnergyChartCanvasProps> = ({ data, liveKw }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedHour, setSelectedHour] = useState<number>(19);
  const [size, setSize] = useState({ width: 340, height: 196 });

  // Merge current live load lightly into the current active peak slot (20:00)
  const mergedData = React.useMemo(() => {
    return data.map((pt) =>
      pt.hour === 20
        ? { ...pt, kwh: Number(Math.max(0.15, liveKw).toFixed(2)) }
        : pt
    );
  }, [data, liveKw]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setSize({ width: Math.floor(rect.width), height: 196 });
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mergedData.length === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const { width, height } = size;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const plotW = Math.max(80, width - PAD_LEFT - PAD_RIGHT);
    const plotH = Math.max(60, height - PAD_TOP - PAD_BOTTOM);
    const maxKwh = Math.max(1.8, ...mergedData.map((d) => d.kwh)) * 1.12;
    const maxRate = 5000;

    // Horizontal calibrated grid rules + Y-axis labels
    const ticks = [0, maxKwh * 0.5, maxKwh];
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'middle';

    ticks.forEach((val, idx) => {
      const y = PAD_TOP + plotH - (val / maxKwh) * plotH;
      ctx.strokeStyle = idx === 0 ? 'rgba(18,26,29,0.16)' : 'rgba(18,26,29,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, Math.round(y) + 0.5);
      ctx.lineTo(PAD_LEFT + plotW, Math.round(y) + 0.5);
      ctx.stroke();

      ctx.fillStyle = '#4F6167';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(1), PAD_LEFT - 6, y);
    });

    const stepX = plotW / mergedData.length;
    const barW = Math.max(5, Math.min(11, stepX * 0.62));

    // Selected column highlight band
    if (selectedHour >= 0 && selectedHour < mergedData.length) {
      const selCenter = PAD_LEFT + selectedHour * stepX + stepX / 2;
      ctx.fillStyle = 'rgba(37, 88, 123, 0.08)';
      ctx.fillRect(
        PAD_LEFT + selectedHour * stepX,
        PAD_TOP,
        stepX,
        plotH
      );

      ctx.strokeStyle = 'rgba(37, 88, 123, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.round(selCenter) + 0.5, PAD_TOP);
      ctx.lineTo(Math.round(selCenter) + 0.5, PAD_TOP + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Bars by EVN tariff tier
    mergedData.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * stepX + stepX / 2;
      const barH = Math.max(2, (pt.kwh / maxKwh) * plotH);
      const x = cx - barW / 2;
      const y = PAD_TOP + plotH - barH;
      const isSelected = idx === selectedHour;

      ctx.fillStyle = EVN_TIER_META[pt.tier].color;
      ctx.globalAlpha = isSelected ? 1 : 0.82;
      const r = Math.min(3, barW / 2, barH / 2);
      ctx.beginPath();
      ctx.moveTo(x, y + barH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, y + barH);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Tariff rate stepped curve overlay
    ctx.strokeStyle = '#131B1E';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    mergedData.forEach((pt, idx) => {
      const cx = PAD_LEFT + idx * stepX + stepX / 2;
      const y = PAD_TOP + plotH - (pt.rateVnd / maxRate) * (plotH * 0.92);
      if (idx === 0) ctx.moveTo(cx, y);
      else ctx.lineTo(cx, y);
    });
    ctx.stroke();

    // Active inspection point dot on tariff curve
    const activePt = mergedData[selectedHour];
    if (activePt) {
      const cx = PAD_LEFT + selectedHour * stepX + stepX / 2;
      const cy = PAD_TOP + plotH - (activePt.rateVnd / maxRate) * (plotH * 0.92);
      ctx.fillStyle = '#FAFBFB';
      ctx.strokeStyle = '#131B1E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // X-axis labels (00:00, 06:00, 12:00, 18:00, 23:00 — safely inside padRight)
    const xTicks = [0, 6, 12, 18, 23];
    ctx.fillStyle = '#4F6167';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'top';
    xTicks.forEach((hr) => {
      const cx = PAD_LEFT + hr * stepX + stepX / 2;
      ctx.textAlign = hr === 0 ? 'left' : hr === 23 ? 'center' : 'center';
      ctx.fillText(`${String(hr).padStart(2, '0')}:00`, hr === 0 ? PAD_LEFT : cx, PAD_TOP + plotH + 8);
    });
  }, [mergedData, selectedHour, size]);

  const pickHourFromClientX = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const relX = clientX - rect.left - PAD_LEFT;
      const plotW = Math.max(80, rect.width - PAD_LEFT - PAD_RIGHT);
      const ratio = Math.max(0, Math.min(0.999, relX / plotW));
      const idx = Math.floor(ratio * mergedData.length);
      setSelectedHour(idx);
    },
    [mergedData.length]
  );

  const inspected = mergedData[selectedHour] ?? mergedData[0];
  const inspectedCost = inspected.kwh * inspected.rateVnd;

  return (
    <div className="rounded-2xl border border-line bg-elevated p-3.5 space-y-2.5">
      {/* Inline calibrated inspector readout (never covers canvas) */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-medium leading-[1.4] text-ink-2">
            Biểu đồ 24 giờ &amp; bậc giá EVN
          </p>
          <p className="font-mono text-[15px] font-semibold leading-[1.35] tabular-nums text-ink">
            {inspected.label} · {inspected.kwh.toFixed(2)} kWh
          </p>
        </div>
        <div className="text-right">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-[1.4] bg-surface text-ink"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: EVN_TIER_META[inspected.tier].color }}
              aria-hidden="true"
            />
            {EVN_TIER_META[inspected.tier].label}
          </span>
          <p className="mt-0.5 font-mono text-[12px] font-semibold tabular-nums text-accent">
            {formatVnd(inspectedCost)}
          </p>
        </div>
      </div>

      {/* HiDPI Interactive Canvas */}
      <div ref={containerRef} className="w-full select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Biểu đồ điện năng 24 giờ, khung ${inspected.label} tiêu thụ ${inspected.kwh.toFixed(2)} kWh`}
          onPointerDown={(e) => pickHourFromClientX(e.clientX)}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse' || e.buttons === 1) {
              pickHourFromClientX(e.clientX);
            }
          }}
          className="block w-full cursor-crosshair touch-pan-y"
        />
      </div>

      {/* Quiet Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-[11px] leading-[1.4] text-ink-2">
        <div className="flex items-center gap-3">
          {(['offpeak', 'normal', 'peak'] as const).map((tierKey) => (
            <span key={tierKey} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: EVN_TIER_META[tierKey].color }}
                aria-hidden="true"
              />
              {EVN_TIER_META[tierKey].label}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-3">
          <span className="h-[2px] w-3 bg-ink" aria-hidden="true" />
          Đơn giá
        </span>
      </div>
    </div>
  );
};
