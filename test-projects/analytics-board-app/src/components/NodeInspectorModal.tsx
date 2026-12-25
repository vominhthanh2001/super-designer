import { useMemo } from 'react';
import { ServiceNode } from '../data/types';
import {
  REGION_MAP,
  STATUS_LABEL,
  formatNumber,
  generatePoint,
} from '../data/telemetryData';
import { Button, CopyableValue, OverlaySurface, StatusBadge, useRetainedValue } from './ui';

export interface NodeInspectorModalProps {
  node: ServiceNode | null;
  onClose: () => void;
  cpuThreshold: number;
  p95Threshold: number;
}

/**
 * Centered Metric Inspector Modal (desktop modal-center / mobile bottom-sheet).
 * Replaces repetitive right-drawer monotony.
 */
export function NodeInspectorModal({
  node,
  onClose,
  cpuThreshold,
  p95Threshold,
}: NodeInspectorModalProps) {
  const displayNode = useRetainedValue(node);

  const miniSeries = useMemo(() => {
    if (!displayNode) return [];
    const now = Date.now();
    return Array.from({ length: 32 }, (_, i) =>
      generatePoint(
        now - (31 - i) * 30_000,
        i,
        displayNode.rps,
        displayNode.p95Ms,
        displayNode.cpuPct,
        displayNode.ioMbps,
        displayNode.waveSeed,
        1.1
      )
    );
  }, [displayNode]);

  const cpuPath = useMemo(() => {
    if (miniSeries.length < 2) return '';
    const w = 520;
    const h = 84;
    return miniSeries
      .map((p, i) => {
        const x = (i / (miniSeries.length - 1)) * w;
        const y = h - 8 - (Math.min(100, p.cpu) / 100) * (h - 16);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [miniSeries]);

  const p95Path = useMemo(() => {
    if (miniSeries.length < 2) return '';
    const w = 520;
    const h = 84;
    const maxV = Math.max(p95Threshold * 1.2, ...miniSeries.map((p) => p.p95));
    return miniSeries
      .map((p, i) => {
        const x = (i / (miniSeries.length - 1)) * w;
        const y = h - 8 - (p.p95 / Math.max(1, maxV)) * (h - 16);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [miniSeries, p95Threshold]);

  const reg = displayNode ? REGION_MAP[displayNode.region] : null;

  return (
    <OverlaySurface
      open={node !== null}
      onClose={onClose}
      title={displayNode?.service ?? ''}
      subtitle={displayNode && reg ? `${reg.name} (${reg.zone}) · ${displayNode.role}` : undefined}
      placement="modal-center"
      maxWidthClass="max-w-[640px]"
      footer={
        <Button variant="primary" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      {displayNode && reg && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
            <StatusBadge status={displayNode.status} label={STATUS_LABEL[displayNode.status]} />
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {displayNode.version} · Uptime {displayNode.uptime}
            </span>
          </div>

          {/* Selective CopyableValue machine tokens */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-md bg-inset border border-line px-3 py-2.5">
              <div className="text-ink-subtle mb-0.5">Mã Node</div>
              <CopyableValue value={displayNode.id} className="text-ink text-[13px]" />
            </div>
            <div className="rounded-md bg-inset border border-line px-3 py-2.5">
              <div className="text-ink-subtle mb-0.5">Địa chỉ IP nội bộ</div>
              <CopyableValue value={displayNode.ip} className="text-ink text-[13px]" />
            </div>
            <div className="sm:col-span-2 rounded-md bg-inset border border-line px-3 py-2.5">
              <div className="text-ink-subtle mb-0.5">Endpoint kết nối</div>
              <CopyableValue value={displayNode.endpoint} className="text-ink text-[13px]" />
            </div>
          </div>

          {/* Real Computed Mini-Series Slice */}
          <div className="rounded-md bg-inset border border-line p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">Diễn biến CPU &amp; Độ trễ P95</span>
              <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                ngưỡng CPU {cpuThreshold}% · P95 {p95Threshold}ms
              </span>
            </div>
            <svg viewBox="0 0 520 84" className="w-full h-[84px] block">
              <line x1="0" y1="42" x2="520" y2="42" stroke="#1E2730" strokeWidth="1" />
              <line x1="0" y1="18" x2="520" y2="18" stroke="#1E2730" strokeWidth="1" />
              <path d={cpuPath} fill="none" stroke="#5EA0DF" strokeWidth="1.6" strokeLinejoin="round" />
              <path d={p95Path} fill="none" stroke="#E5A93C" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            <div className="flex items-center gap-4 text-[11px] font-mono text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-[2px] bg-trace-cpu inline-block" />
                CPU {displayNode.cpuPct}%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-[2px] bg-trace-p95 inline-block" />
                P95 {displayNode.p95Ms} ms
              </span>
            </div>
          </div>

          {/* Scalar Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
            <div className="rounded-md bg-elevated/60 border border-line px-3 py-2">
              <div className="text-ink-subtle">Lưu lượng</div>
              <div className="font-mono text-sm font-semibold text-ink mt-0.5">
                {formatNumber(displayNode.rps)}
              </div>
            </div>
            <div className="rounded-md bg-elevated/60 border border-line px-3 py-2">
              <div className="text-ink-subtle">Băng thông</div>
              <div className="font-mono text-sm font-semibold text-ink mt-0.5">
                {formatNumber(displayNode.ioMbps)} Mbps
              </div>
            </div>
            <div className="rounded-md bg-elevated/60 border border-line px-3 py-2">
              <div className="text-ink-subtle">Bộ nhớ RAM</div>
              <div className="font-mono text-sm font-semibold text-ink mt-0.5">
                {displayNode.memPct}%
              </div>
            </div>
            <div className="rounded-md bg-elevated/60 border border-line px-3 py-2">
              <div className="text-ink-subtle">Tỷ lệ lỗi</div>
              <div className={`font-mono text-sm font-semibold mt-0.5 ${displayNode.errorRatePct >= 1 ? 'text-bad' : 'text-ink'}`}>
                {displayNode.errorRatePct.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
