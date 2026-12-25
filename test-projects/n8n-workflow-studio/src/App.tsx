import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { ConsoleTab, ExecutionConsole } from './components/ExecutionConsole';
import { NodeConfigModal } from './components/NodeConfigModal';
import { MobilePaletteSheet, NodePaletteSidebar } from './components/NodePalette';
import { TopToolbar } from './components/TopToolbar';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import {
  ButtonActionState,
  TableImportModal,
  ToastItem,
  ToastStack,
} from './components/ui';
import { INITIAL_RUNS } from './data/runs';
import { INITIAL_SCENARIOS } from './data/workflows';
import {
  AppViewState,
  ExecutionLogEntry,
  ExecutionRunRecord,
  OutputPort,
  PaletteItem,
  SimulationMode,
  WorkflowEdge,
  WorkflowNode,
  WorkflowScenario,
} from './types/workflow';
import {
  autoLayoutDAG,
  executeNodeScript,
  findOpenNodePosition,
  topoSortNodes,
} from './utils/dag';

function cloneScenarios(list: WorkflowScenario[]): WorkflowScenario[] {
  return JSON.parse(JSON.stringify(list)) as WorkflowScenario[];
}

function nowTimeStr(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export default function App() {
  const [scenarios, setScenarios] = useState<WorkflowScenario[]>(() =>
    cloneScenarios(INITIAL_SCENARIOS)
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string>(INITIAL_SCENARIOS[0].id);
  const [viewState, setViewState] = useState<AppViewState>('populated');
  const [simulationMode, setSimulationMode] = useState<SimulationMode>('normal');
  const [runState, setRunState] = useState<ButtonActionState>('idle');

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Start console collapsed on mobile (< 1024px) so canvas stays spacious on 375×812
  const [consoleExpanded, setConsoleExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('logs');
  const [logs, setLogs] = useState<ExecutionLogEntry[]>([]);
  const [runs, setRuns] = useState<ExecutionRunRecord[]>(INITIAL_RUNS);
  const [activeRunId, setActiveRunId] = useState<string>('RUN-2612-409');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [fitSignal, setFitSignal] = useState(0);

  const runTimersRef = useRef<number[]>([]);

  const clearRunTimers = () => {
    runTimersRef.current.forEach((t) => window.clearTimeout(t));
    runTimersRef.current = [];
  };

  useEffect(() => () => clearRunTimers(), []);

  // Global Ctrl/Cmd+K shortcut for #29 Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeScenarioId) ?? scenarios[0],
    [scenarios, activeScenarioId]
  );

  const isLocked = viewState === 'locked';

  const selectedNode = useMemo(
    () => activeScenario.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [activeScenario.nodes, selectedNodeId]
  );

  const editingNode = useMemo(
    () => activeScenario.nodes.find((n) => n.id === editingNodeId) ?? null,
    [activeScenario.nodes, editingNodeId]
  );

  const hasFailedNode = useMemo(
    () => activeScenario.nodes.some((n) => n.status === 'bad'),
    [activeScenario.nodes]
  );

  const updateActiveScenario = useCallback(
    (fn: (sc: WorkflowScenario) => WorkflowScenario) => {
      setScenarios((prev) =>
        prev.map((s) => (s.id === activeScenarioId ? fn(s) : s))
      );
    },
    [activeScenarioId]
  );

  const handleSelectScenario = (id: string) => {
    clearRunTimers();
    setRunState('idle');
    setActiveScenarioId(id);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setEditingNodeId(null);
    setLogs([]);
    setViewState('populated');
    setFitSignal((v) => v + 1);
  };

  const handleMoveNode = useCallback(
    (id: string, x: number, y: number) => {
      updateActiveScenario((sc) => ({
        ...sc,
        nodes: sc.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
      }));
    },
    [updateActiveScenario]
  );

  const handleAutoLayout = () => {
    updateActiveScenario((sc) => ({
      ...sc,
      nodes: autoLayoutDAG(sc.nodes, sc.edges),
    }));
    setFitSignal((v) => v + 1);
  };

  const handleAddNode = (item: PaletteItem) => {
    const id = `${item.kind}-${Date.now().toString(36).slice(-4)}`;
    updateActiveScenario((sc) => {
      const pos = findOpenNodePosition(sc.nodes);
      const next: WorkflowNode = {
        id,
        kind: item.kind,
        category: item.category,
        title: item.title,
        subtitle: item.subtitle,
        x: pos.x,
        y: pos.y,
        endpoint: item.defaultEndpoint,
        code: item.defaultCode,
        conditionField: item.conditionField,
        conditionThreshold: item.conditionThreshold,
        status: 'idle',
      };
      return { ...sc, nodes: [...sc.nodes, next] };
    });
    setSelectedNodeId(id);
    setViewState('populated');
  };

  const handleConnectEdge = useCallback(
    (source: string, sourcePort: OutputPort, target: string) => {
      updateActiveScenario((sc) => {
        const exists = sc.edges.some(
          (e) => e.source === source && e.sourcePort === sourcePort && e.target === target
        );
        if (exists) return sc;
        const newEdge: WorkflowEdge = {
          id: `e-${Date.now().toString(36)}`,
          source,
          sourcePort,
          target,
          status: 'idle',
        };
        return { ...sc, edges: [...sc.edges, newEdge] };
      });
    },
    [updateActiveScenario]
  );

  const handleRemoveEdge = useCallback(
    (edgeId: string) => {
      const removed = activeScenario.edges.find((e) => e.id === edgeId);
      if (!removed) return;
      updateActiveScenario((sc) => ({
        ...sc,
        edges: sc.edges.filter((e) => e.id !== edgeId),
      }));
      pushToast({
        message: 'Đã gỡ dây kết nối.',
        tone: 'undo',
        onUndo: () => {
          updateActiveScenario((sc) => ({
            ...sc,
            edges: sc.edges.some((e) => e.id === removed.id) ? sc.edges : [...sc.edges, removed],
          }));
        },
      });
    },
    [activeScenario.edges, updateActiveScenario, pushToast]
  );

  const handleDeleteNode = (nodeId: string) => {
    const prevNode = activeScenario.nodes.find((n) => n.id === nodeId);
    const prevEdges = activeScenario.edges.filter(
      (e) => e.source === nodeId || e.target === nodeId
    );
    if (!prevNode) return;
    updateActiveScenario((sc) => ({
      ...sc,
      nodes: sc.nodes.filter((n) => n.id !== nodeId),
      edges: sc.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
    }));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
    pushToast({
      message: `Đã xóa node "${prevNode.title}".`,
      tone: 'undo',
      onUndo: () => {
        updateActiveScenario((sc) => ({
          ...sc,
          nodes: [...sc.nodes, prevNode],
          edges: [...sc.edges, ...prevEdges],
        }));
      },
    });
  };

  const handleDuplicateNode = useCallback(
    (nodeId: string) => {
      const src = activeScenario.nodes.find((n) => n.id === nodeId);
      if (!src) return;
      const newId = `${src.kind}-${Date.now().toString(36).slice(-4)}`;
      updateActiveScenario((sc) => {
        const pos = findOpenNodePosition(sc.nodes);
        const clone: WorkflowNode = {
          ...JSON.parse(JSON.stringify(src)),
          id: newId,
          title: `${src.title} (bản sao)`,
          x: pos.x,
          y: pos.y,
          status: 'idle',
          durationMs: undefined,
          itemCount: undefined,
          errorMessage: undefined,
        };
        return { ...sc, nodes: [...sc.nodes, clone] };
      });
      setSelectedNodeId(newId);
    },
    [activeScenario.nodes, updateActiveScenario]
  );

  const handleQuickRunNode = useCallback(
    (
      nodeId: string,
      ok: boolean,
      durationMs: number,
      itemCount: number,
      outputItems?: Record<string, unknown>[],
      errorMessage?: string
    ) => {
      const target = activeScenario.nodes.find((n) => n.id === nodeId);
      updateActiveScenario((sc) => ({
        ...sc,
        nodes: sc.nodes.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                status: ok ? 'ok' : 'bad',
                durationMs,
                itemCount,
                outputItems: outputItems ?? n.outputItems,
                errorMessage: ok ? undefined : errorMessage,
              }
            : n
        ),
      }));
      if (target) {
        const entry: ExecutionLogEntry = {
          id: `log-node-${Date.now().toString(36)}`,
          runId: activeRunId,
          timestamp: nowTimeStr(),
          nodeId,
          nodeTitle: target.title,
          status: ok ? 'ok' : 'bad',
          durationMs,
          itemCount,
          message: ok ? `Chạy riêng thành công (${itemCount} mục).` : errorMessage ?? 'Lỗi thực thi.',
        };
        setLogs((prev) => [entry, ...prev]);
      }
    },
    [activeScenario.nodes, activeRunId, updateActiveScenario]
  );

  const handleSaveNode = (updated: WorkflowNode) => {
    updateActiveScenario((sc) => ({
      ...sc,
      nodes: sc.nodes.map((n) => (n.id === updated.id ? updated : n)),
    }));
  };

  const executeWorkflow = (modeOverride?: SimulationMode) => {
    clearRunTimers();
    const mode = modeOverride ?? simulationMode;
    const scenario = activeScenario;
    const ordered = topoSortNodes(scenario.nodes, scenario.edges);
    if (ordered.length === 0) return;

    const runId = `RUN-2612-${410 + runs.length}`;
    setActiveRunId(runId);
    setRunState('loading');
    setLogs([]);
    setSelectedEdgeId(null);

    // Reset statuses
    updateActiveScenario((sc) => ({
      ...sc,
      nodes: sc.nodes.map((n) => ({ ...n, status: 'idle', errorMessage: undefined })),
      edges: sc.edges.map((e) => ({ ...e, status: 'idle', active: false })),
    }));

    // Track payloads propagating node-to-node
    const nodePayloads = new Map<string, Record<string, unknown>[]>();
    const branchOutputs = new Map<string, { true: Record<string, unknown>[]; false: Record<string, unknown>[] }>();
    let totalDuration = 0;
    let failed = false;
    let failReason = '';
    const stepEntries: ExecutionLogEntry[] = [];

    ordered.forEach((node, stepIdx) => {
      const startDelay = stepIdx * 360;
      const finishDelay = startDelay + 280;

      const tStart = window.setTimeout(() => {
        if (failed) return;
        updateActiveScenario((sc) => ({
          ...sc,
          nodes: sc.nodes.map((n) => (n.id === node.id ? { ...n, status: 'running' } : n)),
          edges: sc.edges.map((e) => ({
            ...e,
            active: e.target === node.id,
          })),
        }));
      }, startDelay);

      const tEnd = window.setTimeout(() => {
        if (failed) return;

        // Gather input from incoming edges
        const incomingEdges = scenario.edges.filter((e) => e.target === node.id);
        let inputItems: Record<string, unknown>[] = [];
        if (incomingEdges.length === 0) {
          inputItems = JSON.parse(JSON.stringify(scenario.seedInput)) as Record<string, unknown>[];
        } else {
          for (const ie of incomingEdges) {
            if (ie.sourcePort === 'true' || ie.sourcePort === 'false') {
              inputItems.push(...(branchOutputs.get(ie.source)?.[ie.sourcePort] ?? []));
            } else {
              inputItems.push(...(nodePayloads.get(ie.source) ?? []));
            }
          }
        }

        let outputItems = inputItems;
        let durationMs = 24 + (stepIdx % 3) * 18;
        let status: WorkflowNode['status'] = 'ok';
        let message = `Xử lý ${inputItems.length} mục thành công.`;

        if (node.kind === 'code' && node.code) {
          const res = executeNodeScript(node.code, inputItems);
          durationMs = res.durationMs;
          if (res.ok) {
            outputItems = res.items;
            message = `Thực thi JS xong (${outputItems.length} mục).`;
          } else {
            status = 'bad';
            message = res.error;
            failed = true;
            failReason = res.error;
          }
        } else if (node.kind === 'if-router') {
          const field = node.conditionField ?? 'netTotalVnd';
          const threshold = node.conditionThreshold ?? 5000000;
          const tList = inputItems.filter((r) => Number(r[field] ?? 0) > threshold);
          const fList = inputItems.filter((r) => Number(r[field] ?? 0) <= threshold);
          branchOutputs.set(node.id, { true: tList, false: fList });
          durationMs = 14;
          message = `True: ${tList.length} · False: ${fList.length} (${field} > ${threshold})`;
        } else if (
          mode === 'fail-branch' &&
          (node.kind === 'alert' || node.kind === 'http' || node.kind === 'postgres') &&
          stepIdx >= 2
        ) {
          status = 'bad';
          durationMs = 420;
          message = 'Timeout 504 từ endpoint đích. Có thể Retry.';
          failed = true;
          failReason = `504 Timeout tại ${node.title}`;
        }

        nodePayloads.set(node.id, outputItems);
        totalDuration += durationMs;

        updateActiveScenario((sc) => ({
          ...sc,
          nodes: sc.nodes.map((n) =>
            n.id === node.id
              ? {
                  ...n,
                  status,
                  durationMs,
                  itemCount: outputItems.length,
                  inputItems,
                  outputItems,
                  errorMessage: status === 'bad' ? message : undefined,
                }
              : n
          ),
          edges: sc.edges.map((e) => {
            if (e.target === node.id) {
              return { ...e, active: false, status: status === 'bad' ? 'bad' : 'ok', lastPayload: inputItems };
            }
            return e;
          }),
        }));

        const logEntry: ExecutionLogEntry = {
          id: `log-${runId}-${stepIdx}`,
          runId,
          timestamp: nowTimeStr(),
          nodeId: node.id,
          nodeTitle: node.title,
          status,
          durationMs,
          itemCount: outputItems.length,
          message,
        };
        stepEntries.unshift(logEntry);
        setLogs([...stepEntries]);

        const isLast = stepIdx === ordered.length - 1 || failed;
        if (isLast) {
          // Stop all active animations immediately on completion -> 0 infiniteAnimations at idle!
          updateActiveScenario((sc) => ({
            ...sc,
            edges: sc.edges.map((e) => ({ ...e, active: false })),
          }));
          setRunState(failed ? 'error' : 'success');
          const resetT = window.setTimeout(() => setRunState('idle'), failed ? 1600 : 1200);
          runTimersRef.current.push(resetT);

          const record: ExecutionRunRecord = {
            id: runId,
            workflowId: scenario.id,
            workflowName: scenario.name,
            trigger: 'Manual Run',
            startedAt: nowTimeStr(),
            durationMs: totalDuration,
            itemCount: scenario.seedInput.length,
            status: failed ? 'bad' : 'ok',
            webhookUrl: scenario.webhookUrl,
            branchSummary: failed ? failReason : `${ordered.length}/${ordered.length} bước ổn định`,
          };
          setRuns((prev) => [record, ...prev]);

          if (failed) {
            pushToast({
              message: `Lỗi chạy: ${failReason}`,
              tone: 'error',
            });
          }
        }
      }, finishDelay);

      runTimersRef.current.push(tStart, tEnd);
    });
  };

  const handleImportRuns = (incoming: ExecutionRunRecord[]) => {
    const prevRuns = runs;
    setRuns((prev) => [...incoming, ...prev]);
    setConsoleTab('runs');
    setConsoleExpanded(true);
    pushToast({
      message: `Đã nhập ${incoming.length} lượt chạy.`,
      tone: 'undo',
      onUndo: () => setRuns(prevRuns),
    });
  };

  const handleImportWorkflow = (payload: {
    name?: string;
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
  }) => {
    const snapshot = activeScenario;
    updateActiveScenario((sc) => ({
      ...sc,
      name: payload.name || sc.name,
      nodes: autoLayoutDAG(payload.nodes, payload.edges),
      edges: payload.edges,
    }));
    setFitSignal((v) => v + 1);
    pushToast({
      message: `Đã nạp ${payload.nodes.length} node vào canvas.`,
      tone: 'undo',
      onUndo: () => {
        updateActiveScenario(() => snapshot);
        setFitSignal((v) => v + 1);
      },
    });
  };

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="coding-terminal"
      className="h-[100dvh] w-full flex flex-col bg-canvas text-ink overflow-x-clip"
    >
      <TopToolbar
        scenarios={scenarios}
        activeScenarioId={activeScenarioId}
        onSelectScenario={handleSelectScenario}
        runState={runState}
        onRunWorkflow={() => executeWorkflow()}
        onRetryFailed={() => {
          setSimulationMode('normal');
          executeWorkflow('normal');
        }}
        hasFailedNode={hasFailedNode}
        onAutoLayout={handleAutoLayout}
        simulationMode={simulationMode}
        onSimulationModeChange={setSimulationMode}
        viewState={viewState}
        onViewStateChange={(st) => {
          clearRunTimers();
          setRunState('idle');
          setViewState(st);
        }}
        onOpenMobilePalette={() => setMobilePaletteOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        isLocked={isLocked}
      />

      <div className="flex-1 flex min-h-0 relative overflow-x-clip">
        <NodePaletteSidebar
          onAddNode={handleAddNode}
          disabled={isLocked || viewState !== 'populated'}
          nodeCount={activeScenario.nodes.length}
        />

        <WorkflowCanvas
          scenarioId={activeScenario.id}
          nodes={activeScenario.nodes}
          edges={activeScenario.edges}
          seedInput={activeScenario.seedInput}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
          viewState={viewState}
          isLocked={isLocked}
          fitSignal={fitSignal}
          onSelectNode={setSelectedNodeId}
          onSelectEdge={setSelectedEdgeId}
          onOpenNodeModal={(id) => setEditingNodeId(id)}
          onMoveNode={handleMoveNode}
          onDuplicateNode={handleDuplicateNode}
          onDeleteNode={handleDeleteNode}
          onQuickRunNode={handleQuickRunNode}
          onConnectEdge={handleConnectEdge}
          onRemoveEdge={handleRemoveEdge}
          onAddFirstNode={() => handleAddNode({
            kind: 'webhook',
            category: 'trigger',
            title: 'Webhook Nhận Đơn',
            subtitle: 'POST /orders',
            defaultEndpoint: 'https://hooks.flowforge.vn/v1/orders/custom',
          })}
          onRestoreSample={() => {
            const fresh = cloneScenarios(INITIAL_SCENARIOS).find((s) => s.id === activeScenarioId);
            if (fresh) updateActiveScenario(() => fresh);
            setViewState('populated');
            setFitSignal((v) => v + 1);
          }}
          onRetryError={() => setViewState('populated')}
          onExitLocked={() => setViewState('populated')}
        />
      </div>

      <ExecutionConsole
        expanded={consoleExpanded}
        onToggleExpanded={() => {
          setConsoleExpanded((v) => !v);
          window.setTimeout(() => setFitSignal((x) => x + 1), 40);
        }}
        activeTab={consoleTab}
        onTabChange={setConsoleTab}
        logs={logs}
        activeRunId={activeRunId}
        scenario={activeScenario}
        selectedNode={selectedNode}
        runs={runs}
        onOpenImport={() => setImportOpen(true)}
        onSelectRunScenario={(wfId) => {
          if (scenarios.some((s) => s.id === wfId)) {
            handleSelectScenario(wfId);
          }
        }}
      />

      <NodeConfigModal
        node={editingNode}
        seedInput={activeScenario.seedInput}
        readOnly={isLocked}
        onClose={() => setEditingNodeId(null)}
        onSave={handleSaveNode}
        onDelete={handleDeleteNode}
      />

      <MobilePaletteSheet
        open={mobilePaletteOpen}
        onClose={() => setMobilePaletteOpen(false)}
        onAddNode={handleAddNode}
        disabled={isLocked}
      />

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        scenarios={scenarios}
        isLocked={isLocked}
        onAddNode={handleAddNode}
        onSelectScenario={handleSelectScenario}
        onRunWorkflow={() => executeWorkflow()}
        onAutoLayout={handleAutoLayout}
      />

      <TableImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportRuns={handleImportRuns}
        onImportWorkflow={handleImportWorkflow}
      />

      <ToastStack items={toasts} onDismiss={dismissToast} />
    </div>
  );
}
