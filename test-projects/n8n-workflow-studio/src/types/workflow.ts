export type NodeCategory = 'trigger' | 'logic' | 'code' | 'integration';

export type NodeKind =
  | 'webhook'
  | 'cron'
  | 'validate'
  | 'if-router'
  | 'assign'
  | 'code'
  | 'http'
  | 'postgres'
  | 'alert'
  | 'email';

export type ExecutionStatus = 'idle' | 'running' | 'ok' | 'warn' | 'bad' | 'skipped';

export type AppViewState = 'populated' | 'loading' | 'empty' | 'error' | 'locked';

export type SimulationMode = 'normal' | 'fail-branch';

export type OutputPort = 'out' | 'true' | 'false';

export interface WorkflowNode {
  id: string;
  kind: NodeKind;
  category: NodeCategory;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  endpoint?: string;
  code?: string;
  conditionField?: string;
  conditionThreshold?: number;
  status: ExecutionStatus;
  durationMs?: number;
  itemCount?: number;
  errorMessage?: string;
  inputItems?: Record<string, unknown>[];
  outputItems?: Record<string, unknown>[];
}

export interface WorkflowEdge {
  id: string;
  source: string;
  sourcePort: OutputPort;
  target: string;
  active?: boolean;
  status?: 'idle' | 'ok' | 'warn' | 'bad' | 'skipped';
  lastPayload?: Record<string, unknown>[];
}

export interface WorkflowScenario {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  webhookUrl: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  seedInput: Record<string, unknown>[];
}

export interface ExecutionLogEntry {
  id: string;
  runId: string;
  timestamp: string;
  nodeId: string;
  nodeTitle: string;
  status: ExecutionStatus;
  durationMs: number;
  itemCount: number;
  message: string;
}

export type RunRecordStatus = 'ok' | 'warn' | 'bad';

export interface ExecutionRunRecord {
  id: string;
  workflowId: string;
  workflowName: string;
  trigger: string;
  startedAt: string;
  durationMs: number;
  itemCount: number;
  status: RunRecordStatus;
  webhookUrl: string;
  branchSummary: string;
}

export interface PaletteItem {
  kind: NodeKind;
  category: NodeCategory;
  title: string;
  subtitle: string;
  defaultCode?: string;
  defaultEndpoint?: string;
  conditionField?: string;
  conditionThreshold?: number;
}
