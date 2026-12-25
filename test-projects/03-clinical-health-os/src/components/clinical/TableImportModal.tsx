import React, { useMemo, useState } from 'react';
import { Check, FileUp, Upload } from 'lucide-react';
import { PatientRecord } from '../../types/clinical';
import { OverlaySurface } from '../ui/OverlaySurface';
import { Button } from '../ui/Button';

interface TableImportModalProps {
  open: boolean;
  onClose: () => void;
  onCommit: (records: PatientRecord[]) => void;
  disabled?: boolean;
}

interface ParsedRow {
  valid: boolean;
  reason?: string;
  record: PatientRecord;
}

const SAMPLE_PASTE = `AT-26091\tLê Hoàng Yến Nhi\t36\tNữ\t0905 224 819\tNội tổng quát · P.101\tHo khan kéo dài 7 ngày\t12\twaiting
AT-26092\tNguyễn Quốc Dũng\t54\tNam\t0919 640 318\tTim mạch · P.104\tHuyết áp tăng 165/95 mmHg\t6\tcritical`;

function parseClinicalInput(raw: string): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Try JSON first
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list.map((item, idx) => buildParsedRow(item, idx));
    } catch {
      return [];
    }
  }

  // Delimited TSV / CSV
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((line) =>
    line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ''))
  );

  // Skip header row if detected
  const firstLower = rows[0].join(' ').toLowerCase();
  const dataRows =
    firstLower.includes('mã') || firstLower.includes('họ tên') || firstLower.includes('fullname')
      ? rows.slice(1)
      : rows;

  return dataRows.map((cols, idx) => {
    const obj = {
      id: cols[0] || `AT-26${91 + idx}`,
      fullName: cols[1] || '',
      age: Number(cols[2]) || 35,
      gender: cols[3] === 'Nam' ? 'Nam' : 'Nữ',
      phone: cols[4] || '0900 000 000',
      department: cols[5] || 'Nội tổng quát · P.101',
      chiefComplaint: cols[6] || 'Khám lâm sàng tiếp nhận mới',
      waitMinutes: Number(cols[7]) || 5,
      status: cols[8] || 'waiting',
    };
    return buildParsedRow(obj, idx);
  });
}

function buildParsedRow(raw: Record<string, unknown>, idx: number): ParsedRow {
  const fullName = String(raw.fullName ?? raw.name ?? '').trim();
  const id = String(raw.id ?? `AT-26${91 + idx}`).trim();
  const age = Number(raw.age) || 35;
  const gender = raw.gender === 'Nam' ? 'Nam' : 'Nữ';
  const department = String(raw.department ?? 'Nội tổng quát · P.101').trim();
  const roomMatch = department.match(/P\.\d+/);
  const room = roomMatch ? roomMatch[0] : 'P.101';
  const rawStatus = String(raw.status ?? 'waiting');
  const validStatuses = ['critical', 'waiting_lab', 'in_exam', 'waiting', 'stable'] as const;
  const status = (validStatuses as readonly string[]).includes(rawStatus)
    ? (rawStatus as PatientRecord['status'])
    : 'waiting';

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const record: PatientRecord = {
    id,
    fullName: fullName || '(Thiếu họ tên)',
    age,
    gender,
    phone: String(raw.phone ?? '0901 234 567'),
    bhytCode: String(raw.bhytCode ?? `DN479000${2691 + idx}`),
    bloodType: String(raw.bloodType ?? 'O+'),
    department,
    room,
    doctor: String(raw.doctor ?? 'BS.CKI Nguyễn Thảo Vy'),
    chiefComplaint: String(raw.chiefComplaint ?? 'Tiếp nhận nhập liệu mới'),
    preliminaryDiagnosis: 'Chẩn đoán sơ bộ: Chờ bác sĩ đánh giá',
    arrivalTime: `${hh}:${mm}`,
    arrivalHour: Math.max(7, Math.min(11, now.getHours() || 10)),
    waitMinutes: Math.max(0, Number(raw.waitMinutes) || 0),
    status,
    vitals: { spo2: 98, bpSystolic: 120, bpDiastolic: 76, heartRate: 78, tempC: 36.6 },
    allergies: [],
    hasAvatar: false,
    labOrders: [],
    history: [],
    triageNote: 'Nhập trực tiếp qua biểu mẫu điều phối.',
  };

  if (!fullName || fullName.length < 2) {
    return { valid: false, reason: 'Thiếu họ tên bệnh nhân', record };
  }
  return { valid: true, record };
}

export const TableImportModal: React.FC<TableImportModalProps> = ({
  open,
  onClose,
  onCommit,
  disabled = false,
}) => {
  const [rawText, setRawText] = useState(SAMPLE_PASTE);
  const [fileName, setFileName] = useState<string | null>(null);

  const parsedRows = useMemo(() => parseClinicalInput(rawText), [rawText]);
  const validRecords = useMemo(
    () => parsedRows.filter((r) => r.valid).map((r) => r.record),
    [parsedRows]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirm = () => {
    if (validRecords.length === 0 || disabled) return;
    onCommit(validRecords);
    onClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      title="Nhập hồ sơ tiếp nhận (CSV / JSON / Excel)"
      subtitle="Dán trực tiếp từ bảng tính hoặc tải tệp .csv / .json"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="tabular-mono text-xs text-ink-secondary">
            Hợp lệ: {validRecords.length} / {parsedRows.length} dòng
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              disabled={disabled || validRecords.length === 0}
              onClick={handleConfirm}
              icon={<Check className="h-4 w-4" strokeWidth={1.5} />}
            >
              Nhập {validRecords.length} hồ sơ
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex h-11 sm:h-9 cursor-pointer items-center gap-1.5 rounded-[6px] border border-line bg-surface px-3 text-xs font-medium leading-[1.4] text-ink-primary transition-colors hover:border-line-strong hover:bg-subtle">
            <Upload className="h-3.5 w-3.5 text-clinical" strokeWidth={1.5} aria-hidden="true" />
            <span>{fileName ?? 'Chọn tệp .csv / .json'}</span>
            <input
              type="file"
              accept=".csv,.tsv,.json,.txt"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRawText(SAMPLE_PASTE);
              setFileName(null);
            }}
            icon={<FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />}
          >
            Dùng dữ liệu mẫu
          </Button>
        </div>

        <div>
          <label
            htmlFor="import-paste-area"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Cột: Mã BN, Họ tên, Tuổi, Giới tính, SĐT, Phân khoa, Triệu chứng, Chờ (phút), Trạng thái
          </label>
          <textarea
            id="import-paste-area"
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Dán dòng từ Excel (TSV), CSV hoặc mảng JSON..."
            className="w-full rounded-[6px] border border-line bg-canvas p-2.5 font-mono text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-clinical focus:outline-none focus:ring-2 focus:ring-clinical/20"
          />
        </div>

        <div className="border-t border-line pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted">
              Xem trước kiểm tra ({parsedRows.length})
            </span>
          </div>
          {parsedRows.length === 0 ? (
            <p className="rounded-[6px] border border-line bg-canvas px-3 py-4 text-center text-xs text-ink-muted">
              Chưa có dữ liệu hợp lệ để xem trước.
            </p>
          ) : (
            <div className="max-h-[200px] overflow-auto rounded-[6px] border border-line">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-band text-ink-secondary">
                  <tr className="border-b border-line">
                    <th className="px-2.5 py-2 font-semibold">Mã BN</th>
                    <th className="px-2.5 py-2 font-semibold">Họ tên</th>
                    <th className="px-2.5 py-2 font-semibold">Phân khoa</th>
                    <th className="px-2.5 py-2 font-semibold text-right tabular-nums">Chờ</th>
                    <th className="px-2.5 py-2 font-semibold">Kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                  {parsedRows.map((row, i) => (
                    <tr key={`${row.record.id}-${i}`}>
                      <td className="px-2.5 py-2 tabular-mono text-ink-secondary">
                        {row.record.id}
                      </td>
                      <td className="px-2.5 py-2 font-medium text-ink-primary">
                        {row.record.fullName}
                      </td>
                      <td className="px-2.5 py-2 text-ink-secondary">{row.record.department}</td>
                      <td className="px-2.5 py-2 text-right tabular-mono">
                        {row.record.waitMinutes}p
                      </td>
                      <td className="px-2.5 py-2">
                        {row.valid ? (
                          <span className="text-status-okInk font-medium">Hợp lệ</span>
                        ) : (
                          <span className="text-status-badInk font-medium">{row.reason}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </OverlaySurface>
  );
};
