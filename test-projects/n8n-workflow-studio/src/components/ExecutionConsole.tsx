import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Copy } from 'lucide-react';
import {
  ExecutionLogEntry,
  ExecutionRunRecord,
  WorkflowNode,
  WorkflowScenario,
} from '../types/workflow';
import {
  Button,
  ColumnCopyButton,
  CopyableValue,
  RevealRegion,
  SegmentedTabs,
  StatusBadge,
  TableToolkitBar,
  downloadBlob,
  rowsToCsvUtf8Bom,
  rowsToTsv,
  useInlineActionState,
  useSmoothScroll,
} from './ui';
import { copyTextSafely } from './ui/CopyableValue';

export type ConsoleTab = 'logs' | 'payload' | 'runs';

export interface ExecutionConsoleProps {
  expanded: boolean;
  onToggleExpanded: () => void;
  activeTab: ConsoleTab;
  onTabChange: (tab: ConsoleTab) => void;
  logs: ExecutionLogEntry[];
  activeRunId: string;
  scenario: WorkflowScenario;
  selectedNode: WorkflowNode | null;
  runs: ExecutionRunRecord[];
  onOpenImport: () => void;
  onSelectRunScenario: (workflowId: string) => void;
}

const RUN_STATUS_LABEL: Record<ExecutionRunRecord['status'], string> = {
  ok: 'Ổn định',
  warn: 'Cảnh báo',
  bad: 'Lỗi thực thi',
};

const LOG_STATUS_LABEL: Record<ExecutionLogEntry['status'], string> = {
  idle: 'Chờ chạy',
  running: 'Đang chạy',
  ok: 'Ổn định',
  warn: 'Cảnh báo',
  bad: 'Lỗi thực thi',
  skipped: 'Nhánh phụ',
};

const EXPORT_COLUMNS: { key: keyof ExecutionRunRecord; header: string }[] = [
  { key: 'id', header: 'Mã chạy' },
  { key: 'workflowName', header: 'Workflow' },
  { key: 'trigger', header: 'Kích hoạt' },
  { key: 'startedAt', header: 'Thời gian' },
  { key: 'durationMs', header: 'Thời lượng (ms)' },
  { key: 'itemCount', header: 'Số mục' },
  { key: 'status', header: 'Trạng thái' },
];

export function ExecutionConsole({
  expanded,
  onToggleExpanded,
  activeTab,
  onTabChange,
  logs,
  activeRunId,
  scenario,
  selectedNode,
  runs,
  onOpenImport,
  onSelectRunScenario,
}: ExecutionConsoleProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useSmoothScroll(scrollRef);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClickedIdxRef = useRef<number | null>(null);
  const copyJsonState = useInlineActionState();

  const totalMs = useMemo(
    () => logs.reduce((acc, l) => acc + l.durationMs, 0),
    [logs]
  );

  const inspectedNode = selectedNode ?? scenario.nodes[0] ?? null;
  const inputJson = useMemo(() => {
    const data =
      inspectedNode?.inputItems && inspectedNode.inputItems.length > 0
        ? inspectedNode.inputItems
        : scenario.seedInput;
    return JSON.stringify(data, null, 2);
  }, [inspectedNode, scenario.seedInput]);

  const outputJson = useMemo(() => {
    const data = inspectedNode?.outputItems ?? [];
    return JSON.stringify(data, null, 2);
  }, [inspectedNode]);

  const toggleRow = (id: string, idx: number, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastClickedIdxRef.current !== null) {
        const [a, b] = [lastClickedIdxRef.current, idx].sort((x, y) => x - y);
        for (let i = a; i <= b; i++) {
          if (runs[i]) next.add(runs[i].id);
        }
      } else {
        if (next.has(id)) next.delete(id);
        else next.add(id);
      }
      lastClickedIdxRef.current = idx;
      return next;
    });
  };

  const allSelected = runs.length > 0 && selectedIds.size === runs.length;

  const selectedRows = useMemo(
    () => runs.filter((r) => selectedIds.has(r.id)),
    [runs, selectedIds]
  );

  return (
    <RevealRegion
      direction="from-bottom"
      delayMs={80}
      className={[
        'shrink-0 bg-surface border-t border-line flex flex-col z-20',
        expanded ? 'h-[304px] sm:h-[252px]' : 'h-[52px] sm:h-[44px]',
      ].join(' ')}
    >
      {/* Dock Header Bar */}
      <div className="h-[52px] sm:h-[44px] px-3 flex items-center justify-between gap-2 border-b border-line shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SegmentedTabs<ConsoleTab>
            ariaLabel="Chuyển tab bảng thực thi"
            size="compact"
            value={activeTab}
            onChange={(t) => {
              onTabChange(t);
              if (!expanded) onToggleExpanded();
            }}
            options={[
              { value: 'logs', label: 'Log Thực Thi', shortLabel: 'Log', count: logs.length },
              { value: 'payload', label: 'Payload JSON', shortLabel: 'JSON' },
              { value: 'runs', label: 'Lịch Sử Chạy', shortLabel: 'Lịch sử', count: runs.length },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {logs.length > 0 && (
            <span className="hidden sm:inline font-mono text-xs tabular-nums text-ink-muted whitespace-nowrap">
              {logs.length} bước · {totalMs}ms
            </span>
          )}
          <Button
            size="compact"
            variant="ghost"
            iconOnly
            aria-label={expanded ? 'Thu gọn bảng console' : 'Mở rộng bảng console'}
            icon={expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            onClick={onToggleExpanded}
          />
        </div>
      </div>

      {/* Console Body */}
      {expanded && (
        <div className="flex-1 flex flex-col min-h-0">
          {activeTab === 'runs' && (
            <TableToolkitBar
              selectedCount={selectedIds.size}
              totalCount={runs.length}
              onClearSelection={() => setSelectedIds(new Set())}
              onCopyAllTsv={() => copyTextSafely(rowsToTsv(runs as unknown as Record<string, unknown>[], EXPORT_COLUMNS as unknown as { key: string; header: string }[]))}
              onCopySelectedTsv={() =>
                copyTextSafely(
                  rowsToTsv(selectedRows as unknown as Record<string, unknown>[], EXPORT_COLUMNS as unknown as { key: string; header: string }[])
                )
              }
              onCopyAllJson={() => copyTextSafely(JSON.stringify(runs, null, 2))}
              onExportCsv={() =>
                downloadBlob(
                  'flowforge-execution-runs.csv',
                  rowsToCsvUtf8Bom(runs as unknown as Record<string, unknown>[], EXPORT_COLUMNS as unknown as { key: string; header: string }[]),
                  'text/csv;charset=utf-8'
                )
              }
              onExportWorkflowJson={() =>
                downloadBlob(
                  `${scenario.id}.json`,
                  JSON.stringify(
                    {
                      code: scenario.code,
                      name: scenario.name,
                      webhookUrl: scenario.webhookUrl,
                      nodes: scenario.nodes,
                      edges: scenario.edges,
                    },
                    null,
                    2
                  ),
                  'application/json;charset=utf-8'
                )
              }
              onOpenImport={onOpenImport}
            />
          )}

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overflow-x-auto ff-overscroll-y overscroll-contain ff-scroll"
          >
            {/* Tab 1: Execution Logs — #26 Live-Feed Top-Insert Slide */}
            {activeTab === 'logs' && (
              <div className="divide-y divide-line">
                {logs.length === 0 ? (
                  <div className="px-4 py-8 text-center text-[13px] text-ink-muted">
                    Bấm <span className="font-semibold text-ink">Chạy kịch bản</span> để ghi log từng node.
                  </div>
                ) : (
                  logs.map((entry) => (
                    <div
                      key={entry.id}
                      className="ff-log-insert flex items-center justify-between gap-3 px-3.5 py-2 hover:bg-elevated/60 transition-colors duration-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[11px] tabular-nums text-ink-subtle shrink-0">
                          {entry.timestamp}
                        </span>
                        <span className="text-[12.5px] font-medium text-ink truncate">
                          {entry.nodeTitle}
                        </span>
                        <span className="hidden md:inline text-xs text-ink-muted truncate">
                          {entry.message}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs tabular-nums text-ink-muted">
                          {entry.durationMs}ms · {entry.itemCount} mục
                        </span>
                        <StatusBadge
                          status={entry.status}
                          label={LOG_STATUS_LABEL[entry.status]}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: JSON Input / Output Payload */}
            {activeTab === 'payload' && (
              <div className="p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <span className="text-xs font-semibold text-ink">
                      {inspectedNode ? inspectedNode.title : 'Chưa chọn node'}
                    </span>
                    <CopyableValue
                      value={activeRunId}
                      className="text-xs text-ink-subtle"
                    />
                    <CopyableValue
                      value={inspectedNode?.endpoint ?? scenario.webhookUrl}
                      className="hidden sm:inline-flex text-xs text-ink-subtle max-w-[260px]"
                    />
                  </div>
                  <Button
                    size="compact"
                    variant="secondary"
                    icon={<Copy className="w-3.5 h-3.5" />}
                    actionState={copyJsonState.state}
                    onClick={async () =>
                      copyJsonState.flash(
                        (await copyTextSafely(outputJson === '[]' ? inputJson : outputJson))
                          ? 'success'
                          : 'error'
                      )
                    }
                  >
                    Copy Output
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-line bg-inset overflow-hidden">
                    <div className="px-2.5 py-1.5 border-b border-line text-[11px] font-medium text-ink-muted">
                      Input JSON
                    </div>
                    <pre className="p-2.5 h-[116px] overflow-auto font-mono text-[11px] leading-[1.45] text-ink-muted ff-scroll">
                      {inputJson}
                    </pre>
                  </div>
                  <div className="rounded-lg border border-line bg-inset overflow-hidden">
                    <div className="px-2.5 py-1.5 border-b border-line text-[11px] font-medium text-ink-muted">
                      Output JSON
                    </div>
                    <pre className="p-2.5 h-[116px] overflow-auto font-mono text-[11px] leading-[1.45] text-ink ff-scroll">
                      {outputJson === '[]' ? '// Chưa thực thi node này' : outputJson}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Execution Runs Table (Desktop sticky table + Mobile stacked cards) */}
            {activeTab === 'runs' && (
              <>
                <div className="hidden md:block">
                  <table className="w-full border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-10 bg-surface border-b border-line ff-sticky-head">
                      <tr>
                        <th className="w-10 px-3 py-2 text-left bg-surface">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            aria-label="Chọn tất cả lượt chạy"
                            onChange={(e) => {
                              if (e.target.checked) setSelectedIds(new Set(runs.map((r) => r.id)));
                              else setSelectedIds(new Set());
                            }}
                            className="w-4 h-4 accent-[#F97316] rounded cursor-pointer"
                          />
                        </th>
                        <th className="sticky left-0 z-20 bg-surface px-3 py-2 text-left font-medium text-ink-muted whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <span>Mã chạy</span>
                            <ColumnCopyButton
                              label="Mã chạy"
                              values={runs.map((r) => r.id)}
                            />
                          </span>
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-ink-muted whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <span>Kích hoạt</span>
                            <ColumnCopyButton
                              label="Kích hoạt"
                              values={runs.map((r) => `${r.trigger} ${r.startedAt}`)}
                            />
                          </span>
                        </th>
                        <th className="px-3 py-2 text-right font-medium text-ink-muted whitespace-nowrap">
                          <span className="inline-flex items-center justify-end gap-1">
                            <ColumnCopyButton
                              label="Thời lượng"
                              values={runs.map((r) => `${r.durationMs}ms`)}
                            />
                            <span>Thời lượng</span>
                          </span>
                        </th>
                        <th className="px-3 py-2 text-right font-medium text-ink-muted whitespace-nowrap">
                          Số mục
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-ink-muted whitespace-nowrap">
                          Trạng thái
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {runs.map((run, idx) => {
                        const checked = selectedIds.has(run.id);
                        return (
                          <tr
                            key={run.id}
                            onClick={() => onSelectRunScenario(run.workflowId)}
                            className={[
                              'cursor-pointer transition-colors duration-100',
                              checked ? 'bg-accent/10' : 'hover:bg-elevated/60',
                            ].join(' ')}
                          >
                            <td
                              className="px-3 py-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRow(run.id, idx, e.shiftKey);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {}}
                                aria-label={`Chọn ${run.id}`}
                                className="w-4 h-4 accent-[#F97316] rounded cursor-pointer"
                              />
                            </td>
                            <td
                              className={[
                                'sticky left-0 z-[5] px-3 py-2 whitespace-nowrap',
                                checked ? 'bg-[#221a15]' : 'bg-surface',
                              ].join(' ')}
                            >
                              <div className="flex flex-col">
                                <CopyableValue
                                  value={run.id}
                                  className="text-ink font-medium"
                                />
                                <span className="text-[11px] text-ink-subtle truncate max-w-[260px]">
                                  {run.workflowName}
                                </span>
                              </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <div className="text-ink">{run.trigger}</div>
                              <div className="font-mono text-[11px] text-ink-subtle">
                                {run.startedAt} · {run.branchSummary}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-ink whitespace-nowrap">
                              {run.durationMs} ms
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-ink whitespace-nowrap">
                              {run.itemCount}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <StatusBadge
                                status={run.status}
                                label={RUN_STATUS_LABEL[run.status]}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="md:hidden divide-y divide-line">
                  {runs.map((run) => (
                    <button
                      key={run.id}
                      type="button"
                      onClick={() => onSelectRunScenario(run.workflowId)}
                      className="w-full px-3 py-2.5 text-left hover:bg-elevated/60 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-medium text-ink truncate">
                          {run.id}
                        </div>
                        <div className="text-[11.5px] text-ink-muted truncate">
                          {run.workflowName}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-ink-subtle">
                          {run.startedAt} · {run.durationMs}ms · {run.itemCount} mục
                        </div>
                      </div>
                      <StatusBadge
                        status={run.status}
                        label={RUN_STATUS_LABEL[run.status]}
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </RevealRegion>
  );
}
