import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Maximize2, Minus, Play, Plus, Settings2, Trash2, Unlink, X } from 'lucide-react';
import { NODE_WIDTH } from '../data/workflows';
import { AppViewState, OutputPort, WorkflowEdge, WorkflowNode } from '../types/workflow';
import {
  buildBezierPath,
  computeFitViewport,
  executeNodeScript,
  getBezierMidpoint,
  getInputPortCoords,
  getNodeHeight,
  getOutputPortCoords,
  snapToGrid,
} from '../utils/dag';
import { CATEGORY_STRIP_COLOR, NodeKindIcon } from './nodeIcons';
import {
  Button,
  CanvasSkeleton,
  CopyableValue,
  EmptyCanvasPanel,
  ErrorCanvasPanel,
  RevealRegion,
  RoleLockedPanel,
  useInlineActionState,
} from './ui';
import { copyTextSafely } from './ui/CopyableValue';

export interface WorkflowCanvasProps {
  scenarioId: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  seedInput: Record<string, unknown>[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  viewState: AppViewState;
  isLocked: boolean;
  fitSignal: number;
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
  onOpenNodeModal: (id: string) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
  onDuplicateNode: (id: string) => void;
  onDeleteNode: (id: string) => void;
  onQuickRunNode: (id: string, ok: boolean, ms: number, count: number, out?: Record<string, unknown>[], err?: string) => void;
  onConnectEdge: (source: string, sourcePort: OutputPort, target: string) => void;
  onRemoveEdge: (edgeId: string) => void;
  onAddFirstNode: () => void;
  onRestoreSample: () => void;
  onRetryError: () => void;
  onExitLocked: () => void;
}

const STATUS_META: Record<
  WorkflowNode['status'],
  { label: string; dot: string; border: string; text: string }
> = {
  idle: { label: 'Chờ chạy', dot: 'bg-ink-subtle', border: 'border-line', text: 'text-ink-subtle' },
  running: { label: 'Đang chạy', dot: 'bg-warn', border: 'border-warn', text: 'text-warn' },
  ok: { label: 'Ổn định', dot: 'bg-ok', border: 'border-ok/60', text: 'text-ok' },
  warn: { label: 'Cảnh báo', dot: 'bg-warn', border: 'border-warn/65', text: 'text-warn' },
  bad: { label: 'Lỗi thực thi', dot: 'bg-bad', border: 'border-bad/75', text: 'text-bad' },
  skipped: { label: 'Nhánh phụ', dot: 'bg-ink-subtle', border: 'border-line', text: 'text-ink-subtle' },
};

const EDGE_COLOR: Record<NonNullable<WorkflowEdge['status']>, string> = {
  idle: '#384452',
  ok: '#34D399',
  warn: '#FBBF24',
  bad: '#F87171',
  skipped: '#27303A',
};

export function WorkflowCanvas({
  scenarioId,
  nodes,
  edges,
  seedInput,
  selectedNodeId,
  selectedEdgeId,
  viewState,
  isLocked,
  fitSignal,
  onSelectNode,
  onSelectEdge,
  onOpenNodeModal,
  onMoveNode,
  onDuplicateNode,
  onDeleteNode,
  onQuickRunNode,
  onConnectEdge,
  onRemoveEdge,
  onAddFirstNode,
  onRestoreSample,
  onRetryError,
  onExitLocked,
}: WorkflowCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1100, h: 520 });
  const [zoom, setZoom] = useState(0.8);
  const [pan, setPan] = useState({ x: 32, y: 40 });

  const [dragNode, setDragNode] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    dx: number;
    dy: number;
  } | null>(null);

  const [panDrag, setPanDrag] = useState<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [wireDraft, setWireDraft] = useState<{
    source: string;
    sourcePort: OutputPort;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const copyEdgeState = useInlineActionState();
  const quickRunState = useInlineActionState();

  const fitView = useCallback(() => {
    const el = containerRef.current;
    const w = el ? el.clientWidth : size.w;
    const h = el ? el.clientHeight : size.h;
    if (w <= 0 || h <= 0) return;
    const fitted = computeFitViewport(nodes, w, h);
    setZoom(fitted.zoom);
    setPan({ x: fitted.panX, y: fitted.panY });
    setSize({ w, h });
  }, [nodes, size.w, size.h]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setSize({ w: rect.width, h: rect.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-fit when switching scenario, triggering Auto-Layout, or pressing Fit View
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const el = containerRef.current;
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
      const fitted = computeFitViewport(nodes, el.clientWidth, el.clientHeight);
      setZoom(fitted.zoom);
      setPan({ x: fitted.panX, y: fitted.panY });
    });
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioId, fitSignal]);

  // Escape dismisses edge popover / draft wire
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWireDraft(null);
        onSelectEdge(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSelectEdge]);

  const toWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan.x, pan.y, zoom]
  );

  // Global pointer tracking for smooth drag / pan / wiring
  useEffect(() => {
    if (!dragNode && !panDrag && !wireDraft) return;

    const onMove = (e: PointerEvent) => {
      if (dragNode) {
        setDragNode((prev) =>
          prev
            ? {
                ...prev,
                dx: (e.clientX - prev.startX) / zoom,
                dy: (e.clientY - prev.startY) / zoom,
              }
            : null
        );
      } else if (panDrag) {
        setPan({
          x: panDrag.origX + (e.clientX - panDrag.startX),
          y: panDrag.origY + (e.clientY - panDrag.startY),
        });
      } else if (wireDraft) {
        const pt = toWorld(e.clientX, e.clientY);
        setWireDraft((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
      }
    };

    const onUp = (e: PointerEvent) => {
      if (dragNode) {
        const nx = snapToGrid(dragNode.origX + (e.clientX - dragNode.startX) / zoom);
        const ny = snapToGrid(dragNode.origY + (e.clientY - dragNode.startY) / zoom);
        onMoveNode(dragNode.id, nx, ny);
        setDragNode(null);
      }
      if (panDrag) setPanDrag(null);
      if (wireDraft) {
        const targetEl = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const portEl = targetEl?.closest('[data-port-in]') as HTMLElement | null;
        const targetNodeId = portEl?.getAttribute('data-port-in');
        if (targetNodeId && targetNodeId !== wireDraft.source) {
          onConnectEdge(wireDraft.source, wireDraft.sourcePort, targetNodeId);
        }
        setWireDraft(null);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragNode, panDrag, wireDraft, zoom, toWorld, onMoveNode, onConnectEdge]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewState !== 'populated') return;
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= 4) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.08 : 0.92;
      const nextZoom = Math.max(0.5, Math.min(1.5, Number((zoom * factor).toFixed(2))));
      if (nextZoom === zoom) return;
      const wx = (mx - pan.x) / zoom;
      const wy = (my - pan.y) / zoom;
      setZoom(nextZoom);
      setPan({ x: Math.round(mx - wx * nextZoom), y: Math.round(my - wy * nextZoom) });
    }
  };

  const renderNodes = useMemo(() => {
    if (!dragNode) return nodes;
    return nodes.map((n) =>
      n.id === dragNode.id
        ? { ...n, x: dragNode.origX + dragNode.dx, y: dragNode.origY + dragNode.dy }
        : n
    );
  }, [nodes, dragNode]);

  const nodeMap = useMemo(() => new Map(renderNodes.map((n) => [n.id, n])), [renderNodes]);

  const selectedEdge = useMemo(
    () => edges.find((e) => e.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId]
  );

  const selectedNode = useMemo(
    () => (selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null),
    [nodeMap, selectedNodeId]
  );

  // #45 Selection Floating Toolbar position anchored above selected node (flips below if near top)
  const selectionBarPos = useMemo(() => {
    if (!selectedNode || selectedEdge || dragNode || viewState !== 'populated' || isLocked) {
      return null;
    }
    const barW = 296;
    const barH = size.w < 640 ? 48 : 42;
    const h = getNodeHeight(selectedNode);
    const screenLeft = selectedNode.x * zoom + pan.x;
    const screenTop = selectedNode.y * zoom + pan.y;
    const screenBottom = (selectedNode.y + h) * zoom + pan.y;
    const screenCenterX = screenLeft + (NODE_WIDTH * zoom) / 2;

    const minTop = 8;
    const maxBottom = size.h - (size.w < 640 ? 68 : 124); // clear Zoom HUD & Mini-Map
    let flipBelow = false;
    let top = screenTop - barH - 10;
    if (top < minTop) {
      const belowTop = screenBottom + 10;
      if (belowTop + barH <= maxBottom) {
        top = belowTop;
        flipBelow = true;
      } else {
        top = minTop;
      }
    }
    const left = Math.max(10, Math.min(size.w - barW - 10, screenCenterX - barW / 2));
    return { left: Math.round(left), top: Math.round(top), flipBelow };
  }, [selectedNode, selectedEdge, dragNode, viewState, isLocked, zoom, pan.x, pan.y, size.w, size.h]);

  const handleQuickRun = () => {
    if (!selectedNode) return;
    quickRunState.setState('loading');
    const payload =
      selectedNode.inputItems && selectedNode.inputItems.length > 0
        ? selectedNode.inputItems
        : seedInput;

    window.setTimeout(() => {
      if (selectedNode.kind === 'code' && selectedNode.code) {
        const res = executeNodeScript(selectedNode.code, payload);
        if (res.ok) {
          onQuickRunNode(selectedNode.id, true, res.durationMs, res.items.length, res.items);
          quickRunState.flash('success');
        } else {
          onQuickRunNode(selectedNode.id, false, res.durationMs, 0, undefined, res.error);
          quickRunState.flash('error');
        }
      } else {
        const out = payload.map((item) => ({ ...item, _node: selectedNode.title, _ok: true }));
        onQuickRunNode(selectedNode.id, true, 18, out.length, out);
        quickRunState.flash('success');
      }
    }, 220);
  };

  const selectedEdgePos = useMemo(() => {
    if (!selectedEdge) return null;
    const src = nodeMap.get(selectedEdge.source);
    const dst = nodeMap.get(selectedEdge.target);
    if (!src || !dst) return null;
    const p1 = getOutputPortCoords(src, selectedEdge.sourcePort);
    const p2 = getInputPortCoords(dst);
    const mid = getBezierMidpoint(p1.x, p1.y, p2.x, p2.y);
    const sx = mid.x * zoom + pan.x;
    const sy = mid.y * zoom + pan.y;
    const popW = 296;
    const popH = 220;
    const left = Math.max(12, Math.min(size.w - popW - 12, sx - popW / 2));
    const top = Math.max(12, Math.min(size.h - popH - 12, sy - popH - 16));
    return { left, top, src, dst };
  }, [selectedEdge, nodeMap, zoom, pan.x, pan.y, size.w, size.h]);

  const worldBounds = useMemo(() => {
    if (renderNodes.length === 0) {
      return { minX: 0, minY: 0, w: 1200, h: 420 };
    }
    const minX = Math.min(...renderNodes.map((n) => n.x)) - 60;
    const minY = Math.min(...renderNodes.map((n) => n.y)) - 60;
    const maxX = Math.max(...renderNodes.map((n) => n.x + NODE_WIDTH)) + 60;
    const maxY = Math.max(...renderNodes.map((n) => n.y + getNodeHeight(n))) + 60;
    return {
      minX,
      minY,
      w: Math.max(400, maxX - minX),
      h: Math.max(240, maxY - minY),
    };
  }, [renderNodes]);

  const handleMinimapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const targetWx = worldBounds.minX + rx * worldBounds.w;
    const targetWy = worldBounds.minY + ry * worldBounds.h;
    setPan({
      x: Math.round(size.w / 2 - targetWx * zoom),
      y: Math.round((size.h - 100) / 2 - targetWy * zoom),
    });
  };

  const adjustZoom = (delta: number) => {
    const nextZoom = Math.max(0.5, Math.min(1.5, Number((zoom + delta).toFixed(2))));
    const cx = size.w / 2;
    const cy = (size.h - 90) / 2;
    const wx = (cx - pan.x) / zoom;
    const wy = (cy - pan.y) / zoom;
    setZoom(nextZoom);
    setPan({ x: Math.round(cx - wx * nextZoom), y: Math.round(cy - wy * nextZoom) });
  };

  const edgePayload = useMemo(() => {
    if (!selectedEdge) return [];
    if (selectedEdge.lastPayload && selectedEdge.lastPayload.length > 0) {
      return selectedEdge.lastPayload;
    }
    const src = nodeMap.get(selectedEdge.source);
    return src?.outputItems && src.outputItems.length > 0 ? src.outputItems : seedInput;
  }, [selectedEdge, nodeMap, seedInput]);

  return (
    <RevealRegion
      direction="from-right"
      delayMs={60}
      ref={containerRef}
      data-lenis-prevent=""
      onWheel={handleWheel}
      onPointerDown={(e) => {
        if (viewState !== 'populated') return;
        const target = e.target as HTMLElement;
        if (
          target.closest('[data-node]') ||
          target.closest('[data-hud]') ||
          target.closest('[data-minimap]') ||
          target.closest('[data-popover]') ||
          target.closest('[data-edge-hit]')
        ) {
          return;
        }
        onSelectNode(null);
        onSelectEdge(null);
        setPanDrag({ startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y });
      }}
      className={[
        'relative flex-1 min-w-0 min-h-0 overflow-hidden ff-dot-grid select-none',
        panDrag ? 'cursor-grabbing' : 'cursor-grab',
      ].join(' ')}
      style={{
        backgroundPosition: `${pan.x % 20}px ${pan.y % 20}px`,
      }}
      aria-label="Không gian thiết kế workflow"
    >
      {viewState === 'loading' && <CanvasSkeleton />}

      {viewState === 'empty' && (
        <EmptyCanvasPanel onAddNode={onAddFirstNode} onRestore={onRestoreSample} />
      )}

      {viewState === 'error' && (
        <ErrorCanvasPanel
          message="Không nhận phản hồi từ Worker Pool. Bố cục nháp vẫn được giữ nguyên."
          onRetry={onRetryError}
        />
      )}

      {viewState === 'locked' && <RoleLockedPanel onExitLocked={onExitLocked} />}

      {viewState === 'populated' && (
        <>
          {/* Transformed World Layer */}
          <div
            className="absolute inset-0 origin-top-left pointer-events-none"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          >
            {/* Bezier Connections SVG */}
            <svg
              className="absolute top-0 left-0 overflow-visible pointer-events-none"
              width="1"
              height="1"
              aria-hidden="true"
            >
              {edges.map((edge) => {
                const src = nodeMap.get(edge.source);
                const dst = nodeMap.get(edge.target);
                if (!src || !dst) return null;
                const p1 = getOutputPortCoords(src, edge.sourcePort);
                const p2 = getInputPortCoords(dst);
                const d = buildBezierPath(p1.x, p1.y, p2.x, p2.y);
                const isSelected = edge.id === selectedEdgeId;
                const color = isSelected
                  ? '#F97316'
                  : EDGE_COLOR[edge.status ?? 'idle'];
                return (
                  <g key={edge.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={color}
                      strokeWidth={isSelected ? 3 : 2}
                      strokeLinecap="round"
                    />
                    {edge.active && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth={2.75}
                        strokeLinecap="round"
                        className="edge-flow-active"
                      />
                    )}
                    <path
                      data-edge-hit=""
                      d={d}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                      style={{ pointerEvents: 'stroke' }}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEdge(edge.id === selectedEdgeId ? null : edge.id);
                      }}
                    />
                  </g>
                );
              })}

              {wireDraft && (
                <path
                  d={buildBezierPath(wireDraft.x1, wireDraft.y1, wireDraft.x2, wireDraft.y2)}
                  fill="none"
                  stroke="#F97316"
                  strokeWidth={2.25}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              )}
            </svg>

            {/* Workflow Nodes (GPU translate3d only) */}
            {renderNodes.map((node) => {
              const h = getNodeHeight(node);
              const meta = STATUS_META[node.status];
              const isSelected = selectedNodeId === node.id;
              const isIf = node.kind === 'if-router';

              return (
                <div
                  key={node.id}
                  data-node={node.id}
                  style={{
                    width: `${NODE_WIDTH}px`,
                    height: `${h}px`,
                    transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                  }}
                  onPointerDown={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest('[data-port]') || target.closest('button')) return;
                    e.stopPropagation();
                    onSelectNode(node.id);
                    onSelectEdge(null);
                    if (isLocked) return;
                    setDragNode({
                      id: node.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: node.x,
                      origY: node.y,
                      dx: 0,
                      dy: 0,
                    });
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onOpenNodeModal(node.id);
                  }}
                  className={[
                    'pointer-events-auto absolute top-0 left-0 rounded-lg bg-surface border',
                    'flex flex-col cursor-pointer transition-colors duration-150 ease-micro',
                    isSelected ? 'border-accent shadow-popover z-10' : `${meta.border} hover:border-line-strong`,
                  ].join(' ')}
                >
                  {/* Top 2px category indicator */}
                  <div
                    className={[
                      'h-[2px] w-full rounded-t-[7px] shrink-0',
                      node.status === 'ok'
                        ? 'bg-ok'
                        : node.status === 'bad'
                          ? 'bg-bad'
                          : node.status === 'running'
                            ? 'bg-warn'
                            : CATEGORY_STRIP_COLOR[node.category],
                    ].join(' ')}
                  />

                  <div className="flex-1 px-3 py-2 flex flex-col justify-between min-h-0">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <NodeKindIcon
                          kind={node.kind}
                          className="w-4 h-4 text-ink-muted shrink-0"
                        />
                        <span className="text-[12.5px] font-semibold text-ink leading-[1.35] truncate">
                          {node.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectNode(node.id);
                          onOpenNodeModal(node.id);
                        }}
                        aria-label={`Cấu hình ${node.title}`}
                        title="Cấu hình node"
                        className="inline-flex items-center justify-center w-6 h-6 -mr-1 -mt-0.5 rounded text-ink-subtle hover:text-ink hover:bg-elevated transition-colors duration-150 shrink-0"
                      >
                        <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="font-mono text-[10.5px] text-ink-subtle leading-[1.4] truncate">
                        {node.subtitle}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums leading-[1.4] shrink-0 ${meta.text}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                        <span>
                          {node.status === 'ok' && node.durationMs !== undefined
                            ? `${node.durationMs}ms · ${node.itemCount ?? 0}`
                            : meta.label}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Input Port (left) */}
                  <button
                    type="button"
                    data-port="in"
                    data-port-in={node.id}
                    aria-label={`Cổng vào ${node.title}`}
                    className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] rounded-full bg-surface border-2 border-line-strong hover:border-accent transition-colors duration-150"
                  />

                  {/* Output Port(s) (right) */}
                  {isIf ? (
                    <>
                      <button
                        type="button"
                        data-port="true"
                        aria-label={`Nhánh True của ${node.title}`}
                        title="Nhánh True"
                        onPointerDown={(e) => {
                          if (isLocked) return;
                          e.stopPropagation();
                          const p = getOutputPortCoords(node, 'true');
                          setWireDraft({ source: node.id, sourcePort: 'true', x1: p.x, y1: p.y, x2: p.x + 40, y2: p.y });
                        }}
                        className="absolute -right-[7px] w-[14px] h-[14px] rounded-full bg-surface border-2 border-ok hover:bg-ok transition-colors duration-150"
                        style={{ top: `${Math.round(h * 0.34) - 7}px` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 font-mono text-[9.5px] font-semibold text-ok pointer-events-none leading-none"
                        style={{ top: `${Math.round(h * 0.34) - 4}px` }}
                      >
                        T
                      </span>
                      <button
                        type="button"
                        data-port="false"
                        aria-label={`Nhánh False của ${node.title}`}
                        title="Nhánh False"
                        onPointerDown={(e) => {
                          if (isLocked) return;
                          e.stopPropagation();
                          const p = getOutputPortCoords(node, 'false');
                          setWireDraft({ source: node.id, sourcePort: 'false', x1: p.x, y1: p.y, x2: p.x + 40, y2: p.y });
                        }}
                        className="absolute -right-[7px] w-[14px] h-[14px] rounded-full bg-surface border-2 border-warn hover:bg-warn transition-colors duration-150"
                        style={{ top: `${Math.round(h * 0.72) - 7}px` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 font-mono text-[9.5px] font-semibold text-warn pointer-events-none leading-none"
                        style={{ top: `${Math.round(h * 0.72) - 4}px` }}
                      >
                        F
                      </span>
                    </>
                  ) : (
                    <button
                      type="button"
                      data-port="out"
                      aria-label={`Cổng ra ${node.title}`}
                      title="Kéo để nối dây"
                      onPointerDown={(e) => {
                        if (isLocked) return;
                        e.stopPropagation();
                        const p = getOutputPortCoords(node, 'out');
                        setWireDraft({ source: node.id, sourcePort: 'out', x1: p.x, y1: p.y, x2: p.x + 40, y2: p.y });
                      }}
                      className="absolute -right-[7px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] rounded-full bg-surface border-2 border-line-strong hover:border-accent hover:bg-accent transition-colors duration-150"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* #45 Selection Floating Toolbar Fade-Pop anchored above selected node */}
          {selectedNode && selectionBarPos && (
            <div
              data-floating=""
              data-flip={selectionBarPos.flipBelow ? 'below' : 'above'}
              style={{ left: `${selectionBarPos.left}px`, top: `${selectionBarPos.top}px` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="ff-selection-toolbar absolute z-30 flex items-center gap-1 rounded-lg bg-elevated border border-line-strong shadow-floatbar p-1"
            >
              <Button
                size="compact"
                variant="ghost"
                icon={<Play className="w-3.5 h-3.5 text-ok fill-current" />}
                actionState={quickRunState.state}
                onClick={handleQuickRun}
                title="Chạy riêng node này"
              >
                Chạy
              </Button>
              <Button
                size="compact"
                variant="ghost"
                icon={<Settings2 className="w-3.5 h-3.5" />}
                onClick={() => onOpenNodeModal(selectedNode.id)}
                title="Sửa cấu hình hoặc script"
              >
                Sửa
              </Button>
              <Button
                size="compact"
                variant="ghost"
                icon={<Copy className="w-3.5 h-3.5" />}
                onClick={() => onDuplicateNode(selectedNode.id)}
                title="Nhân bản node"
              >
                Nhân bản
              </Button>
              <Button
                size="compact"
                variant="danger"
                iconOnly
                aria-label="Xóa node đang chọn"
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => onDeleteNode(selectedNode.id)}
                title="Xóa node"
              />
            </div>
          )}

          {/* Edge Payload Popover */}
          {selectedEdge && selectedEdgePos && (
            <div
              data-popover=""
              style={{ left: `${selectedEdgePos.left}px`, top: `${selectedEdgePos.top}px` }}
              className="absolute z-30 w-[296px] rounded-lg bg-elevated border border-line-strong shadow-popover overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-line">
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-ink truncate leading-[1.35]">
                    {selectedEdgePos.src.title} → {selectedEdgePos.dst.title}
                  </span>
                  <span className="block font-mono text-[10.5px] text-ink-subtle leading-[1.3]">
                    Nhánh: {selectedEdge.sourcePort}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectEdge(null)}
                  aria-label="Đóng popover dây nối"
                  className="inline-flex items-center justify-center w-6 h-6 rounded text-ink-muted hover:text-ink hover:bg-elevated-hover shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="px-3 py-2 space-y-2">
                <div className="flex items-center justify-between">
                  <CopyableValue value={selectedEdge.id} label={`Wire ${selectedEdge.id}`} className="text-[11px] text-ink-subtle" />
                  <span className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {edgePayload.length} mục
                  </span>
                </div>
                <pre className="h-[96px] overflow-auto rounded border border-line bg-inset p-2 font-mono text-[10.5px] leading-[1.45] text-ink-muted ff-scroll">
                  {JSON.stringify(edgePayload, null, 2)}
                </pre>
                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    size="compact"
                    variant="secondary"
                    icon={<Copy className="w-3 h-3" />}
                    actionState={copyEdgeState.state}
                    onClick={async () => {
                      const ok = await copyTextSafely(JSON.stringify(edgePayload, null, 2));
                      copyEdgeState.flash(ok ? 'success' : 'error');
                    }}
                  >
                    Copy JSON
                  </Button>
                  {!isLocked && (
                    <Button
                      size="compact"
                      variant="danger"
                      icon={<Unlink className="w-3 h-3" />}
                      onClick={() => {
                        onRemoveEdge(selectedEdge.id);
                        onSelectEdge(null);
                      }}
                    >
                      Gỡ dây
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bottom-Left Zoom HUD — clear of nodes & minimap */}
          <div
            data-hud=""
            className="absolute left-3 bottom-3 z-20 flex items-center gap-1 rounded-lg bg-surface border border-line p-1 shadow-popover"
          >
            <Button
              size="compact"
              variant="ghost"
              iconOnly
              icon={<Minus className="w-3.5 h-3.5" />}
              aria-label="Thu nhỏ canvas"
              onClick={() => adjustZoom(-0.1)}
            />
            <span className="font-mono text-xs tabular-nums text-ink min-w-[44px] text-center leading-[1.4]">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              size="compact"
              variant="ghost"
              iconOnly
              icon={<Plus className="w-3.5 h-3.5" />}
              aria-label="Phóng to canvas"
              onClick={() => adjustZoom(0.1)}
            />
            <span className="w-px h-5 bg-line mx-0.5" aria-hidden="true" />
            <Button
              size="compact"
              variant="ghost"
              icon={<Maximize2 className="w-3.5 h-3.5" />}
              aria-label="Căn vừa khung nhìn"
              onClick={fitView}
              className="px-2"
            >
              Fit
            </Button>
          </div>

          {/* Bottom-Right Mini-Map (desktop/tablet only so mobile stays clean) */}
          <div
            data-minimap=""
            className="hidden sm:flex flex-col absolute right-3 bottom-3 z-20 w-[168px] h-[106px] rounded-lg bg-surface border border-line overflow-hidden shadow-popover"
          >
            <div className="h-[22px] px-2 flex items-center justify-between border-b border-line bg-inset/70 shrink-0">
              <span className="font-mono text-[10px] text-ink-subtle leading-none">
                Mini-Map
              </span>
              <span className="font-mono text-[10px] tabular-nums text-ink-subtle leading-none">
                {renderNodes.length} node
              </span>
            </div>
            <svg
              className="flex-1 w-full h-full cursor-pointer"
              viewBox={`${worldBounds.minX} ${worldBounds.minY} ${worldBounds.w} ${worldBounds.h}`}
              preserveAspectRatio="xMidYMid meet"
              onClick={handleMinimapClick}
              aria-label="Bản đồ thu nhỏ workflow"
            >
              {edges.map((edge) => {
                const src = nodeMap.get(edge.source);
                const dst = nodeMap.get(edge.target);
                if (!src || !dst) return null;
                const p1 = getOutputPortCoords(src, edge.sourcePort);
                const p2 = getInputPortCoords(dst);
                return (
                  <line
                    key={edge.id}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#384452"
                    strokeWidth={10}
                  />
                );
              })}
              {renderNodes.map((n) => (
                <rect
                  key={n.id}
                  x={n.x}
                  y={n.y}
                  width={NODE_WIDTH}
                  height={getNodeHeight(n)}
                  rx={16}
                  fill={
                    n.status === 'ok'
                      ? '#34D399'
                      : n.status === 'bad'
                        ? '#F87171'
                        : n.status === 'running'
                          ? '#FBBF24'
                          : '#475569'
                  }
                  opacity={selectedNodeId === n.id ? 1 : 0.72}
                />
              ))}
              {/* Viewport frame */}
              <rect
                x={-pan.x / zoom}
                y={-pan.y / zoom}
                width={size.w / zoom}
                height={size.h / zoom}
                fill="none"
                stroke="#F97316"
                strokeWidth={14}
              />
            </svg>
          </div>
        </>
      )}
    </RevealRegion>
  );
}
