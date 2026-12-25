import {
  ChannelKey,
  ChannelStats,
  ConcreteRegionId,
  NodeStatus,
  RegionMeta,
  ServiceNode,
  TelemetryPoint,
  TimeframeId,
  TriageGroup,
} from './types';

export const REGIONS: RegionMeta[] = [
  {
    id: 'han',
    code: 'HAN',
    name: 'Hà Nội',
    country: 'VN',
    zone: 'ap-vn-north-1',
    x: 244,
    y: 112,
    baseRttMs: 14,
    jitterMs: 4,
    weight: 0.9,
    backboneTo: ['dad', 'nrt', 'sin'],
  },
  {
    id: 'dad',
    code: 'DAD',
    name: 'Đà Nẵng',
    country: 'VN',
    zone: 'ap-vn-central-1',
    x: 256,
    y: 136,
    baseRttMs: 19,
    jitterMs: 5,
    weight: 0.62,
    backboneTo: ['sgn', 'sin'],
  },
  {
    id: 'sgn',
    code: 'SGN',
    name: 'TP.HCM',
    country: 'VN',
    zone: 'ap-vn-south-1',
    x: 245,
    y: 162,
    baseRttMs: 12,
    jitterMs: 3,
    weight: 1.15,
    backboneTo: ['sin'],
  },
  {
    id: 'sin',
    code: 'SIN',
    name: 'Singapore',
    country: 'SG',
    zone: 'ap-southeast-1',
    x: 238,
    y: 188,
    baseRttMs: 28,
    jitterMs: 6,
    weight: 1.25,
    backboneTo: ['nrt', 'fra'],
  },
  {
    id: 'nrt',
    code: 'NRT',
    name: 'Tokyo',
    country: 'JP',
    zone: 'ap-northeast-1',
    x: 344,
    y: 78,
    baseRttMs: 64,
    jitterMs: 11,
    weight: 1.0,
    backboneTo: ['fra'],
  },
  {
    id: 'fra',
    code: 'FRA',
    name: 'Frankfurt',
    country: 'DE',
    zone: 'eu-central-1',
    x: 78,
    y: 66,
    baseRttMs: 158,
    jitterMs: 22,
    weight: 0.85,
    backboneTo: [],
  },
];

export const REGION_MAP: Record<ConcreteRegionId, RegionMeta> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r])
) as Record<ConcreteRegionId, RegionMeta>;

export const TIMEFRAME_META: Record<
  TimeframeId,
  { label: string; points: number; stepMs: number; windowLabel: string }
> = {
  '15m': { label: '15p', points: 90, stepMs: 10_000, windowLabel: '15 phút gần nhất' },
  '1h': { label: '1g', points: 120, stepMs: 30_000, windowLabel: '1 giờ gần nhất' },
  '6h': { label: '6g', points: 120, stepMs: 180_000, windowLabel: '6 giờ gần nhất' },
  '24h': { label: '24g', points: 144, stepMs: 600_000, windowLabel: '24 giờ gần nhất' },
};

export const STATUS_LABEL: Record<NodeStatus, string> = {
  ok: 'Ổn định',
  warn: 'Cảnh báo',
  bad: 'Quá tải',
};

export function evaluateNodeStatus(cpuPct: number, p95Ms: number, cpuThreshold: number, p95Threshold: number): NodeStatus {
  if (cpuPct >= cpuThreshold + 12 || p95Ms >= p95Threshold + 90) return 'bad';
  if (cpuPct >= cpuThreshold || p95Ms >= p95Threshold) return 'warn';
  return 'ok';
}

export const INITIAL_NODES: ServiceNode[] = [
  {
    id: 'ND-HAN-01',
    service: 'Cổng thanh toán liên ngân hàng',
    role: 'edge-gateway',
    region: 'han',
    ip: '10.14.8.21',
    endpoint: 'han-pay-01.pulse.internal:8443',
    rps: 4820,
    rpsDeltaPct: 6.4,
    p95Ms: 42,
    cpuPct: 58,
    memPct: 64,
    ioMbps: 318,
    version: 'v4.12.3',
    uptime: '48g 12n',
    errorRatePct: 0.04,
    owner: 'Trần Quang Huy',
    status: 'ok',
    waveSeed: 11,
  },
  {
    id: 'ND-HAN-02',
    service: 'Hệ thống đối soát dữ liệu giao dịch thời gian thực',
    role: 'stream-worker',
    region: 'han',
    ip: '10.14.8.44',
    endpoint: 'han-recon-02.pulse.internal:9090',
    rps: 3190,
    rpsDeltaPct: 14.8,
    p95Ms: 148,
    cpuPct: 81,
    memPct: 79,
    ioMbps: 540,
    version: 'v4.11.9',
    uptime: '19g 04n',
    errorRatePct: 0.42,
    owner: 'Nguyễn Thị Lan Anh',
    status: 'warn',
    waveSeed: 23,
  },
  {
    id: 'ND-DAD-01',
    service: 'Bộ đệm phiên đăng nhập trung tâm',
    role: 'redis-cluster',
    region: 'dad',
    ip: '10.22.4.15',
    endpoint: 'dad-sess-01.pulse.internal:6379',
    rps: 6420,
    rpsDeltaPct: 0,
    p95Ms: 11,
    cpuPct: 37,
    memPct: 52,
    ioMbps: 185,
    version: 'v7.2.4',
    uptime: '92g 17n',
    errorRatePct: 0.01,
    owner: 'Lê Minh Đức',
    status: 'ok',
    waveSeed: 37,
  },
  {
    id: 'ND-DAD-02',
    service: 'Dịch vụ định tuyến webhook đối tác',
    role: 'queue-relay',
    region: 'dad',
    ip: '10.22.4.29',
    endpoint: 'dad-hook-02.pulse.internal:8082',
    rps: 1840,
    rpsDeltaPct: -8.3,
    p95Ms: 68,
    cpuPct: 49,
    memPct: 58,
    ioMbps: 126,
    version: 'v3.8.1',
    uptime: '31g 08n',
    errorRatePct: 0.12,
    owner: 'Phạm Hoàng Nam',
    status: 'ok',
    waveSeed: 41,
  },
  {
    id: 'ND-SGN-01',
    service: 'Cụm cơ sở dữ liệu sổ cái phân tán chính',
    role: 'pg-primary',
    region: 'sgn',
    ip: '10.31.2.10',
    endpoint: 'sgn-ledger-01.pulse.internal:5432',
    rps: 7210,
    rpsDeltaPct: 22.5,
    p95Ms: 264,
    cpuPct: 93,
    memPct: 88,
    ioMbps: 892,
    version: 'v16.4',
    uptime: '12g 06n',
    errorRatePct: 1.86,
    owner: 'Võ Thanh Tùng',
    status: 'bad',
    waveSeed: 53,
  },
  {
    id: 'ND-SGN-02',
    service: 'Bộ cân bằng tải biên khu vực phía Nam',
    role: 'envoy-edge',
    region: 'sgn',
    ip: '10.31.1.04',
    endpoint: 'sgn-edge-02.pulse.internal:443',
    rps: 9450,
    rpsDeltaPct: 9.1,
    p95Ms: 36,
    cpuPct: 62,
    memPct: 48,
    ioMbps: 614,
    version: 'v1.31.2',
    uptime: '64g 11n',
    errorRatePct: 0.05,
    owner: 'Đặng Bảo Trâm',
    status: 'ok',
    waveSeed: 61,
  },
  {
    id: 'ND-SGN-03',
    service: 'Máy chủ đồng bộ nhật ký kiểm toán hệ thống',
    role: 'log-ingestor',
    region: 'sgn',
    ip: '10.31.5.77',
    endpoint: 'sgn-audit-03.pulse.internal:9200',
    rps: 2890,
    rpsDeltaPct: -14.2,
    p95Ms: 132,
    cpuPct: 76,
    memPct: 81,
    ioMbps: 448,
    version: 'v2.14.0',
    uptime: '27g 22n',
    errorRatePct: 0.31,
    owner: 'Huỳnh Gia Khánh',
    status: 'warn',
    waveSeed: 67,
  },
  {
    id: 'ND-SIN-01',
    service: 'Cụm API di động Đông Nam Á',
    role: 'api-core',
    region: 'sin',
    ip: '172.18.12.08',
    endpoint: 'sin-api-01.pulse.internal:8443',
    rps: 8340,
    rpsDeltaPct: 11.3,
    p95Ms: 54,
    cpuPct: 66,
    memPct: 61,
    ioMbps: 492,
    version: 'v5.4.0',
    uptime: '55g 03n',
    errorRatePct: 0.08,
    owner: 'Lim Wei Jian',
    status: 'ok',
    waveSeed: 73,
  },
  {
    id: 'ND-SIN-02',
    service: 'Kho phân tích chuỗi thời gian ClickHouse',
    role: 'olap-shard',
    region: 'sin',
    ip: '172.18.14.52',
    endpoint: 'sin-ch-02.pulse.internal:8123',
    rps: 1460,
    rpsDeltaPct: 31.0,
    p95Ms: 228,
    cpuPct: 89,
    memPct: 91,
    ioMbps: 974,
    version: 'v24.8.2',
    uptime: '08g 15n',
    errorRatePct: 1.12,
    owner: 'Bùi Thị Thu Hà',
    status: 'bad',
    waveSeed: 79,
  },
  {
    id: 'ND-SIN-03',
    service: 'Hệ thống phân phát thông báo đẩy đa kênh',
    role: 'push-broker',
    region: 'sin',
    ip: '172.18.15.19',
    endpoint: 'sin-push-03.pulse.internal:7070',
    rps: 5120,
    rpsDeltaPct: 2.7,
    p95Ms: 49,
    cpuPct: 54,
    memPct: 57,
    ioMbps: 274,
    version: 'v3.2.8',
    uptime: '41g 19n',
    errorRatePct: 0.06,
    owner: 'Tan Mei Ling',
    status: 'ok',
    waveSeed: 83,
  },
  {
    id: 'ND-NRT-01',
    service: 'Cổng chuyển tiếp dữ liệu đối tác Nhật Bản',
    role: 'edge-gateway',
    region: 'nrt',
    ip: '172.24.6.31',
    endpoint: 'nrt-gw-01.pulse.internal:8443',
    rps: 3760,
    rpsDeltaPct: 4.9,
    p95Ms: 72,
    cpuPct: 52,
    memPct: 55,
    ioMbps: 306,
    version: 'v4.12.3',
    uptime: '73g 09n',
    errorRatePct: 0.03,
    owner: 'Kenji Takahashi',
    status: 'ok',
    waveSeed: 89,
  },
  {
    id: 'ND-NRT-02',
    service: 'Cụm suy luận phát hiện bất thường lưu lượng',
    role: 'ml-scorer',
    region: 'nrt',
    ip: '172.24.9.64',
    endpoint: 'nrt-score-02.pulse.internal:8001',
    rps: 2150,
    rpsDeltaPct: -3.6,
    p95Ms: 164,
    cpuPct: 79,
    memPct: 74,
    ioMbps: 382,
    version: 'v2.9.4',
    uptime: '16g 14n',
    errorRatePct: 0.24,
    owner: 'Haruka Sato',
    status: 'warn',
    waveSeed: 97,
  },
  {
    id: 'ND-FRA-01',
    service: 'Máy chủ đồng bộ sao lưu liên lục địa EU',
    role: 'replica-sync',
    region: 'fra',
    ip: '10.88.3.14',
    endpoint: 'fra-sync-01.pulse.internal:5433',
    rps: 1920,
    rpsDeltaPct: -11.4,
    p95Ms: 94,
    cpuPct: 46,
    memPct: 62,
    ioMbps: 410,
    version: 'v16.4',
    uptime: '104g 02n',
    errorRatePct: 0.09,
    owner: 'Lukas Weber',
    status: 'ok',
    waveSeed: 103,
  },
  {
    id: 'ND-FRA-02',
    service: 'Cổng xác thực chứng chỉ mTLS khu vực châu Âu',
    role: 'auth-broker',
    region: 'fra',
    ip: '10.88.1.92',
    endpoint: 'fra-auth-02.pulse.internal:8444',
    rps: 3040,
    rpsDeltaPct: 1.8,
    p95Ms: 58,
    cpuPct: 43,
    memPct: 49,
    ioMbps: 164,
    version: 'v6.1.0',
    uptime: '88g 05n',
    errorRatePct: 0.02,
    owner: 'Hannah Müller',
    status: 'ok',
    waveSeed: 109,
  },
];

export const INITIAL_TRIAGE_GROUPS: TriageGroup[] = [
  {
    id: 'grp-sgn-ledger',
    title: 'Quá tải sổ cái TP.HCM (ND-SGN-01)',
    severity: 'bad',
    owner: 'Võ Thanh Tùng',
    region: 'sgn',
    tasks: [
      { id: 't-1', label: 'Chuyển lưu lượng đọc sang bản sao SGN-02', nodeRef: 'ND-SGN-01', done: false },
      { id: 't-2', label: 'Tạm giãn chu kỳ nén WAL xuống 15 phút', nodeRef: 'ND-SGN-01', done: false },
      { id: 't-3', label: 'Xác minh độ trễ P95 giảm dưới 120 ms', nodeRef: 'ND-SGN-01', done: false },
    ],
  },
  {
    id: 'grp-sin-olap',
    title: 'Nghẽn I/O kho ClickHouse (ND-SIN-02)',
    severity: 'bad',
    owner: 'Bùi Thị Thu Hà',
    region: 'sin',
    tasks: [
      { id: 't-4', label: 'Khóa truy vấn tổng hợp chưa lọc ngày', nodeRef: 'ND-SIN-02', done: true },
      { id: 't-5', label: 'Kiểm tra phân vùng đĩa NVMe số 3', nodeRef: 'ND-SIN-02', done: false },
    ],
  },
  {
    id: 'grp-han-recon',
    title: 'Độ trễ đối soát Hà Nội (ND-HAN-02)',
    severity: 'warn',
    owner: 'Nguyễn Thị Lan Anh',
    region: 'han',
    tasks: [
      { id: 't-6', label: 'Tăng số luồng tiêu thụ hàng đợi từ 8 lên 12', nodeRef: 'ND-HAN-02', done: false },
      { id: 't-7', label: 'Đối chiếu tỷ lệ lỗi sau khi tái cân bằng', nodeRef: 'ND-HAN-02', done: false },
    ],
  },
];

function seededNoise(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

export function generatePoint(
  ts: number,
  tickIdx: number,
  baseRps: number,
  baseP95: number,
  baseCpu: number,
  baseIo: number,
  seed: number,
  stepFactor: number
): TelemetryPoint {
  const w1 = Math.sin(tickIdx * 0.14 + seed * 0.25);
  const w2 = Math.cos(tickIdx * 0.31 + seed * 0.11);
  const w3 = Math.sin(tickIdx * 0.055 * stepFactor + seed);
  // Occasional realistic burst spikes
  const spike = Math.sin(tickIdx * 0.09 + seed * 1.7) > 0.93 ? 1 : 0;
  const n1 = seededNoise(tickIdx, seed + 1);
  const n2 = seededNoise(tickIdx, seed + 17);
  const n3 = seededNoise(tickIdx, seed + 31);

  const rps = Math.max(
    180,
    Math.round(baseRps * (1 + 0.13 * w1 + 0.07 * w2 + 0.08 * w3 + 0.06 * n1) + spike * baseRps * 0.18)
  );
  const p95 = Math.max(
    8,
    Math.round(baseP95 * (1 + 0.18 * w2 + 0.11 * w1 + 0.12 * n2) + spike * (baseP95 * 0.52 + 48))
  );
  const cpu = Math.max(
    6,
    Math.min(99, Number((baseCpu + 9.5 * w1 + 5.2 * w3 + 4.4 * n3 + spike * 11.5).toFixed(1)))
  );
  const io = Math.max(
    40,
    Math.round(baseIo * (1 + 0.16 * w3 + 0.09 * w1 + 0.08 * n1) + spike * baseIo * 0.26)
  );

  return { ts, rps, p95, cpu, io };
}

export function buildBaselinesForNodes(nodes: ServiceNode[]) {
  if (nodes.length === 0) {
    return { baseRps: 0, baseP95: 0, baseCpu: 0, baseIo: 0, seed: 1 };
  }
  const baseRps = nodes.reduce((sum, n) => sum + n.rps, 0);
  const baseIo = nodes.reduce((sum, n) => sum + n.ioMbps, 0);
  // Weighted P95 and mean CPU from actual node rows
  const baseP95 = Math.round(nodes.reduce((sum, n) => sum + n.p95Ms * n.rps, 0) / Math.max(1, baseRps));
  const baseCpu = nodes.reduce((sum, n) => sum + n.cpuPct, 0) / nodes.length;
  const seed = nodes.reduce((sum, n) => sum + n.waveSeed, 0) % 199;
  return { baseRps, baseP95, baseCpu, baseIo, seed };
}

export function buildSeries(
  nodes: ServiceNode[],
  timeframe: TimeframeId,
  nowMs: number
): TelemetryPoint[] {
  if (nodes.length === 0) return [];
  const meta = TIMEFRAME_META[timeframe];
  const { baseRps, baseP95, baseCpu, baseIo, seed } = buildBaselinesForNodes(nodes);
  const stepFactor = timeframe === '24h' ? 1.8 : timeframe === '6h' ? 1.4 : timeframe === '1h' ? 1.15 : 1;
  const start = nowMs - (meta.points - 1) * meta.stepMs;
  const points: TelemetryPoint[] = [];
  for (let i = 0; i < meta.points; i++) {
    points.push(
      generatePoint(start + i * meta.stepMs, i, baseRps, baseP95, baseCpu, baseIo, seed, stepFactor)
    );
  }
  return points;
}

export function computeChannelStats(points: TelemetryPoint[], channel: ChannelKey): ChannelStats {
  if (points.length === 0) {
    return { min: 0, avg: 0, p95: 0, peak: 0, latest: 0 };
  }
  const values = points.map((p) => p[channel]);
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return {
    min: sorted[0],
    avg: sum / values.length,
    p95: sorted[p95Idx],
    peak: sorted[sorted.length - 1],
    latest: values[values.length - 1],
  };
}

export function formatTimeTick(ts: number, timeframe: TimeframeId): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return timeframe === '15m' ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function computeClusterRtt(region: RegionMeta, seedTick: number): number {
  const wave = Math.sin(seedTick * 0.7 + region.x * 0.05) * region.jitterMs * 0.55;
  const jitter = seededNoise(seedTick, region.baseRttMs) * region.jitterMs;
  return Math.max(4, Math.round(region.baseRttMs + wave + jitter));
}

export const CHANNEL_META: Record<
  ChannelKey,
  { label: string; shortLabel: string; unit: string; color: string; decimals: number }
> = {
  rps: {
    label: 'Lưu lượng RPS',
    shortLabel: 'RPS',
    unit: 'req/s',
    color: '#14B8A6',
    decimals: 0,
  },
  p95: {
    label: 'Độ trễ P95',
    shortLabel: 'P95',
    unit: 'ms',
    color: '#E5A93C',
    decimals: 0,
  },
  cpu: {
    label: 'Tải CPU',
    shortLabel: 'CPU',
    unit: '%',
    color: '#5EA0DF',
    decimals: 1,
  },
  io: {
    label: 'Băng thông I/O',
    shortLabel: 'I/O',
    unit: 'Mbps',
    color: '#CBD5E1',
    decimals: 0,
  },
};
