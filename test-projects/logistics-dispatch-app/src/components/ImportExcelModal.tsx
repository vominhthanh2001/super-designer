import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { Waybill } from '../types';
import { formatKg, formatVnd } from '../utils/format';
import {
  ParsedImportRow,
  exportTemplateXlsx,
  parseExcelFile,
  parsePastedTsv,
  parsedRowToWaybill,
} from '../utils/excel';
import { Button } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';

interface ImportExcelModalProps {
  open: boolean;
  existingCodes: Set<string>;
  onClose: () => void;
  onImport: (rows: Waybill[]) => void;
}

export function ImportExcelModal({ open, existingCodes, onClose, onImport }: ImportExcelModalProps) {
  const [mode, setMode] = useState<'file' | 'paste'>('file');
  const [pasteText, setPasteText] = useState('');
  const [previewRows, setPreviewRows] = useState<ParsedImportRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setPreviewRows([]);
    setFileName('');
    setError('');
    setPasteText('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      const parsed = await parseExcelFile(file, existingCodes);
      if (parsed.length === 0) {
        setError('Không tìm thấy dòng dữ liệu hợp lệ trong sheet đầu tiên.');
      }
      setPreviewRows(parsed);
    } catch {
      setError('Không đọc được tệp. Hỗ trợ .xlsx, .xls, .csv hoặc .json đúng cấu trúc.');
      setPreviewRows([]);
    }
    e.target.value = '';
  };

  const handleParsePaste = () => {
    setError('');
    const parsed = parsePastedTsv(pasteText, existingCodes);
    if (parsed.length === 0) {
      setError('Cần tối thiểu 1 dòng tiêu đề và 1 dòng dữ liệu phân cách bằng Tab (Excel) hoặc dấu phẩy.');
      return;
    }
    setPreviewRows(parsed);
  };

  const validRows = previewRows.filter((r) => r.valid);

  const handleCommit = () => {
    if (validRows.length === 0) return;
    onImport(validRows.map(parsedRowToWaybill));
    handleClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={handleClose}
      placement="modal-center"
      maxWidthClass="max-w-3xl"
      ariaLabel="Nhập danh sách vận đơn từ Excel đối tác"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-line flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileSpreadsheet className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-ink truncate leading-[1.4]">
            Nhập bảng vận đơn từ Excel đối tác
          </h2>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng cửa sổ nhập Excel"
          className="h-11 w-11 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md border border-line hover:bg-subtle text-ink-2 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs
            ariaLabel="Phương thức nhập dữ liệu"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setError('');
            }}
            options={[
              { value: 'file', label: 'Tải file .xlsx / .csv' },
              { value: 'paste', label: 'Dán từ Excel / Sheets' },
            ]}
          />
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={exportTemplateXlsx}
          >
            Tải file mẫu .xlsx
          </Button>
        </div>

        {mode === 'file' ? (
          <div className="border border-dashed border-line-strong rounded-lg p-6 text-center bg-subtle/40">
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="w-6 h-6 text-ink-3 mx-auto mb-2" aria-hidden="true" />
            <p className="text-[13px] font-medium text-ink">
              {fileName ? `Đã chọn: ${fileName}` : 'Chọn bảng vận đơn .xlsx, .xls, .csv hoặc .json'}
            </p>
            <p className="text-[12px] text-ink-3 mt-1">
              Tự nhận diện cột: Mã vận đơn, Người gửi, Người nhận, Tuyến, Khối lượng, COD, Cước, Trạng thái.
            </p>
            <div className="mt-3">
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                Chọn tệp từ máy
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <textarea
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={'Mã vận đơn\tNgười gửi\tNgười nhận\tTỉnh gửi\tTỉnh nhận\tKhối lượng\tCOD\nTV2612-0910\tKho Bình Minh\tLê Văn Tài\tTP.HCM\tĐà Nẵng\t12.5\t1800000'}
              className="w-full font-mono text-[12px] rounded-md border border-line bg-surface p-3 text-ink placeholder:text-ink-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            />
            <Button variant="secondary" onClick={handleParsePaste}>
              Phân tích dữ liệu đã dán
            </Button>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-bad-line bg-bad-bg text-[13px] text-bad-ink">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-ink">
                Xem trước ({previewRows.length} dòng)
              </span>
              <span className="tabular-nums text-ink-2">
                <span className="text-ok-ink font-semibold">{validRows.length} hợp lệ</span> ·{' '}
                <span className={previewRows.length - validRows.length > 0 ? 'text-bad-ink font-semibold' : 'text-ink-3'}>
                  {previewRows.length - validRows.length} lỗi / trùng
                </span>
              </span>
            </div>
            <div className="border border-line rounded-md overflow-x-auto max-h-60">
              <table className="w-full text-left text-[12px] border-collapse">
                <thead className="sticky top-0 bg-subtle border-b border-line text-[11px] font-semibold uppercase text-ink-2">
                  <tr>
                    <th className="px-2.5 py-2">Mã đơn</th>
                    <th className="px-2.5 py-2">Người nhận</th>
                    <th className="px-2.5 py-2">Tuyến</th>
                    <th className="px-2.5 py-2 text-right">Khối lượng</th>
                    <th className="px-2.5 py-2 text-right">COD</th>
                    <th className="px-2.5 py-2">Kiểm tra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {previewRows.map((r) => (
                    <tr key={`${r.rowIndex}-${r.code}`} className={r.valid ? 'bg-surface' : 'bg-bad-bg/40'}>
                      <td className="px-2.5 py-1.5 font-mono font-medium text-ink whitespace-nowrap">{r.code}</td>
                      <td className="px-2.5 py-1.5 text-ink max-w-[160px] truncate">{r.receiverName || '—'}</td>
                      <td className="px-2.5 py-1.5 text-ink-2 whitespace-nowrap">
                        {r.originProvince} → {r.destProvince}
                      </td>
                      <td className="px-2.5 py-1.5 text-right text-ink-2 whitespace-nowrap">
                        {formatKg(r.weightKg)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right text-ink whitespace-nowrap">
                        {formatVnd(r.codAmount)}
                      </td>
                      <td className="px-2.5 py-1.5 whitespace-nowrap">
                        {r.valid ? (
                          <span className="inline-flex items-center gap-1 text-ok-ink font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Hợp lệ
                          </span>
                        ) : (
                          <span className="text-bad-ink font-medium">{r.issues.join(', ')}</span>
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

      <div className="px-4 sm:px-5 py-3 border-t border-line bg-surface safe-bottom flex items-center justify-end gap-2 shrink-0">
        <Button variant="secondary" onClick={handleClose}>
          Hủy
        </Button>
        <Button variant="primary" disabled={validRows.length === 0} onClick={handleCommit}>
          Nhập {validRows.length > 0 ? `${validRows.length} vận đơn hợp lệ` : ''}
        </Button>
      </div>
    </OverlaySurface>
  );
}
