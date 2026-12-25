import React, { useMemo, useRef, useState } from 'react';
import { FileUp, Upload } from 'lucide-react';
import { AssetCategoryId, TransactionStatus, WealthTransaction } from '../../data/wealthData';
import { formatVnd } from '../../lib/format';
import { Button } from './Button';
import { OverlaySurface } from './OverlaySurface';

export interface TableImportModalProps {
  open: boolean;
  onClose: () => void;
  onImportRows: (rows: WealthTransaction[]) => void;
}

interface ParsedRow {
  line: number;
  valid: boolean;
  error?: string;
  tx?: WealthTransaction;
}

const SAMPLE_PASTE = `VL-2612-085\tCổ tức tiền mặt FPT đợt 2/2026\tSSI · 003C 492180\t2026-12-25 09:30\t18400000\t0\treconciled
VL-2612-086\tNạp định kỳ quỹ trái phiếu VCBF-FIF\tVCBF · 002C 881420\t2026-12-25 11:00\t-25000000\t0\tpending`;

function normalizeStatus(raw: string): TransactionStatus {
  const s = raw.trim().toLowerCase();
  if (s === 'pending' || s.includes('chờ')) return 'pending';
  if (s === 'escrow' || s.includes('tạm giữ')) return 'escrow';
  if (s === 'reversed' || s.includes('hoàn')) return 'reversed';
  if (s === 'internal' || s.includes('nội bộ')) return 'internal';
  return 'reconciled';
}

function inferAssetGroup(category: string, account: string): AssetCategoryId {
  const text = `${category} ${account}`.toLowerCase();
  if (text.includes('quỹ') || text.includes('vcbf') || text.includes('vesaf')) return 'open_funds';
  if (text.includes('cổ phiếu') || text.includes('cổ tức') || text.includes('etf') || text.includes('ssi')) {
    return 'dividend_equity';
  }
  if (text.includes('trái phiếu') || text.includes('trái tức') || text.includes('bnd')) return 'corp_bonds';
  return 'stable_deposit';
}

function parseImportText(raw: string): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // JSON array support
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (!Array.isArray(arr)) {
        return [{ line: 1, valid: false, error: 'JSON phải là mảng đối tượng' }];
      }
      return arr.map((item, idx) => {
        const amount = Number(item.amountVnd ?? item.amount ?? 0);
        const category = String(item.category ?? item.title ?? '').trim();
        if (!category || Number.isNaN(amount)) {
          return { line: idx + 1, valid: false, error: 'Thiếu hạng mục hoặc số tiền hợp lệ' };
        }
        const id = String(item.id ?? `VL-IMP-${String(idx + 1).padStart(3, '0')}`).trim();
        const accountName = String(item.accountName ?? item.account ?? 'Techcombank Thanh toán').trim();
        const recordedAt = String(item.recordedAt ?? '2026-12-25 10:00').trim();
        const isoDate = recordedAt.slice(0, 10);
        return {
          line: idx + 1,
          valid: true,
          tx: {
            id,
            category,
            fundOrCounterparty: String(item.fundOrCounterparty ?? 'Dữ liệu nhập từ JSON').trim(),
            assetGroup: inferAssetGroup(category, accountName),
            accountName,
            accountCode: String(item.accountCode ?? '1903 8421 0940 12'),
            recordedAt,
            isoDate,
            amountVnd: amount,
            feeVnd: Number(item.feeVnd ?? item.fee ?? 0) || 0,
            status: normalizeStatus(String(item.status ?? 'reconciled')),
            taxDeductible: Boolean(item.taxDeductible),
            taxNote: String(item.taxNote ?? 'Nhập từ tệp sao kê JSON'),
            bankRef: String(item.bankRef ?? `IMP${Date.now().toString().slice(-8)}${idx}`),
            settlementChannel: 'Nhập dữ liệu đối soát thủ công',
            auditTrail: [{ time: recordedAt.slice(11, 16) || '10:00', step: 'Nhập lệnh qua tệp JSON' }],
          },
        };
      });
    } catch {
      return [{ line: 1, valid: false, error: 'Cú pháp JSON không hợp lệ' }];
    }
  }

  // Delimited CSV / TSV (Excel paste) support
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const firstDelimiter = lines[0].includes('\t') ? '\t' : ',';

  const startIdx =
    lines[0].toLowerCase().includes('mã lệnh') || lines[0].toLowerCase().startsWith('id') ? 1 : 0;

  return lines.slice(startIdx).map((line, i) => {
    const cols = line
      .split(firstDelimiter)
      .map((c) => c.trim().replace(/^"(.*)"$/, '$1'));
    const [idRaw, category, accountName, recordedAtRaw, amountRaw, feeRaw, statusRaw] = cols;
    const cleanNum = (amountRaw ?? '').replace(/[.\s₫,]/g, (m) => (m === ',' ? '' : ''));
    const amount = Number(cleanNum);
    if (!category || !amountRaw || Number.isNaN(amount)) {
      return {
        line: i + startIdx + 1,
        valid: false,
        error: 'Cần tối thiểu: Mã lệnh, Hạng mục, Tài khoản, Ngày, Số tiền',
      };
    }
    const recordedAt = recordedAtRaw && recordedAtRaw.length >= 10 ? recordedAtRaw : '2026-12-25 10:00';
    const fee = Number((feeRaw ?? '0').replace(/[^\d-]/g, '')) || 0;
    const acct = accountName || 'Techcombank Thanh toán';
    return {
      line: i + startIdx + 1,
      valid: true,
      tx: {
        id: idRaw || `VL-IMP-${String(i + 1).padStart(3, '0')}`,
        category,
        fundOrCounterparty: 'Nhập từ bảng tính CSV/Excel',
        assetGroup: inferAssetGroup(category, acct),
        accountName: acct,
        accountCode: '1903 8421 0940 12',
        recordedAt,
        isoDate: recordedAt.slice(0, 10),
        amountVnd: amount,
        feeVnd: fee,
        status: normalizeStatus(statusRaw ?? 'reconciled'),
        taxDeductible: false,
        taxNote: 'Chờ phân loại thuế sau nhập liệu',
        bankRef: `CSV${Date.now().toString().slice(-7)}${i}`,
        settlementChannel: 'Nhập đối soát CSV / Excel',
        auditTrail: [{ time: recordedAt.slice(11, 16) || '10:00', step: 'Nhập dòng giao dịch từ CSV/TSV' }],
      },
    };
  });
}

export const TableImportModal: React.FC<TableImportModalProps> = ({
  open,
  onClose,
  onImportRows,
}) => {
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parseImportText(rawText), [rawText]);
  const validRows = useMemo(
    () => parsed.filter((r): r is ParsedRow & { tx: WealthTransaction } => r.valid && Boolean(r.tx)),
    [parsed]
  );
  const errorCount = parsed.length - validRows.length;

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
    e.target.value = '';
  };

  const handleCommit = () => {
    if (validRows.length === 0) return;
    onImportRows(validRows.map((r) => r.tx));
    setRawText('');
    setFileName(null);
    onClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      size="lg"
      title="Nhập lệnh giao dịch từ CSV / JSON"
      subtitle="Hỗ trợ tệp .csv, .json hoặc dán trực tiếp từ Excel"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            {validRows.length} dòng hợp lệ
            {errorCount > 0 ? ` · ${errorCount} dòng lỗi` : ''}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              disabled={validRows.length === 0}
              icon={<Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              onClick={handleCommit}
            >
              Nhập {validRows.length > 0 ? `${validRows.length} lệnh` : 'dữ liệu'}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.json,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="compact"
              icon={<FileUp className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Chọn tệp .csv / .json
            </Button>
            {fileName && (
              <span className="font-mono text-xs text-ink-secondary truncate max-w-[200px]">
                {fileName}
              </span>
            )}
          </div>

          <Button
            variant="ghost"
            size="compact"
            onClick={() => {
              setRawText(SAMPLE_PASTE);
              setFileName(null);
            }}
          >
            Dán mẫu 2 dòng
          </Button>
        </div>

        <div>
          <label
            htmlFor="import-ledger-input"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Nội dung CSV / TSV / JSON (Mã lệnh, Hạng mục, Tài khoản, YYYY-MM-DD HH:mm, Số tiền)
          </label>
          <textarea
            id="import-ledger-input"
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Dán dòng từ Excel/Sheets hoặc mảng JSON..."
            className="w-full rounded-[8px] bg-canvas border border-line px-3 py-2.5 font-mono text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none ledger-scroll"
          />
        </div>

        {parsed.length > 0 && (
          <div className="rounded-[8px] border border-line bg-canvas overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs">
              <span className="font-medium text-ink-secondary">Xem trước đối soát</span>
              <span className="font-mono tabular-nums text-ink-muted">{parsed.length} dòng đọc được</span>
            </div>
            <div className="max-h-[210px] overflow-y-auto ledger-scroll divide-y divide-line">
              {parsed.map((row) => (
                <div
                  key={row.line}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-ink-muted">#{row.line}</span>
                      {row.valid && row.tx ? (
                        <span className="font-medium text-ink-primary truncate">
                          {row.tx.id} · {row.tx.category}
                        </span>
                      ) : (
                        <span className="text-status-bad">{row.error}</span>
                      )}
                    </div>
                    {row.valid && row.tx && (
                      <div className="font-mono text-[11px] text-ink-muted pl-6">
                        {row.tx.accountName} · {row.tx.recordedAt}
                      </div>
                    )}
                  </div>
                  {row.valid && row.tx && (
                    <span
                      className={`font-mono tabular-nums font-medium shrink-0 ${
                        row.tx.amountVnd >= 0 ? 'text-status-ok' : 'text-ink-primary'
                      }`}
                    >
                      {formatVnd(row.tx.amountVnd, true)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </OverlaySurface>
  );
};
