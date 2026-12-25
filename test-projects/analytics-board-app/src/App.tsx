import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NodeStatus,
  RegionId,
  ServiceNode,
  TelemetryPoint,
  TimeframeId,
  TriageGroup,
  ViewState,
} from './data/types';
import {
  INITIAL_NODES,
  INITIAL_TRIAGE_GROUPS,
  REGION_MAP,
  TIMEFRAME_META,
  buildBaselinesForNodes,
  buildSeries,
  evaluateNodeStatus,
  formatTimeTick,
  generatePoint,
} from './data/telemetryData';
import {
  BoardSkeleton,
  EmptyState,
  ErrorState,
  PermissionLockedState,
  RevealRegion,
  ToastBar,
  ToastItem,
  useSmoothScroll,
} from './components/ui';
import { TelemetryHeader } from './components/TelemetryHeader';
import { RegionalMiniMap } from './components/RegionalMiniMap';
import { TelemetryWaveforms } from './components/TelemetryWaveforms';
import { MiniAppDock } from './components/MiniAppDock';
import { TelemetryTable } from './components/TelemetryTable';
import { NodeInspectorModal } from './components/NodeInspectorModal';

export default function App() {
  useSmoothScroll();

  const [nodes, setNodes] = useState<ServiceNode[]>(INITIAL_NODES);
  const [region, setRegion] = useState<RegionId>('all');
  const [timeframe, setTimeframe] = useState<TimeframeId>('1h');
  const [viewState, setViewState] = useState<ViewState>('populated');
  const [isLive, setIsLive] = useState<boolean>(false); // Default calm idle (0 running loops); click Chạy luồng to stream live

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | NodeStatus>('all');
  const [cpuThreshold, setCpuThreshold] = useState(75);
  const [p95Threshold, setP95Threshold] = useState(125);
  const [zoomRange, setZoomRange] = useState<[number, number]>([0, 1]);
  const [tick, setTick] = useState(0);

  const [triageGroups, setTriageGroups] = useState<TriageGroup[]>(INITIAL_TRIAGE_GROUPS);
  const [inspectedNode, setInspectedNode] = useState<ServiceNode | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);

  const baseNowRef = useRef<number>(Date.now());
  const streamIdxRef = useRef<number>(TIMEFRAME_META['1h'].points);

  // Recompute semantic status whenever threshold sliders move
  const evaluatedNodes = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        status: evaluateNodeStatus(n.cpuPct, n.p95Ms, cpuThreshold, p95Threshold),
      })),
    [nodes, cpuThreshold, p95Threshold]
  );

  const regionNodes = useMemo(
    () => (region === 'all' ? evaluatedNodes : evaluatedNodes.filter((n) => n.region === region)),
    [evaluatedNodes, region]
  );

  const filteredTableNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return regionNodes.filter((n) => {
      if (statusFilter !== 'all' && n.status !== statusFilter) return false;
      if (!q) return true;
      return (
        n.id.toLowerCase().includes(q) ||
        n.service.toLowerCase().includes(q) ||
        n.ip.toLowerCase().includes(q) ||
        n.role.toLowerCase().includes(q) ||
        REGION_MAP[n.region].name.toLowerCase().includes(q)
      );
    });
  }, [regionNodes, search, statusFilter]);

  const [series, setSeries] = useState<TelemetryPoint[]>(() =>
    buildSeries(INITIAL_NODES, '1h', baseNowRef.current)
  );

  // Rebuild series deterministically when region, timeframe, or node set changes
  useEffect(() => {
    const now = Date.now();
    baseNowRef.current = now;
    streamIdxRef.current = TIMEFRAME_META[timeframe].points;
    setSeries(buildSeries(regionNodes, timeframe, now));
    setZoomRange([0, 1]);
  }, [region, timeframe, nodes.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real live telemetry stream — stops cleanly when paused, hidden, or unmounted
  useEffect(() => {
    if (!isLive || viewState !== 'populated') return;
    const stepMs = TIMEFRAME_META[timeframe].stepMs;
    const stepFactor = timeframe === '24h' ? 1.8 : timeframe === '6h' ? 1.4 : timeframe === '1h' ? 1.15 : 1;
    const { baseRps, baseP95, baseCpu, baseIo, seed } = buildBaselinesForNodes(regionNodes);

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const idx = streamIdxRef.current++;
      setTick((t) => t + 1);
      setSeries((prev) => {
        if (prev.length === 0) return prev;
        const lastTs = prev[prev.length - 1].ts;
        const nextPt = generatePoint(
          lastTs + stepMs,
          idx,
          baseRps,
          baseP95,
          baseCpu,
          baseIo,
          seed,
          stepFactor
        );
        return [...prev.slice(1), nextPt];
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isLive, viewState, timeframe, regionNodes]);

  const summary = useMemo(() => {
    const last = series[series.length - 1];
    const avgCpu =
      regionNodes.length > 0
        ? regionNodes.reduce((s, n) => s + n.cpuPct, 0) / regionNodes.length
        : 0;
    let warnCount = 0;
    let badCount = 0;
    for (const n of regionNodes) {
      if (n.status === 'bad') badCount++;
      else if (n.status === 'warn') warnCount++;
    }
    return {
      latestRps: last?.rps ?? 0,
      latestP95: last?.p95 ?? 0,
      avgCpu,
      latestIo: last?.io ?? 0,
      warnCount,
      badCount,
      totalNodes: regionNodes.length,
    };
  }, [series, regionNodes]);

  const lastUpdated =
    series.length > 0 ? formatTimeTick(series[series.length - 1].ts, '15m') : '--:--:--';

  const regionLabel =
    region === 'all' ? 'Tất cả 6 cụm' : `${REGION_MAP[region].name} · ${REGION_MAP[region].zone}`;

  // Optimistic incident triage toggle + legitimate Undo Toast
  const handleToggleTask = useCallback((groupId: string, taskId: string) => {
    setTriageGroups((prev) => {
      const targetGroup = prev.find((g) => g.id === groupId);
      const targetTask = targetGroup?.tasks.find((t) => t.id === taskId);
      if (!targetTask) return prev;
      const nextDone = !targetTask.done;
      setToast({
        id: `${Date.now()}`,
        message: nextDone
          ? `Đã hoàn tất: ${targetTask.nodeRef}`
          : `Mở lại bước: ${targetTask.nodeRef}`,
        undoLabel: 'Hoàn tác',
        onUndo: () => {
          setTriageGroups((cur) =>
            cur.map((g) =>
              g.id !== groupId
                ? g
                : {
                    ...g,
                    tasks: g.tasks.map((t) =>
                      t.id === taskId ? { ...t, done: !nextDone } : t
                    ),
                  }
            )
          );
        },
      });
      return prev.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              tasks: g.tasks.map((t) =>
                t.id === taskId ? { ...t, done: nextDone } : t
              ),
            }
      );
    });
  }, []);

  // Import commit + legitimate Undo Toast
  const handleImportRows = useCallback((incoming: ServiceNode[]) => {
    const prevSnapshot = nodes;
    setNodes((cur) => {
      const existingIds = new Set(incoming.map((r) => r.id));
      return [...incoming, ...cur.filter((n) => !existingIds.has(n.id))];
    });
    setToast({
      id: `imp-${Date.now()}`,
      message: `Đã nhập ${incoming.length} node vào bảng telemetry`,
      undoLabel: 'Hoàn tác',
      onUndo: () => setNodes(prevSnapshot),
    });
  }, [nodes]);

  const handleResetFilters = () => {
    setRegion('all');
    setSearch('');
    setStatusFilter('all');
    setViewState('populated');
  };

  return (
    <div data-surface-mode="operate" data-motion-style="coding-terminal" className="min-h-[100svh] bg-canvas text-ink flex flex-col">
      <RevealRegion direction="from-top">
        <TelemetryHeader
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          region={region}
          onRegionChange={setRegion}
          viewState={viewState}
          onViewStateChange={setViewState}
          isLive={isLive}
          onToggleLive={() => setIsLive((l) => !l)}
          lastUpdated={lastUpdated}
          summary={summary}
          statusQuickFilter={statusFilter}
          onStatusQuickFilter={setStatusFilter}
        />
      </RevealRegion>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 lg:px-6 py-4 space-y-4">
        {viewState === 'loading' && <BoardSkeleton />}

        {viewState === 'empty' && (
          <EmptyState
            title="Chưa có dữ liệu trong khung thời gian này"
            cause="Cụm thu thập hiện không ghi nhận gói telemetry nào khớp bộ lọc đang chọn."
            actionLabel="Khôi phục luồng trực tiếp"
            onAction={handleResetFilters}
          />
        )}

        {viewState === 'error' && (
          <ErrorState
            draftHint={`Bộ lọc giữ nguyên · Cụm: ${region.toUpperCase()} · Khung: ${TIMEFRAME_META[timeframe].label}`}
            onRetry={() => setViewState('populated')}
          />
        )}

        {viewState === 'locked' && (
          <PermissionLockedState onRequestAccess={() => setViewState('populated')} />
        )}

        {viewState === 'populated' && (
          <>
            {/* Primary Asymmetric Split Stage: Left Rail (Mini-Map + Mini-Apps) | Right Stage (4-Channel Live Waveforms) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
              <RevealRegion direction="from-left" delayMs={40} className="xl:col-span-4 flex flex-col gap-4">
                <RegionalMiniMap
                  nodes={evaluatedNodes}
                  selectedRegion={region}
                  onSelectRegion={setRegion}
                  tick={tick}
                />
                <MiniAppDock
                  nodes={regionNodes}
                  cpuThreshold={cpuThreshold}
                  p95Threshold={p95Threshold}
                  onCpuThresholdChange={setCpuThreshold}
                  onP95ThresholdChange={setP95Threshold}
                  triageGroups={triageGroups}
                  onToggleTask={handleToggleTask}
                />
              </RevealRegion>

              <RevealRegion direction="from-right" delayMs={70} className="xl:col-span-8">
                <TelemetryWaveforms
                  series={series}
                  timeframe={timeframe}
                  zoomRange={zoomRange}
                  onZoomChange={setZoomRange}
                  cpuThreshold={cpuThreshold}
                  p95Threshold={p95Threshold}
                  regionLabel={regionLabel}
                />
              </RevealRegion>
            </div>

            {/* Bottom Full-Width Service & Node Table */}
            <RevealRegion direction="from-bottom" delayMs={100}>
              <TelemetryTable
                nodes={filteredTableNodes}
                search={search}
                onSearchChange={setSearch}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                onResetFilters={handleResetFilters}
                onInspectNode={setInspectedNode}
                onImportRows={handleImportRows}
                cpuThreshold={cpuThreshold}
                p95Threshold={p95Threshold}
              />
            </RevealRegion>
          </>
        )}
      </main>

      <footer className="border-t border-line bg-surface/50 mt-auto">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-subtle safe-bottom">
          <span className="font-mono">PULSE GRID · AP-SE/EU Telemetry</span>
          <span className="font-mono tabular-nums">
            Ngưỡng CPU {cpuThreshold}% · P95 {p95Threshold} ms
          </span>
        </div>
      </footer>

      <NodeInspectorModal
        node={inspectedNode}
        onClose={() => setInspectedNode(null)}
        cpuThreshold={cpuThreshold}
        p95Threshold={p95Threshold}
      />

      <ToastBar toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
