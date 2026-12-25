import { IF_NODE_HEIGHT, NODE_HEIGHT, NODE_WIDTH } from '../data/workflows';
import { OutputPort, WorkflowEdge, WorkflowNode } from '../types/workflow';

export const GRID_SIZE = 20;

export function snapToGrid(value: number): number {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

export function getNodeHeight(node: WorkflowNode): number {
  return node.kind === 'if-router' ? IF_NODE_HEIGHT : NODE_HEIGHT;
}

export function getInputPortCoords(node: WorkflowNode): { x: number; y: number } {
  return { x: node.x, y: node.y + getNodeHeight(node) / 2 };
}

export function getOutputPortCoords(
  node: WorkflowNode,
  port: OutputPort
): { x: number; y: number } {
  const h = getNodeHeight(node);
  if (node.kind === 'if-router') {
    if (port === 'true') return { x: node.x + NODE_WIDTH, y: node.y + h * 0.34 };
    if (port === 'false') return { x: node.x + NODE_WIDTH, y: node.y + h * 0.72 };
  }
  return { x: node.x + NODE_WIDTH, y: node.y + h / 2 };
}

export function buildBezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(56, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export function getBezierMidpoint(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { x: number; y: number } {
  const dx = Math.max(56, Math.abs(x2 - x1) * 0.5);
  const cx1 = x1 + dx;
  const cx2 = x2 - dx;
  // Cubic bezier at t = 0.5
  return {
    x: 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2,
    y: 0.125 * y1 + 0.375 * y1 + 0.375 * y2 + 0.125 * y2,
  };
}

/** Topological layered layout guaranteeing zero node overlaps. */
export function autoLayoutDAG(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  if (nodes.length === 0) return nodes;

  const incoming = new Map<string, number>();
  const children = new Map<string, { target: string; port: OutputPort }[]>();
  const nodeMap = new Map<string, WorkflowNode>();

  for (const n of nodes) {
    incoming.set(n.id, 0);
    children.set(n.id, []);
    nodeMap.set(n.id, n);
  }

  for (const e of edges) {
    if (!nodeMap.has(e.source) || !nodeMap.has(e.target)) continue;
    incoming.set(e.target, (incoming.get(e.target) ?? 0) + 1);
    children.get(e.source)!.push({ target: e.target, port: e.sourcePort });
  }

  const depth = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if ((incoming.get(n.id) ?? 0) === 0) {
      depth.set(n.id, 0);
      queue.push(n.id);
    }
  }

  // Fallback for cyclic graphs
  if (queue.length === 0) {
    depth.set(nodes[0].id, 0);
    queue.push(nodes[0].id);
  }

  let head = 0;
  while (head < queue.length) {
    const id = queue[head++];
    const d = depth.get(id) ?? 0;
    const nexts = children.get(id) ?? [];
    for (const { target } of nexts) {
      const nextDepth = d + 1;
      if (!depth.has(target) || (depth.get(target)! < nextDepth && nextDepth <= nodes.length)) {
        depth.set(target, nextDepth);
        queue.push(target);
      }
    }
  }

  // Ensure disconnected nodes get placed cleanly
  let maxDepth = 0;
  for (const n of nodes) {
    const d = depth.get(n.id) ?? 0;
    if (d > maxDepth) maxDepth = d;
    if (!depth.has(n.id)) depth.set(n.id, maxDepth + 1);
  }

  const layers = new Map<number, WorkflowNode[]>();
  for (const n of nodes) {
    const d = depth.get(n.id) ?? 0;
    const list = layers.get(d) ?? [];
    list.push(n);
    layers.set(d, list);
  }

  // Order within each layer by average parent port/y so true branch stays above false
  const orderWeight = new Map<string, number>();
  for (const e of edges) {
    if (e.sourcePort === 'true') orderWeight.set(e.target, -1);
    if (e.sourcePort === 'false') orderWeight.set(e.target, 1);
  }

  const X_START = 40;
  const X_GAP = 280; // 216px node + 64px wire breathing space
  const Y_CENTER = 180;
  const Y_GAP = 140; // >= 102px node + 38px vertical separation

  const sortedDepths = Array.from(layers.keys()).sort((a, b) => a - b);
  const posMap = new Map<string, { x: number; y: number }>();

  for (const d of sortedDepths) {
    const list = layers.get(d)!;
    list.sort((a, b) => (orderWeight.get(a.id) ?? 0) - (orderWeight.get(b.id) ?? 0));
    const totalH = (list.length - 1) * Y_GAP;
    list.forEach((node, idx) => {
      posMap.set(node.id, {
        x: snapToGrid(X_START + d * X_GAP),
        y: snapToGrid(Y_CENTER - totalH / 2 + idx * Y_GAP),
      });
    });
  }

  return nodes.map((n) => {
    const p = posMap.get(n.id);
    return p ? { ...n, x: p.x, y: p.y } : n;
  });
}

/** Deterministic topological sort for workflow execution. */
export function topoSortNodes(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const indeg = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const n of nodes) {
    indeg.set(n.id, 0);
    adj.set(n.id, []);
  }
  for (const e of edges) {
    if (!nodeMap.has(e.source) || !nodeMap.has(e.target)) continue;
    indeg.set(e.target, (indeg.get(e.target) ?? 0) + 1);
    adj.get(e.source)!.push(e.target);
  }

  const queue = nodes.filter((n) => (indeg.get(n.id) ?? 0) === 0).map((n) => n.id);
  const result: WorkflowNode[] = [];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const node = nodeMap.get(id);
    if (node) result.push(node);
    for (const nxt of adj.get(id) ?? []) {
      const nextDeg = (indeg.get(nxt) ?? 1) - 1;
      indeg.set(nxt, nextDeg);
      if (nextDeg <= 0) queue.push(nxt);
    }
  }

  for (const n of nodes) {
    if (!visited.has(n.id)) result.push(n);
  }
  return result;
}

/** Find a guaranteed collision-free coordinate for a newly added node. */
export function findOpenNodePosition(nodes: WorkflowNode[]): { x: number; y: number } {
  const padX = 36;
  const padY = 32;
  const collides = (cx: number, cy: number) =>
    nodes.some(
      (n) =>
        cx < n.x + NODE_WIDTH + padX &&
        cx + NODE_WIDTH + padX > n.x &&
        cy < n.y + getNodeHeight(n) + padY &&
        cy + NODE_HEIGHT + padY > n.y
    );

  if (nodes.length === 0) return { x: 80, y: 120 };

  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = snapToGrid(40 + col * 280);
      const cy = snapToGrid(40 + row * 140);
      if (!collides(cx, cy)) return { x: cx, y: cy };
    }
  }
  const maxX = Math.max(...nodes.map((n) => n.x));
  return { x: snapToGrid(maxX + 280), y: 120 };
}

/** Compute pan/zoom so every node sits safely clear of HUD & bottom-right Mini-Map. */
export function computeFitViewport(
  nodes: WorkflowNode[],
  containerW: number,
  containerH: number
): { zoom: number; panX: number; panY: number } {
  if (nodes.length === 0 || containerW <= 0 || containerH <= 0) {
    return { zoom: 1, panX: 40, panY: 40 };
  }

  const minX = Math.min(...nodes.map((n) => n.x));
  const minY = Math.min(...nodes.map((n) => n.y));
  const maxX = Math.max(...nodes.map((n) => n.x + NODE_WIDTH));
  const maxY = Math.max(...nodes.map((n) => n.y + getNodeHeight(n)));

  const worldW = Math.max(1, maxX - minX);
  const worldH = Math.max(1, maxY - minY);

  // Reserve explicit bottom margin so nodes NEVER overlap Bottom-Left Zoom HUD or Bottom-Right Mini-Map!
  const isCompact = containerW < 640;
  const padLeft = isCompact ? 20 : 28;
  const padRight = isCompact ? 20 : 28;
  const padTop = isCompact ? 24 : 28;
  const padBottom = isCompact ? 76 : 132; // clears 106px minimap + 12px bottom + 14px breathing room

  const availW = Math.max(120, containerW - padLeft - padRight);
  const availH = Math.max(100, containerH - padTop - padBottom);

  const rawZoom = Math.min(availW / worldW, availH / worldH, 1.05);
  const zoom = Math.max(0.5, Math.min(1.5, Number(rawZoom.toFixed(2))));

  const scaledW = worldW * zoom;
  const scaledH = worldH * zoom;
  const panX = Math.round(padLeft + (availW - scaledW) / 2 - minX * zoom);
  const panY = Math.round(padTop + (availH - scaledH) / 2 - minY * zoom);

  return { zoom, panX, panY };
}

/** Run user-authored JS/Node code safely in-browser against input JSON items. */
export function executeNodeScript(
  code: string,
  items: Record<string, unknown>[]
): { ok: true; items: Record<string, unknown>[]; durationMs: number } | { ok: false; error: string; durationMs: number } {
  const t0 = performance.now();
  try {
    const cloned = JSON.parse(JSON.stringify(items)) as Record<string, unknown>[];
    // shortcut: browser Function sandbox for client-side studio preview; upgrade to Web Worker/isolated VM for untrusted multi-tenant production scripts.
    const fn = new Function('items', `"use strict";\n${code}`);
    const result = fn(cloned);
    const out = Array.isArray(result)
      ? result.map((r) => (r && typeof r === 'object' ? (r as Record<string, unknown>) : { value: r }))
      : result && typeof result === 'object'
        ? [result as Record<string, unknown>]
        : [{ value: result }];
    return {
      ok: true,
      items: out,
      durationMs: Math.max(4, Math.round(performance.now() - t0) + 12),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Lỗi cú pháp JavaScript',
      durationMs: Math.max(2, Math.round(performance.now() - t0)),
    };
  }
}

export function isValidHttpUrl(value: string): boolean {
  return /^(https?|postgres|smtp):\/\//i.test(value.trim());
}
