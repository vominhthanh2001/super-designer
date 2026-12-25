import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ChevronDown, CheckSquare, Square } from 'lucide-react';
import { ConcreteRegionId, ServiceNode, TriageGroup } from '../data/types';
import { REGIONS, REGION_MAP, computeClusterRtt, formatNumber, formatTimeTick } from '../data/telemetryData';
import {
  Button,
  ButtonActionState,
  Collapsible,
  Combobox,
  SegmentedTabs,
} from './ui';

type MiniAppTab = 'ping' | 'threshold' | 'triage';

export interface MiniAppDockProps {
  nodes: ServiceNode[];
  cpuThreshold: number;
  p95Threshold: number;
  onCpuThresholdChange: (v: number) => void;
  onP95ThresholdChange: (v: number) => void;
  triageGroups: TriageGroup[];
  onToggleTask: (groupId: string, taskId: string) => void;
}

const TAB_OPTIONS: { value: MiniAppTab; label: string }[] = [
  { value: 'ping', label: 'Ping' },
  { value: 'threshold', label: 'Ngưỡng' },
  { value: 'triage', label: 'Sự cố' },
];

const PROBE_OPTIONS = REGIONS.map((r) => ({
  value: r.id,
  label: r.name,
  meta: r.code,
}));

export function MiniAppDock({
  nodes,
  cpuThreshold,
  p95Threshold,
  onCpuThresholdChange,
  onP95ThresholdChange,
  triageGroups,
  onToggleTask,
}: MiniAppDockProps) {
  const [tab, setTab] = useState<MiniAppTab>('ping');

  // Mini-App 1: Ping & Latency Probe (in-place button actionState morph, zero toast)
  const [targetRegion, setTargetRegion] = useState<ConcreteRegionId>('sin');
  const [probeState, setProbeState] = useState<ButtonActionState>('idle');
  const [probeSamples, setProbeSamples] = useState<number[]>(() => {
    const r = REGION_MAP['sin'];
    return Array.from({ length: 10 }, (_, i) => computeClusterRtt(r, i + 3));
  });
  const [probeHistory, setProbeHistory] = useState<{ id: number; code: string; avg: number; time: string }[]>(() => {
    const r = REGION_MAP['sin'];
    const init = Array.from({ length: 10 }, (_, i) => computeClusterRtt(r, i + 3));
    const avg = init.reduce((a, b) => a + b, 0) / init.length;
    return [{ id: 1, code: r.code, avg, time: formatTimeTick(Date.now(), '15m') }];
  });
  const [triageEvents, setTriageEvents] = useState<{ id: number; text: string; time: string }[]>([]);
  const probeTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (probeTimerRef.current !== null) window.clearTimeout(probeTimerRef.current);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const runProbe = () => {
    if (probeState === 'loading') return;
    setProbeState('loading');
    const r = REGION_MAP[targetRegion];
    const seedOffset = Date.now() % 97;
    probeTimerRef.current = window.setTimeout(() => {
      const next = Array.from({ length: 10 }, (_, i) => computeClusterRtt(r, seedOffset + i * 3));
      const avg = next.reduce((a, b) => a + b, 0) / next.length;
      setProbeSamples(next);
      setProbeHistory((prev) => [
        { id: Date.now(), code: r.code, avg, time: formatTimeTick(Date.now(), '15m') },
        ...prev,
      ].slice(0, 2));
      setProbeState('success');
      resetTimerRef.current = window.setTimeout(() => setProbeState('idle'), 1200);
    }, 520);
  };

  const probeStats = useMemo(() => {
    if (probeSamples.length === 0) return { min: 0, avg: 0, max: 0 };
    const min = Math.min(...probeSamples);
    const max = Math.max(...probeSamples);
    const avg = probeSamples.reduce((a, b) => a + b, 0) / probeSamples.length;
    return { min, avg, max };
  }, [probeSamples]);

  // Mini-App 2: Alert Threshold Simulator live counts
  const thresholdCounts = useMemo(() => {
    let warn = 0;
    let bad = 0;
    for (const n of nodes) {
      if (n.cpuPct >= cpuThreshold + 12 || n.p95Ms >= p95Threshold + 90) bad++;
      else if (n.cpuPct >= cpuThreshold || n.p95Ms >= p95Threshold) warn++;
    }
    return { warn, bad, ok: Math.max(0, nodes.length - warn - bad) };
  }, [nodes, cpuThreshold, p95Threshold]);

  // Mini-App 3: Incident Triage collapsible groups
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'grp-sgn-ledger': true,
    'grp-sin-olap': true,
    'grp-han-recon': false,
  });

  const doneCount = triageGroups.reduce(
    (sum, g) => sum + g.tasks.filter((t) => t.done).length,
    0
  );
  const totalTasks = triageGroups.reduce((sum, g) => sum + g.tasks.length, 0);

  return (
    <section
      aria-label="Công cụ Mini-App vận hành"
      className="rounded-lg border border-line bg-surface overflow-hidden flex flex-col flex-1"
    >
      <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-ink leading-[1.35]">
          Công cụ nhanh
        </h2>
        <SegmentedTabs
          options={TAB_OPTIONS}
          value={tab}
          onChange={setTab}
          ariaLabel="Chuyển mini-app"
          size="compact"
        />
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        {tab === 'ping' && (
          <div className="space-y-3 reveal-fade">
            <div className="flex items-center gap-2">
              <Combobox
                options={PROBE_OPTIONS}
                value={targetRegion}
                onChange={(val) => {
                  setTargetRegion(val);
                  const r = REGION_MAP[val];
                  setProbeSamples(Array.from({ length: 10 }, (_, i) => computeClusterRtt(r, i + 5)));
                }}
                ariaLabel="Chọn cụm đích đo ping"
                className="flex-1 min-w-0"
              />
              <Button
                variant="primary"
                icon={<Activity className="w-4 h-4" />}
                actionState={probeState}
                onClick={runProbe}
                className="min-w-[104px]"
              >
                {probeState === 'loading' ? 'Đang đo' : 'Đo Ping'}
              </Button>
            </div>

            {/* Real Ping Sample Strip */}
            <div className="rounded-md bg-inset border border-line px-3 py-2.5">
              <div className="flex items-end justify-between gap-1.5 h-[62px]">
                {probeSamples.map((ms, idx) => {
                  const maxRef = Math.max(40, probeStats.max * 1.15);
                  const pct = Math.max(12, Math.round((ms / maxRef) * 100));
                  const barColor =
                    ms > 150 ? 'bg-bad' : ms > 90 ? 'bg-warn' : 'bg-accent';
                  return (
                    <div
                      key={idx}
                      className="flex-1 flex flex-col items-center justify-end h-full"
                      title={`Gói ${idx + 1}: ${ms} ms`}
                    >
                      <span
                        className={`w-full max-w-[18px] rounded-t-[2px] ${barColor}`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 pt-2 border-t border-line flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-muted">
                <span>Min {probeStats.min}ms</span>
                <span>TB {formatNumber(probeStats.avg, 1)}ms</span>
                <span>Max {probeStats.max}ms</span>
              </div>
            </div>

            {/* #26 Live-Feed Top-Insert Slide: recent probe runs */}
            <div className="space-y-1">
              {probeHistory.map((item) => (
                <div
                  key={item.id}
                  className="feed-insert flex items-center justify-between text-[11px] font-mono tabular-nums px-2 py-1 rounded bg-inset/60 border border-line/70 text-ink-muted"
                >
                  <span>
                    <span className="text-accent-bright font-medium">{item.code}</span> · TB {formatNumber(item.avg, 1)}ms
                  </span>
                  <span className="text-ink-subtle">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'threshold' && (
          <div className="space-y-4 reveal-fade">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="cpu-threshold" className="text-ink-muted">
                  Ngưỡng cảnh báo CPU
                </label>
                <span className="font-mono font-semibold text-ink tabular-nums">
                  {cpuThreshold}%
                </span>
              </div>
              <input
                id="cpu-threshold"
                type="range"
                min={50}
                max={95}
                step={1}
                value={cpuThreshold}
                onChange={(e) => onCpuThresholdChange(Number(e.target.value))}
                className="pg-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="p95-threshold" className="text-ink-muted">
                  Ngưỡng cảnh báo P95
                </label>
                <span className="font-mono font-semibold text-ink tabular-nums">
                  {p95Threshold} ms
                </span>
              </div>
              <input
                id="p95-threshold"
                type="range"
                min={60}
                max={320}
                step={5}
                value={p95Threshold}
                onChange={(e) => onP95ThresholdChange(Number(e.target.value))}
                className="pg-slider"
              />
            </div>

            <div className="pt-3 border-t border-line grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
              <div className="rounded bg-inset px-2.5 py-2 border border-line">
                <div className="text-[11px] font-sans text-ink-subtle">Ổn định</div>
                <div className="text-ok font-semibold mt-0.5">{thresholdCounts.ok}</div>
              </div>
              <div className="rounded bg-inset px-2.5 py-2 border border-line">
                <div className="text-[11px] font-sans text-ink-subtle">Cảnh báo</div>
                <div className="text-warn font-semibold mt-0.5">{thresholdCounts.warn}</div>
              </div>
              <div className="rounded bg-inset px-2.5 py-2 border border-line">
                <div className="text-[11px] font-sans text-ink-subtle">Quá tải</div>
                <div className="text-bad font-semibold mt-0.5">{thresholdCounts.bad}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'triage' && (
          <div className="space-y-2.5 reveal-fade">
            <div className="flex items-center justify-between text-xs text-ink-muted pb-1 border-b border-line">
              <span>Tiến độ xử lý sự cố</span>
              <span className="font-mono tabular-nums text-ink">
                {doneCount}/{totalTasks}
              </span>
            </div>

            <div className="space-y-2">
              {triageGroups.map((grp) => {
                const isOpen = !!openGroups[grp.id];
                const grpDone = grp.tasks.filter((t) => t.done).length;
                return (
                  <div key={grp.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenGroups((prev) => ({ ...prev, [grp.id]: !prev[grp.id] }))
                      }
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-2 py-1.5 px-1 min-h-[44px] sm:min-h-[32px] rounded text-left hover:bg-elevated/60 transition-colors duration-150 ease-micro"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            grp.severity === 'bad' ? 'bg-bad' : 'bg-warn'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium text-ink leading-[1.4] truncate">
                          {grp.title}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="font-mono text-[11px] tabular-nums text-ink-subtle">
                          {grpDone}/{grp.tasks.length}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-150 ease-micro ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {/* Structural child indentation via Collapsible indent */}
                    <Collapsible open={isOpen} indent className="mt-0.5">
                      <ul className="py-1 space-y-1">
                        {grp.tasks.map((task) => (
                          <li key={task.id}>
                            <button
                              type="button"
                              onClick={() => {
                                onToggleTask(grp.id, task.id);
                                setTriageEvents((prev) => [
                                  {
                                    id: Date.now(),
                                    text: `${task.done ? 'Mở lại' : 'Hoàn tất'} · ${task.nodeRef}`,
                                    time: formatTimeTick(Date.now(), '15m'),
                                  },
                                  ...prev,
                                ].slice(0, 2));
                              }}
                              className="w-full flex items-start gap-2 rounded px-1.5 py-1.5 min-h-[44px] sm:min-h-[28px] text-left hover:bg-elevated/50 transition-colors duration-150 ease-micro"
                            >
                              {task.done ? (
                                <CheckSquare
                                  className="w-4 h-4 text-ok shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square
                                  className="w-4 h-4 text-ink-subtle shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={[
                                  'text-xs leading-[1.45]',
                                  task.done ? 'line-through text-ink-subtle' : 'text-ink-muted',
                                ].join(' ')}
                              >
                                {task.label}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </Collapsible>
                  </div>
                );
              })}
            </div>

            {/* #26 Live-Feed Top-Insert Slide: latest triage updates */}
            {triageEvents.length > 0 && (
              <div className="pt-2 border-t border-line space-y-1">
                {triageEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="feed-insert flex items-center justify-between text-[11px] font-mono tabular-nums px-2 py-1 rounded bg-inset/60 border border-line/70 text-ink-muted"
                  >
                    <span className="text-ink">{ev.text}</span>
                    <span className="text-ink-subtle">{ev.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
