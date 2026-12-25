import React, { useMemo, useRef, useState } from 'react';
import { FileUp, Upload } from 'lucide-react';
import { AssetCategoryId, TransactionStatus, WealthTransaction } from '../../data/wealthData';
import { formatUsd } from '../../lib/format';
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

const SAMPLE_PASTE = `LL-2612-085\tQuarterly Dividend Distribution (VIG)\tDividend Equities\t2026-12-25 09:30\t4250\t0\treconciled
LL-2612-086\tVanguard S&P 500 ETF Automated Buy\tVanguard S&P 500 ETF\t2026-12-25 11:00\t-8500\t0\tpending`;

function normalizeStatus(raw: string): TransactionStatus {
  const s = raw.trim().toLowerCase();
  if (s === 'pending' || s.includes('wait')) return 'pending';
  if (s === 'escrow' || s.includes('hold')) return 'escrow';
  if (s === 'reversed' || s.includes('refund')) return 'reversed';
  if (s === 'internal' || s.includes('sweep') || s.includes('transfer')) return 'internal';
  return 'reconciled';
}

function inferAssetGroup(category: string, account: string): AssetCategoryId {
  const text = `${category} ${account}`.toLowerCase();
  if (text.includes('vanguard') || text.includes('s&p') || text.includes('etf') || text.includes('voo')) {
    return 'index_etfs';
  }
  if (text.includes('dividend') || text.includes('equity') || text.includes('equities') || text.includes('fidelity')) {
    return 'dividend_equities';
  }
  if (text.includes('treasury') || text.includes('t-bill') || text.includes('cusip') || text.includes('bond')) {
    return 'treasuries';
  }
  return 'cash_reserves';
}

function parseUsdAmount(raw: string | undefined): number {
  if (!raw) return Number.NaN;
  const cleaned = raw.replace(/[$,\s]/g, '');
  if (!cleaned) return Number.NaN;
  return Number(cleaned);
}

function parseImportText(raw: string): ParsedRow[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // JSON array support
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (!Array.isArray(arr)) {
        return [{ line: 1, valid: false, error: 'JSON payload must be an array of entry objects' }];
      }
      return arr.map((item, idx) => {
        const amount = Number(item.amountUsd ?? item.amount ?? Number.NaN);
        const category = String(item.category ?? item.description ?? item.title ?? '').trim();
        if (!category || Number.isNaN(amount)) {
          return { line: idx + 1, valid: false, error: 'Missing description or valid USD amount' };
        }
        const id = String(item.id ?? `LL-IMP-${String(idx + 1).padStart(3, '0')}`).trim();
        const accountName = String(item.accountName ?? item.account ?? 'Mercury Checking').trim();
        const recordedAt = String(item.recordedAt ?? '2026-12-25 10:00').trim();
        const isoDate = recordedAt.slice(0, 10);
        return {
          line: idx + 1,
          valid: true,
          tx: {
            id,
            category,
            fundOrCounterparty: String(item.fundOrCounterparty ?? 'Imported from JSON statement').trim(),
            assetGroup: inferAssetGroup(category, accountName),
            accountName,
            accountCode: String(item.accountCode ?? '4082 9104 3318'),
            recordedAt,
            isoDate,
            amountUsd: amount,
            feeUsd: Number(item.feeUsd ?? item.fee ?? 0) || 0,
            status: normalizeStatus(String(item.status ?? 'reconciled')),
            taxDeductible: Boolean(item.taxDeductible),
            taxNote: String(item.taxNote ?? 'Imported via JSON ledger payload'),
            bankRef: String(item.bankRef ?? `IMP${Date.now().toString().slice(-8)}${idx}`),
            settlementChannel: 'Manual statement import',
            auditTrail: [{ time: recordedAt.slice(11, 16) || '10:00', step: 'Imported entry from JSON file' }],
          },
        };
      });
    } catch {
      return [{ line: 1, valid: false, error: 'Invalid JSON syntax' }];
    }
  }

  // Delimited CSV / TSV (Excel / Sheets paste) support
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const firstDelimiter = lines[0].includes('\t') ? '\t' : ',';

  const firstLower = lines[0].toLowerCase();
  const startIdx =
    firstLower.includes('entry id') || firstLower.startsWith('id') || firstLower.includes('description') ? 1 : 0;

  return lines.slice(startIdx).map((line, i) => {
    const cols = line
      .split(firstDelimiter)
      .map((c) => c.trim().replace(/^"(.*)"$/, '$1'));
    const [idRaw, category, accountName, recordedAtRaw, amountRaw, feeRaw, statusRaw] = cols;
    const amount = parseUsdAmount(amountRaw);
    if (!category || !amountRaw || Number.isNaN(amount)) {
      return {
        line: i + startIdx + 1,
        valid: false,
        error: 'Required columns: Entry ID, Description, Account, Date, Amount',
      };
    }
    const recordedAt = recordedAtRaw && recordedAtRaw.length >= 10 ? recordedAtRaw : '2026-12-25 10:00';
    const parsedFee = parseUsdAmount(feeRaw);
    const fee = Number.isNaN(parsedFee) ? 0 : Math.abs(parsedFee);
    const acct = accountName || 'Mercury Checking';
    return {
      line: i + startIdx + 1,
      valid: true,
      tx: {
        id: idRaw || `LL-IMP-${String(i + 1).padStart(3, '0')}`,
        category,
        fundOrCounterparty: 'Imported from CSV / spreadsheet',
        assetGroup: inferAssetGroup(category, acct),
        accountName: acct,
        accountCode: '4082 9104 3318',
        recordedAt,
        isoDate: recordedAt.slice(0, 10),
        amountUsd: amount,
        feeUsd: fee,
        status: normalizeStatus(statusRaw ?? 'reconciled'),
        taxDeductible: false,
        taxNote: 'Pending tax review after import',
        bankRef: `CSV${Date.now().toString().slice(-7)}${i}`,
        settlementChannel: 'CSV / Excel statement import',
        auditTrail: [{ time: recordedAt.slice(11, 16) || '10:00', step: 'Imported row from CSV/TSV' }],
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
      title="Import Ledger Entries (CSV / JSON)"
      subtitle="Upload a .csv or .json statement, or paste rows directly from Excel"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            {validRows.length} valid {validRows.length === 1 ? 'row' : 'rows'}
            {errorCount > 0 ? ` · ${errorCount} invalid` : ''}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={validRows.length === 0}
              icon={<Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              onClick={handleCommit}
            >
              Import {validRows.length > 0 ? `${validRows.length} Entries` : 'Entries'}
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
              Choose .csv / .json File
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
            Load 2 Sample Rows
          </Button>
        </div>

        <div>
          <label
            htmlFor="import-ledger-input"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            CSV / TSV / JSON Data (Entry ID, Description, Account, YYYY-MM-DD HH:mm, Amount USD)
          </label>
          <textarea
            id="import-ledger-input"
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste spreadsheet rows or a JSON array..."
            className="w-full rounded-[8px] bg-canvas border border-line px-3 py-2.5 font-mono text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none ledger-scroll"
          />
        </div>

        {parsed.length > 0 && (
          <div className="rounded-[8px] border border-line bg-canvas overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-3.5 py-2 text-xs">
              <span className="font-medium text-ink-secondary">Import Preview</span>
              <span className="font-mono tabular-nums text-ink-muted">
                {parsed.length} {parsed.length === 1 ? 'row' : 'rows'} parsed
              </span>
            </div>
            <div className="max-h-[210px] overflow-y-auto ledger-scroll divide-y divide-line">
              {parsed.map((row) => (
                <div
                  key={row.line}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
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
                      <div className="font-mono text-[11px] text-ink-muted pl-6 mt-0.5">
                        {row.tx.accountName} · {row.tx.recordedAt}
                      </div>
                    )}
                  </div>
                  {row.valid && row.tx && (
                    <span
                      className={`font-mono tabular-nums font-medium shrink-0 ${
                        row.tx.amountUsd >= 0 ? 'text-status-ok' : 'text-ink-primary'
                      }`}
                    >
                      {formatUsd(row.tx.amountUsd, true)}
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
