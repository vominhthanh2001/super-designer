import { ServiceNode } from '../../data/types';
import { REGION_MAP, STATUS_LABEL } from '../../data/telemetryData';

export interface TableColumnDef {
  key: string;
  label: string;
  extract: (row: ServiceNode) => string;
}

export const EXPORT_COLUMNS: TableColumnDef[] = [
  { key: 'id', label: 'Mã Node', extract: (r) => r.id },
  { key: 'service', label: 'Dịch vụ', extract: (r) => r.service },
  { key: 'region', label: 'Cụm', extract: (r) => REGION_MAP[r.region].name },
  { key: 'ip', label: 'IP', extract: (r) => r.ip },
  { key: 'endpoint', label: 'Endpoint', extract: (r) => r.endpoint },
  { key: 'rps', label: 'RPS', extract: (r) => String(r.rps) },
  { key: 'p95Ms', label: 'P95 (ms)', extract: (r) => String(r.p95Ms) },
  { key: 'cpuPct', label: 'CPU (%)', extract: (r) => String(r.cpuPct) },
  { key: 'ioMbps', label: 'I/O (Mbps)', extract: (r) => String(r.ioMbps) },
  { key: 'version', label: 'Phiên bản', extract: (r) => r.version },
  { key: 'uptime', label: 'Uptime', extract: (r) => r.uptime },
  { key: 'status', label: 'Trạng thái', extract: (r) => STATUS_LABEL[r.status] },
];

export function rowsToTsv(rows: ServiceNode[]): string {
  const header = EXPORT_COLUMNS.map((c) => c.label).join('\t');
  const body = rows.map((r) => EXPORT_COLUMNS.map((c) => c.extract(r).replace(/\t|\n/g, ' ')).join('\t'));
  return [header, ...body].join('\n');
}

function csvEscape(v: string): string {
  if (/[",\n\r]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function rowsToCsvBom(rows: ServiceNode[]): string {
  const header = EXPORT_COLUMNS.map((c) => csvEscape(c.label)).join(',');
  const body = rows.map((r) => EXPORT_COLUMNS.map((c) => csvEscape(c.extract(r))).join(','));
  // UTF-8 BOM guarantees Excel opens Vietnamese diacritics cleanly
  return '\uFEFF' + [header, ...body].join('\r\n');
}

export function rowsToJson(rows: ServiceNode[]): string {
  const mapped = rows.map((r) => ({
    id: r.id,
    service: r.service,
    role: r.role,
    region: REGION_MAP[r.region].code,
    ip: r.ip,
    endpoint: r.endpoint,
    rps: r.rps,
    p95Ms: r.p95Ms,
    cpuPct: r.cpuPct,
    ioMbps: r.ioMbps,
    version: r.version,
    uptime: r.uptime,
    status: STATUS_LABEL[r.status],
  }));
  return JSON.stringify(mapped, null, 2);
}

export function triggerDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
