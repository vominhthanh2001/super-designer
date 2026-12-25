export type RegionId = 'all' | 'han' | 'dad' | 'sgn' | 'sin' | 'nrt' | 'fra';
export type ConcreteRegionId = Exclude<RegionId, 'all'>;
export type TimeframeId = '15m' | '1h' | '6h' | '24h';
export type NodeStatus = 'ok' | 'warn' | 'bad';
export type ViewState = 'populated' | 'loading' | 'empty' | 'error' | 'locked';
export type ChannelKey = 'rps' | 'p95' | 'cpu' | 'io';

export interface RegionMeta {
  id: ConcreteRegionId;
  code: string;
  name: string;
  country: string;
  zone: string;
  /** Schematic SVG coordinates in 420x210 viewBox */
  x: number;
  y: number;
  baseRttMs: number;
  jitterMs: number;
  weight: number;
  backboneTo: ConcreteRegionId[];
}

export interface TelemetryPoint {
  ts: number; // unix ms
  rps: number;
  p95: number;
  cpu: number;
  io: number;
}

export interface ChannelStats {
  min: number;
  avg: number;
  p95: number;
  peak: number;
  latest: number;
}

export interface ServiceNode {
  id: string;
  service: string;
  role: string;
  region: ConcreteRegionId;
  ip: string;
  endpoint: string;
  rps: number;
  rpsDeltaPct: number;
  p95Ms: number;
  cpuPct: number;
  memPct: number;
  ioMbps: number;
  version: string;
  uptime: string;
  errorRatePct: number;
  owner: string;
  status: NodeStatus;
  waveSeed: number;
}

export interface TriageTask {
  id: string;
  label: string;
  nodeRef: string;
  done: boolean;
}

export interface TriageGroup {
  id: string;
  title: string;
  severity: NodeStatus;
  owner: string;
  region: ConcreteRegionId;
  tasks: TriageTask[];
}
