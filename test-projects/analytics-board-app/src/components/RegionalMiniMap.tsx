import { useMemo, useState } from 'react';
import {
  ConcreteRegionId,
  NodeStatus,
  RegionId,
  ServiceNode,
} from '../data/types';
import { REGIONS, computeClusterRtt } from '../data/telemetryData';

export interface RegionalMiniMapProps {
  nodes: ServiceNode[];
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  tick: number;
}

const WORST_ORDER: Record<NodeStatus, number> = { ok: 0, warn: 1, bad: 2 };

export function RegionalMiniMap({
  nodes,
  selectedRegion,
  onSelectRegion,
  tick,
}: RegionalMiniMapProps) {
  const [pulseKey, setPulseKey] = useState<{ id: ConcreteRegionId; seq: number } | null>(null);

  const statsByRegion = useMemo(() => {
    const map = new Map<
      ConcreteRegionId,
      { count: number; worst: NodeStatus; avgRtt: number; badCount: number; warnCount: number }
    >();
    for (const r of REGIONS) {
      const list = nodes.filter((n) => n.region === r.id);
      let worst: NodeStatus = 'ok';
      let badCount = 0;
      let warnCount = 0;
      for (const n of list) {
        if (WORST_ORDER[n.status] > WORST_ORDER[worst]) worst = n.status;
        if (n.status === 'bad') badCount++;
        if (n.status === 'warn') warnCount++;
      }
      map.set(r.id, {
        count: list.length,
        worst,
        avgRtt: computeClusterRtt(r, tick),
        badCount,
        warnCount,
      });
    }
    return map;
  }, [nodes, tick]);

  const edges = useMemo(() => {
    const out: { from: ConcreteRegionId; to: ConcreteRegionId; x1: number; y1: number; x2: number; y2: number; rtt: number }[] = [];
    for (const r of REGIONS) {
      for (const targetId of r.backboneTo) {
        const target = REGIONS.find((x) => x.id === targetId);
        if (!target) continue;
        const fromRtt = statsByRegion.get(r.id)?.avgRtt ?? r.baseRttMs;
        const toRtt = statsByRegion.get(target.id)?.avgRtt ?? target.baseRttMs;
        out.push({
          from: r.id,
          to: target.id,
          x1: r.x,
          y1: r.y,
          x2: target.x,
          y2: target.y,
          rtt: Math.round((fromRtt + toRtt) / 2),
        });
      }
    }
    return out;
  }, [statsByRegion]);

  const handleNodeClick = (id: ConcreteRegionId) => {
    setPulseKey((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
    onSelectRegion(selectedRegion === id ? 'all' : id);
  };

  const dotColor = (status: NodeStatus) =>
    status === 'bad' ? '#F87171' : status === 'warn' ? '#FBBF24' : '#34D399';

  return (
    <section
      aria-label="Bản đồ hạ tầng khu vực"
      className="rounded-lg border border-line bg-surface overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-ink leading-[1.35]">
          Bản đồ cụm khu vực
        </h2>
        {selectedRegion !== 'all' ? (
          <button
            type="button"
            onClick={() => onSelectRegion('all')}
            className="text-xs text-accent-bright hover:underline leading-[1.4] py-0.5"
          >
            Xem cả 6 cụm
          </button>
        ) : (
          <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
            6 cụm · 9 tuyến
          </span>
        )}
      </div>

      {/* Technical Topology Vector Canvas */}
      <div className="bg-inset px-2 pt-2 pb-1 border-b border-line">
        <svg
          viewBox="0 0 420 215"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Sơ đồ kết nối độ trễ giữa 6 cụm máy chủ"
        >
          {/* Lat/Lng Hairline Grid */}
          {[40, 85, 130, 175].map((y) => (
            <line key={`h-${y}`} x1="0" y1={y} x2="420" y2={y} stroke="#171E26" strokeWidth="1" />
          ))}
          {[60, 130, 200, 270, 340].map((x) => (
            <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="215" stroke="#171E26" strokeWidth="1" />
          ))}

          {/* Minimal Schematic Landmass Silhouettes (EU, Asia, SE Asia, JP) */}
          <path
            d="M28 48 L108 38 L142 54 L132 82 L88 94 L52 84 L30 70 Z"
            fill="#141A21"
            stroke="#222B35"
            strokeWidth="1"
          />
          <path
            d="M148 48 L224 44 L292 56 L306 94 L274 114 L258 148 L244 176 L224 156 L204 118 L170 108 L142 82 Z"
            fill="#141A21"
            stroke="#222B35"
            strokeWidth="1"
          />
          <path
            d="M326 60 L356 64 L364 90 L338 96 L326 80 Z"
            fill="#141A21"
            stroke="#222B35"
            strokeWidth="1"
          />
          <path
            d="M222 184 L252 184 L256 196 L226 196 Z"
            fill="#141A21"
            stroke="#222B35"
            strokeWidth="1"
          />

          {/* Backbone Latency Edges */}
          {edges.map((e) => {
            const active =
              selectedRegion === 'all' ||
              selectedRegion === e.from ||
              selectedRegion === e.to;
            const midX = (e.x1 + e.x2) / 2;
            const midY = (e.y1 + e.y2) / 2;
            const isLong = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) > 70;
            return (
              <g key={`${e.from}-${e.to}`}>
                <line
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke={active ? '#0EA5A4' : '#242E38'}
                  strokeOpacity={active ? (selectedRegion === 'all' ? 0.42 : 0.85) : 0.5}
                  strokeWidth={active && selectedRegion !== 'all' ? 1.7 : 1}
                  strokeDasharray={isLong ? '3 3' : undefined}
                />
                {isLong && active && (
                  <text
                    x={e.from === 'han' && e.to === 'sin' ? midX - 18 : midX}
                    y={midY - 4}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize="8.5"
                    fill="#94A3B8"
                    stroke="#070A0D"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {e.rtt}ms
                  </text>
                )}
              </g>
            );
          })}

          {/* Region Nodes */}
          {REGIONS.map((r) => {
            const info = statsByRegion.get(r.id)!;
            const isSelected = selectedRegion === r.id;
            const isDimmed = selectedRegion !== 'all' && !isSelected;
            const color = dotColor(info.worst);
            const labelLeft = r.id === 'han' || r.id === 'sgn' || r.id === 'sin';
            const labelOffsetX = r.id === 'fra' ? 0 : labelLeft ? -11 : 11;
            const labelOffsetY = r.id === 'fra' ? -13 : 3.5;
            const textAnchor = r.id === 'fra' ? 'middle' : labelLeft ? 'end' : 'start';

            return (
              <g
                key={r.id}
                role="button"
                tabIndex={0}
                aria-label={`Chọn cụm ${r.name}, ${info.avgRtt} ms`}
                onClick={() => handleNodeClick(r.id)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    handleNodeClick(r.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
                style={{ opacity: isDimmed ? 0.45 : 1, transition: 'opacity 180ms ease' }}
              >
                {pulseKey?.id === r.id && (
                  <circle
                    key={`pulse-${pulseKey.seq}`}
                    cx={r.x}
                    cy={r.y}
                    r="7"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    className="map-ripple-once"
                  />
                )}
                {isSelected && (
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r="9"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="1.4"
                  />
                )}
                <circle
                  cx={r.x}
                  cy={r.y}
                  r="14"
                  fill="transparent"
                />
                <circle
                  cx={r.x}
                  cy={r.y}
                  r={isSelected ? 5.5 : 4.5}
                  fill={color}
                  stroke="#0A0D10"
                  strokeWidth="1.5"
                />
                <text
                  x={r.x + labelOffsetX}
                  y={r.y + labelOffsetY}
                  textAnchor={textAnchor}
                  fontSize="9.5"
                  fontWeight={isSelected ? '700' : '600'}
                  className="font-mono"
                  fill={isSelected ? '#F1F5F9' : '#CBD5E1'}
                >
                  {r.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Indented Cluster Breakdown List (structural left indentation under heading) */}
      <div className="px-4 py-3">
        <div className="text-[11px] font-medium text-ink-subtle mb-2">
          Độ trễ cụm trực tiếp
        </div>
        <div className="ml-1 pl-3 border-l border-line grid grid-cols-2 gap-x-3 gap-y-1">
          {REGIONS.map((r) => {
            const info = statsByRegion.get(r.id)!;
            const active = selectedRegion === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleNodeClick(r.id)}
                className={[
                  'flex items-center justify-between gap-2 rounded px-2 min-h-[44px] sm:min-h-[30px] py-1 text-left',
                  'transition-colors duration-150 ease-micro',
                  active
                    ? 'bg-accent/15 text-ink'
                    : 'text-ink-muted hover:bg-elevated hover:text-ink',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      info.worst === 'bad' ? 'bg-bad' : info.worst === 'warn' ? 'bg-warn' : 'bg-ok'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-xs leading-[1.4] truncate">{r.name}</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-ink-subtle shrink-0">
                  {info.avgRtt}ms
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
