import React, { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { ExecutionRunRecord, RunRecordStatus, WorkflowEdge, WorkflowNode } from '../../types/workflow';
import { Button } from './Button';
import { OverlaySurface } from './OverlaySurface';
import { SegmentedTabs } from './SegmentedTabs';

export interface TableImportModalProps {
  open: boolean;
  onClose: () => void;
  onImportRuns: (rows: ExecutionRunRecord[]) => void;
  onImportWorkflow: (payload: { name?: string; nodes: WorkflowNode[]; edges: WorkflowEdge[] }) => void;
}

type ImportMode = 'runs' | 'workflow';

const SAMPLE_CSV = `RUN-2612-501\tTự động hóa Đơn hàng & Cảnh báo\tWebhook POST\t20:10:05\t245\t4\tok
RUN-2612-502\tĐồng bộ Chấm công Sinh trắc 18:00\tCron 18:00\t18:00:01\t512\t152\tok`;

function parseRunsText(raw: string): { rows: ExecutionRunRecord[]; error?: string } {
  const text = raw.trim();
  if (!text) return { rows: [] };

  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const rows: ExecutionRunRecord[] = list
        .filter((r) => r && typeof r === 'object')
        .map((r, i) => ({
          id: String(r.id || `RUN-IMP-${i + 1}`),
          workflowId: String(r.workflowId || 'wf-imported'),
          workflowName: String(r.workflowName || 'Workflow nhập khẩu'),
          trigger: String(r.trigger || 'Import JSON'),
          startedAt: String(r.startedAt || '20:10:00'),
          durationMs: Math.max(0, Number(r.durationMs || 0)),
          itemCount: Math.max(0, Number(r.itemCount || 0)),
          status: (['ok', 'warn', 'bad'].includes(String(r.status))
            ? String(r.status)
            : 'ok') as RunRecordStatus,
          webhookUrl: String(r.webhookUrl || 'https://hooks.flowforge.vn/v1/imported'),
          branchSummary: String(r.branchSummary || 'Import'),
        }));
      return { rows };
    } catch {
      return { rows: [], error: 'JSON lịch sử chạy không hợp lệ.' };
    }
  }

  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows: ExecutionRunRecord[] = [];
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const sep = line.includes('\t') ? '\t' : ',';
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (idx === 0 && /mã chạy|^id$/i.test(cols[0])) continue;
    if (cols.length < 2) continue;
    const rawStatus = (cols[6] || 'ok').toLowerCase();
    const status: RunRecordStatus =
      rawStatus.includes('lỗi') || rawStatus === 'bad'
        ? 'bad'
        : rawStatus.includes('cảnh') || rawStatus === 'warn'
          ? 'warn'
          : 'ok';
    rows.push({
      id: cols[0] || `RUN-IMP-${idx + 1}`,
      workflowId: 'wf-imported',
      workflowName: cols[1] || 'Workflow nhập khẩu',
      trigger: cols[2] || 'Import CSV',
      startedAt: cols[3] || '20:12:00',
      durationMs: Math.max(0, Number(cols[4]) || 0),
      itemCount: Math.max(0, Number(cols[5]) || 0),
      status,
      webhookUrl: 'https://hooks.flowforge.vn/v1/imported',
      branchSummary: 'Từ tệp CSV/TSV',
    });
  }
  return rows.length > 0 ? { rows } : { rows: [], error: 'Không nhận diện được dòng hợp lệ.' };
}

function parseWorkflowJson(raw: string): {
  data?: { name?: string; nodes: WorkflowNode[]; edges: WorkflowEdge[] };
  error?: string;
} {
  const text = raw.trim();
  if (!text) return {};
  try {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
      return { error: 'Workflow JSON cần mảng nodes và edges.' };
    }
    return {
      data: {
        name: typeof parsed.name === 'string' ? parsed.name : undefined,
        nodes: parsed.nodes as WorkflowNode[],
        edges: parsed.edges as WorkflowEdge[],
      },
    };
  } catch {
    return { error: 'Cú pháp JSON không hợp lệ.' };
  }
}

export function TableImportModal({
  open,
  onClose,
  onImportRuns,
  onImportWorkflow,
}: TableImportModalProps) {
  const [mode, setMode] = useState<ImportMode>('runs');
  const [raw, setRaw] = useState(SAMPLE_CSV);

  const runsPreview = useMemo(() => (mode === 'runs' ? parseRunsText(raw) : { rows: [] }), [mode, raw]);
  const wfPreview = useMemo(() => (mode === 'workflow' ? parseWorkflowJson(raw) : {}), [mode, raw]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setRaw(content);
      if (file.name.toLowerCase().endsWith('.json')) {
        try {
          const parsed = JSON.parse(content);
          if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
            setMode('workflow');
          }
        } catch {
          // Keep current tab so validation message guides user
        }
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const canCommit =
    mode === 'runs' ? runsPreview.rows.length > 0 : Boolean(wfPreview.data && wfPreview.data.nodes.length > 0);

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Import Lịch sử chạy hoặc Workflow JSON"
      subtitle="Hỗ trợ tệp CSV/JSON hoặc dán trực tiếp từ Excel/Sheets"
      placement="modal-center"
      maxWidthClass="max-w-[700px]"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button
            variant="primary"
            disabled={!canCommit}
            onClick={() => {
              if (mode === 'runs' && runsPreview.rows.length > 0) {
                onImportRuns(runsPreview.rows);
                onClose();
              } else if (mode === 'workflow' && wfPreview.data) {
                onImportWorkflow(wfPreview.data);
                onClose();
              }
            }}
          >
            {mode === 'runs'
              ? `Nhập ${runsPreview.rows.length} dòng`
              : `Nạp ${wfPreview.data?.nodes.length ?? 0} node`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs<ImportMode>
            ariaLabel="Chọn kiểu dữ liệu import"
            size="default"
            value={mode}
            onChange={(m) => {
              setMode(m);
              if (m === 'runs' && raw.trim().startsWith('{')) setRaw(SAMPLE_CSV);
              if (m === 'workflow' && !raw.trim().startsWith('{')) setRaw('');
            }}
            options={[
              { value: 'runs', label: 'Bảng Lịch sử (CSV/TSV)' },
              { value: 'workflow', label: 'Workflow JSON' },
            ]}
          />
          <label className="inline-flex items-center gap-1.5 h-11 sm:h-9 px-3 rounded-md border border-line bg-elevated hover:border-line-strong text-[13px] font-medium text-ink cursor-pointer transition-colors duration-150">
            <Upload className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>Chọn tệp .csv / .json</span>
            <input
              type="file"
              accept=".csv,.tsv,.json,.txt"
              onChange={handleFile}
              className="sr-only"
            />
          </label>
        </div>

        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={6}
          placeholder={
            mode === 'runs'
              ? 'Mã chạy, Tên workflow, Kích hoạt, Thời gian, Thời lượng(ms), Số mục, Trạng thái'
              : '{"name": "Workflow...", "nodes": [...], "edges": [...]}'
          }
          className="w-full rounded-lg border border-line bg-inset px-3 py-2.5 font-mono text-base sm:text-xs text-ink leading-[1.5] focus:border-accent focus:outline-none ff-scroll"
        />

        {mode === 'runs' && runsPreview.error && (
          <p className="text-xs text-bad leading-[1.45]">{runsPreview.error}</p>
        )}
        {mode === 'workflow' && wfPreview.error && (
          <p className="text-xs text-bad leading-[1.45]">{wfPreview.error}</p>
        )}

        {mode === 'runs' && runsPreview.rows.length > 0 && (
          <div className="border border-line rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead className="bg-elevated text-ink-muted border-b border-line">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Mã chạy</th>
                    <th className="text-left px-3 py-2 font-medium">Workflow</th>
                    <th className="text-right px-3 py-2 font-medium">Thời lượng</th>
                    <th className="text-left px-3 py-2 font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {runsPreview.rows.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2 font-mono text-ink whitespace-nowrap">{r.id}</td>
                      <td className="px-3 py-2 text-ink-muted truncate max-w-[240px]">{r.workflowName}</td>
                      <td className="px-3 py-2 text-right font-mono text-ink">{r.durationMs} ms</td>
                      <td className="px-3 py-2 text-ink-muted">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {mode === 'workflow' && wfPreview.data && (
          <div className="rounded-lg border border-ok/30 bg-ok/10 px-3 py-2.5 text-xs text-ok leading-[1.45] tabular-nums">
            Hợp lệ: {wfPreview.data.nodes.length} node, {wfPreview.data.edges.length} kết nối.
          </div>
        )}
      </div>
    </OverlaySurface>
  );
}
