import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload, X } from 'lucide-react';
import type { HierarchyTierCode } from '../../types';
import { Button } from './Button';
import { OverlaySheet } from './OverlaySheet';

export interface ImportedEmployeeRow {
  id: string;
  fullName: string;
  tier: HierarchyTierCode;
  department: string;
  branch: string;
  roleTitle: string;
  checkIn: string | null;
}

interface ParsedRow {
  lineNo: number;
  data?: ImportedEmployeeRow;
  error?: string;
}

const VALID_TIERS = new Set<HierarchyTierCode>(['L6', 'L5', 'L4', 'L3', 'L2', 'L1']);

const SAMPLE_PASTE = `EMP-0301\tTrần Quốc Khánh Duy\tL2\tKỹ Thuật & CNTT\tVP TP.HCM\tKỹ Sư Dữ Liệu\t08:02
EMP-0302\tLê Minh Tú Anh\tL1\tNhân Sự\tVP Hà Nội\tThực Tập Sinh C&B\t08:15`;

function parseCsvLine(line: string, delim: string): string[] {
  if (delim === '\t') return line.split('\t').map((c) => c.trim());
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

function parseRawImport(raw: string): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Try JSON array first
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed) as Record<string, unknown>[];
      if (!Array.isArray(arr)) return [{ lineNo: 1, error: 'JSON phải là mảng đối tượng.' }];
      return arr.map((obj, idx) => {
        const id = String(obj.id ?? obj.MaNV ?? '').trim();
        const fullName = String(obj.fullName ?? obj.HoTen ?? '').trim();
        const tierRaw = String(obj.tier ?? obj.CapBac ?? 'L2').trim().toUpperCase() as HierarchyTierCode;
        if (!id || !fullName) return { lineNo: idx + 1, error: 'Thiếu Mã NV hoặc Họ tên' };
        if (!VALID_TIERS.has(tierRaw)) return { lineNo: idx + 1, error: `Cấp bậc không hợp lệ: ${tierRaw}` };
        return {
          lineNo: idx + 1,
          data: {
            id,
            fullName,
            tier: tierRaw,
            department: String(obj.department ?? obj.PhongBan ?? 'Kỹ Thuật & CNTT').trim(),
            branch: String(obj.branch ?? obj.ChiNhanh ?? 'VP TP.HCM').trim(),
            roleTitle: String(obj.roleTitle ?? obj.ChucDanh ?? 'Chuyên Viên').trim(),
            checkIn: obj.checkIn || obj.GioVao ? String(obj.checkIn ?? obj.GioVao).trim().slice(0, 5) : null,
          },
        };
      });
    } catch {
      return [{ lineNo: 1, error: 'Cú pháp JSON không hợp lệ.' }];
    }
  }

  // Otherwise CSV or TSV (Excel paste)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const delim = lines[0].includes('\t') ? '\t' : ',';

  // Skip header row if detected
  const firstCols = parseCsvLine(lines[0], delim).map((s) => s.toLowerCase());
  const startIdx =
    firstCols[0]?.includes('manv') || firstCols[0]?.includes('mã') || firstCols[0] === 'id' ? 1 : 0;

  return lines.slice(startIdx).map((line, i) => {
    const cols = parseCsvLine(line, delim);
    const id = cols[0] ?? '';
    const fullName = cols[1] ?? '';
    const tierRaw = (cols[2] || 'L2').toUpperCase() as HierarchyTierCode;
    if (!id || !fullName) {
      return { lineNo: startIdx + i + 1, error: 'Thiếu Mã NV hoặc Họ tên' };
    }
    if (!VALID_TIERS.has(tierRaw)) {
      return { lineNo: startIdx + i + 1, error: `Cấp bậc sai (${tierRaw}, cần L1–L6)` };
    }
    const rawTime = cols[6] ?? '';
    const checkIn = rawTime && /^\d{1,2}:\d{2}$/.test(rawTime) ? rawTime.padStart(5, '0') : null;
    if (rawTime && !checkIn) {
      return { lineNo: startIdx + i + 1, error: `Giờ vào sai định dạng (${rawTime})` };
    }
    return {
      lineNo: startIdx + i + 1,
      data: {
        id,
        fullName,
        tier: tierRaw,
        department: cols[3] || 'Kỹ Thuật & CNTT',
        branch: cols[4] || 'VP TP.HCM',
        roleTitle: cols[5] || 'Chuyên Viên',
        checkIn,
      },
    };
  });
}

interface TableImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (rows: ImportedEmployeeRow[]) => void;
}

export const TableImportModal: React.FC<TableImportModalProps> = ({
  open,
  onClose,
  onImport,
}) => {
  const [rawText, setRawText] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const parsed = useMemo(() => parseRawImport(rawText), [rawText]);
  const validRows = useMemo(
    () => parsed.filter((p) => p.data).map((p) => p.data!),
    [parsed]
  );
  const errorRows = useMemo(() => parsed.filter((p) => p.error), [parsed]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(String(reader.result ?? ''));
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCommit = () => {
    if (validRows.length === 0) return;
    onImport(validRows);
    setRawText('');
    onClose();
  };

  return (
    <OverlaySheet
      open={open}
      onClose={onClose}
      ariaLabel="Nhập dữ liệu nhân sự"
      variant="modal"
      maxWidthClass="max-w-[680px]"
    >
      <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink">Nhập nhân sự từ CSV / JSON / Excel</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Đóng hộp thoại nhập">
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </header>

      <div className="overscroll-contain-y thin-scroll max-h-[70dvh] space-y-4 overflow-y-auto px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.json,.txt"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Chọn tệp .csv / .json
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setRawText(SAMPLE_PASTE)}>
              Dán mẫu thử
            </Button>
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            MãNV, HọTên, L1–L6, Phòng, ChiNhánh, ChứcDanh, GiờVào
          </span>
        </div>

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          rows={4}
          placeholder="Dán trực tiếp từ Excel / Google Sheets (phân cách bằng Tab), CSV, hoặc JSON…"
          className="w-full rounded-input border border-line-strong bg-subtle p-3 font-mono text-base text-ink placeholder:text-ink-muted focus:border-accent sm:text-xs"
        />

        {parsed.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-ok">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {validRows.length} hợp lệ
              </span>
              {errorRows.length > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-bad">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {errorRows.length} dòng lỗi
                </span>
              )}
            </div>

            <div className="thin-scroll max-h-[200px] overflow-auto rounded-card border border-line">
              <table className="w-full border-collapse text-left text-xs tabular-nums">
                <thead className="sticky top-0 border-b border-line bg-subtle font-semibold text-ink-secondary">
                  <tr>
                    <th className="px-3 py-1.5">Dòng</th>
                    <th className="px-2.5 py-1.5">Mã NV</th>
                    <th className="px-2.5 py-1.5">Họ tên</th>
                    <th className="px-2.5 py-1.5">Cấp</th>
                    <th className="px-3 py-1.5">Kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {parsed.map((p) => (
                    <tr key={p.lineNo} className={p.error ? 'bg-bad-bg/45' : 'bg-surface'}>
                      <td className="px-3 py-1.5 font-mono text-ink-muted">{p.lineNo}</td>
                      <td className="px-2.5 py-1.5 font-mono text-ink">{p.data?.id ?? '—'}</td>
                      <td className="px-2.5 py-1.5 text-ink">{p.data?.fullName ?? '—'}</td>
                      <td className="px-2.5 py-1.5 font-mono text-ink-secondary">{p.data?.tier ?? '—'}</td>
                      <td className="px-3 py-1.5">
                        {p.error ? (
                          <span className="font-medium text-bad">{p.error}</span>
                        ) : (
                          <span className="text-ok">Sẵn sàng</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-line bg-subtle px-5 py-3">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Hủy
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={validRows.length === 0}
          onClick={handleCommit}
        >
          Nhập {validRows.length > 0 ? `${validRows.length} dòng` : 'vào bảng'}
        </Button>
      </footer>
    </OverlaySheet>
  );
};
