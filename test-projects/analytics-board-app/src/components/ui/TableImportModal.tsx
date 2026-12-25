import React, { useMemo, useRef, useState } from 'react';
import { FileUp, Upload } from 'lucide-react';
import { ConcreteRegionId, ServiceNode } from '../../data/types';
import { evaluateNodeStatus } from '../../data/telemetryData';
import { OverlaySurface } from './OverlaySurface';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';

export interface TableImportModalProps {
  open: boolean;
  onClose: () => void;
  onCommit: (rows: ServiceNode[]) => void;
  cpuThreshold: number;
  p95Threshold: number;
}

interface ParsedRow {
  line: number;
  node?: ServiceNode;
  error?: string;
}

const VALID_REGIONS = new Set<ConcreteRegionId>(['han', 'dad', 'sgn', 'sin', 'nrt', 'fra']);

function normalizeRegion(raw: string): ConcreteRegionId | null {
  const s = raw.trim().toLowerCase();
  if (VALID_REGIONS.has(s as ConcreteRegionId)) return s as ConcreteRegionId;
  if (s.includes('hà nội') || s.includes('ha noi')) return 'han';
  if (s.includes('đà nẵng') || s.includes('da nang')) return 'dad';
  if (s.includes('hcm') || s.includes('sài gòn') || s.includes('sai gon')) return 'sgn';
  if (s.includes('singapore')) return 'sin';
  if (s.includes('tokyo')) return 'nrt';
  if (s.includes('frankfurt')) return 'fra';
  return null;
}

function splitDelimited(line: string, delim: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseInput(raw: string, cpuThreshold: number, p95Threshold: number): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (!Array.isArray(arr)) return [{ line: 1, error: 'JSON phải là mảng đối tượng' }];
      return arr.slice(0, 50).map((item, idx) => {
        const reg = normalizeRegion(String(item.region ?? 'sgn'));
        if (!item.id || !item.service || !reg) {
          return { line: idx + 1, error: 'Thiếu id, service hoặc cụm không hợp lệ' };
        }
        const rps = Number(item.rps ?? 1200);
        const p95Ms = Number(item.p95Ms ?? 48);
        const cpuPct = Number(item.cpuPct ?? 45);
        if (Number.isNaN(rps) || Number.isNaN(p95Ms) || Number.isNaN(cpuPct)) {
          return { line: idx + 1, error: 'Giá trị số không hợp lệ' };
        }
        return {
          line: idx + 1,
          node: {
            id: String(item.id).trim(),
            service: String(item.service).trim(),
            role: String(item.role ?? 'service-node'),
            region: reg,
            ip: String(item.ip ?? '10.99.0.10'),
            endpoint: String(item.endpoint ?? `${String(item.id).toLowerCase()}.pulse.internal:8443`),
            rps,
            rpsDeltaPct: Number(item.rpsDeltaPct ?? 0),
            p95Ms,
            cpuPct,
            memPct: Number(item.memPct ?? 55),
            ioMbps: Number(item.ioMbps ?? 210),
            version: String(item.version ?? 'v1.0.0'),
            uptime: String(item.uptime ?? '01g 00n'),
            errorRatePct: Number(item.errorRatePct ?? 0.05),
            owner: String(item.owner ?? 'Nhóm Vận hành'),
            status: evaluateNodeStatus(cpuPct, p95Ms, cpuThreshold, p95Threshold),
            waveSeed: 120 + idx * 7,
          },
        };
      });
    } catch {
      return [{ line: 1, error: 'Cú pháp JSON không hợp lệ' }];
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const delim = lines[0].includes('\t') ? '\t' : ',';
  const startIdx = /id|mã node|service/i.test(lines[0]) ? 1 : 0;

  return lines.slice(startIdx, startIdx + 50).map((line, i) => {
    const cols = splitDelimited(line, delim);
    if (cols.length < 6) {
      return {
        line: i + startIdx + 1,
        error: 'Cần tối thiểu 6 cột: Mã, Dịch vụ, Cụm, IP, RPS, P95, CPU',
      };
    }
    const [id, service, regionRaw, ip, rpsRaw, p95Raw, cpuRaw = '42', ioRaw = '180'] = cols;
    const region = normalizeRegion(regionRaw);
    const rps = Number(rpsRaw);
    const p95Ms = Number(p95Raw);
    const cpuPct = Number(cpuRaw);
    const ioMbps = Number(ioRaw);
    if (!id || !service || !region || [rps, p95Ms, cpuPct].some((v) => Number.isNaN(v))) {
      return { line: i + startIdx + 1, error: 'Dữ liệu cụm hoặc số không hợp lệ' };
    }
    return {
      line: i + startIdx + 1,
      node: {
        id,
        service,
        role: 'imported-node',
        region,
        ip: ip || '10.99.0.12',
        endpoint: `${id.toLowerCase()}.pulse.internal:8443`,
        rps,
        rpsDeltaPct: 0,
        p95Ms,
        cpuPct,
        memPct: 58,
        ioMbps: Number.isNaN(ioMbps) ? 180 : ioMbps,
        version: 'v4.12.0',
        uptime: '00g 01n',
        errorRatePct: 0.05,
        owner: 'Nhập thủ công',
        status: evaluateNodeStatus(cpuPct, p95Ms, cpuThreshold, p95Threshold),
        waveSeed: 140 + i * 11,
      },
    };
  });
}

const SAMPLE_CSV = `Mã Node,Dịch vụ,Cụm,IP,RPS,P95,CPU,IO
ND-SGN-04,Cổng xác thực sinh trắc học di động,SGN,10.31.7.18,3420,56,61,284
ND-HAN-03,Máy chủ tổng hợp báo cáo đối chiếu,HAN,10.14.9.55,1290,158,83,412`;

export function TableImportModal({
  open,
  onClose,
  onCommit,
  cpuThreshold,
  p95Threshold,
}: TableImportModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [raw, setRaw] = useState('');

  const parsed = useMemo(
    () => parseInput(raw, cpuThreshold, p95Threshold),
    [raw, cpuThreshold, p95Threshold]
  );
  const validNodes = useMemo(() => parsed.filter((p) => p.node).map((p) => p.node!), [parsed]);
  const errorCount = parsed.length - validNodes.length;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRaw(String(reader.result ?? ''));
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleSubmit = () => {
    if (validNodes.length === 0) return;
    onCommit(validNodes);
    setRaw('');
    onClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Nhập dữ liệu Node (CSV / JSON / Excel)"
      subtitle="Dán trực tiếp từ bảng tính hoặc tải tệp .csv / .json"
      maxWidthClass="max-w-[720px]"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button
            variant="primary"
            icon={<Upload className="w-4 h-4" />}
            disabled={validNodes.length === 0}
            onClick={handleSubmit}
          >
            Nhập {validNodes.length > 0 ? `${validNodes.length} dòng` : ''}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,.tsv,.txt"
            onChange={handleFile}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="compact"
            icon={<FileUp className="w-3.5 h-3.5" />}
            onClick={() => fileRef.current?.click()}
          >
            Tải tệp CSV / JSON
          </Button>
          <Button
            variant="ghost"
            size="compact"
            onClick={() => setRaw(SAMPLE_CSV)}
          >
            Chèn mẫu thử
          </Button>
          {raw && (
            <Button variant="ghost" size="compact" onClick={() => setRaw('')}>
              Xóa nội dung
            </Button>
          )}
        </div>

        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={5}
          placeholder="ND-SGN-04,Cổng xác thực,SGN,10.31.7.18,3420,56,61,284"
          className="w-full rounded-md bg-inset border border-line px-3 py-2.5 font-mono text-base sm:text-xs leading-[1.5] text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none resize-y"
        />

        {parsed.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">
                Xem trước: <span className="text-ok font-mono tabular-nums">{validNodes.length}</span> hợp lệ
                {errorCount > 0 && (
                  <>
                    {' · '}
                    <span className="text-bad font-mono tabular-nums">{errorCount}</span> lỗi
                  </>
                )}
              </span>
            </div>
            <div className="max-h-[200px] overflow-auto rounded-md border border-line bg-inset pg-scroll">
              <table className="w-full text-xs tabular-nums">
                <thead className="sticky top-0 bg-elevated border-b border-line">
                  <tr className="text-ink-muted">
                    <th className="text-left font-medium px-2.5 py-2">Dòng</th>
                    <th className="text-left font-medium px-2.5 py-2">Mã Node</th>
                    <th className="text-left font-medium px-2.5 py-2">Dịch vụ</th>
                    <th className="text-right font-medium px-2.5 py-2">RPS</th>
                    <th className="text-right font-medium px-2.5 py-2">CPU</th>
                    <th className="text-left font-medium px-2.5 py-2">Kết quả</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {parsed.map((p) => (
                    <tr key={p.line}>
                      <td className="px-2.5 py-2 font-mono text-ink-subtle">{p.line}</td>
                      {p.node ? (
                        <>
                          <td className="px-2.5 py-2 font-mono text-ink">{p.node.id}</td>
                          <td className="px-2.5 py-2 text-ink truncate max-w-[200px]">{p.node.service}</td>
                          <td className="px-2.5 py-2 text-right font-mono text-ink">{p.node.rps}</td>
                          <td className="px-2.5 py-2 text-right font-mono text-ink">{p.node.cpuPct}%</td>
                          <td className="px-2.5 py-2">
                            <StatusBadge status="ok" label="Hợp lệ" />
                          </td>
                        </>
                      ) : (
                        <td colSpan={5} className="px-2.5 py-2 text-bad">
                          {p.error}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </OverlaySurface>
  );
}
