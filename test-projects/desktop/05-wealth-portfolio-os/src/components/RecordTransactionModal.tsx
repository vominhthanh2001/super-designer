import React, { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  AssetCategoryId,
  AssetGroup,
  TransactionStatus,
  WealthTransaction,
} from '../data/wealthData';
import { formatVnd, vndToVietnameseWords } from '../lib/format';
import { Button } from './ui/Button';
import { Combobox } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';

export interface RecordTransactionModalProps {
  open: boolean;
  onClose: () => void;
  assetGroups: AssetGroup[];
  onCreateTransaction: (tx: WealthTransaction) => void;
}

type FlowDirection = 'outflow' | 'inflow';

export const RecordTransactionModal: React.FC<RecordTransactionModalProps> = ({
  open,
  onClose,
  assetGroups,
  onCreateTransaction,
}) => {
  const accounts = useMemo(
    () =>
      assetGroups.flatMap((g) =>
        g.subAccounts.map((acc) => ({
          id: acc.id,
          label: `${acc.name} (${acc.institution.split('·')[0].trim()})`,
          shortName: acc.name,
          accountCode: acc.accountCode,
          assetGroup: g.id as AssetCategoryId,
        }))
      ),
    [assetGroups]
  );

  const [direction, setDirection] = useState<FlowDirection>('outflow');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [amountInput, setAmountInput] = useState('15000000');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? 'acc-tcb-liq');
  const [status, setStatus] = useState<TransactionStatus>('reconciled');
  const [taxDeductible, setTaxDeductible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numericAmount = useMemo(() => {
    const digits = amountInput.replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }, [amountInput]);

  const signedAmount = direction === 'outflow' ? -numericAmount : numericAmount;
  const selectedAccount = accounts.find((a) => a.id === accountId) ?? accounts[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = category.trim();
    if (!trimmedTitle) {
      setErrorMsg('Nhập tên khoản thu, chi hoặc quỹ đầu tư.');
      return;
    }
    if (numericAmount <= 0) {
      setErrorMsg('Số tiền giao dịch phải lớn hơn 0 ₫.');
      return;
    }
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const isoDate = '2026-12-25';
    const seq = String(Math.floor(100 + Math.random() * 899));
    const tx: WealthTransaction = {
      id: `VL-2612-${seq}`,
      category: trimmedTitle,
      fundOrCounterparty:
        note.trim() ||
        (direction === 'inflow' ? 'Ghi nhận thu nhập mới' : 'Ghi nhận chi tiêu / góp quỹ mới'),
      assetGroup: selectedAccount?.assetGroup ?? 'stable_deposit',
      accountName: selectedAccount?.shortName ?? 'Tài khoản thanh toán chính',
      accountCode: selectedAccount?.accountCode ?? '1903 8421 0940 12',
      recordedAt: `${isoDate} ${hhmm}`,
      isoDate,
      amountVnd: signedAmount,
      feeVnd: 0,
      status,
      taxDeductible,
      taxNote: taxDeductible ? 'Đã gắn thẻ lưu hồ sơ giảm trừ thuế' : 'Giao dịch cá nhân ghi sổ trực tiếp',
      bankRef: `VL${Date.now().toString().slice(-10)}`,
      settlementChannel: 'Ghi nhận trực tiếp trên Vốn Lõi',
      auditTrail: [{ time: hhmm, step: 'Ghi nhận giao dịch mới vào sổ cá nhân' }],
    };

    onCreateTransaction(tx);
    setCategory('');
    setNote('');
    setAmountInput('15000000');
    setTaxDeductible(false);
    setErrorMsg(null);
    onClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      size="md"
      title="Ghi nhận giao dịch mới"
      subtitle="Kiểm tra kỹ số tiền bằng chữ và phí trước khi lưu"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            Phí giao dịch: <strong className="text-ink-primary">0 ₫</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              type="submit"
              form="record-tx-form"
              icon={<Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />}
            >
              Lưu vào sổ
            </Button>
          </div>
        </div>
      }
    >
      <form id="record-tx-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-ink-secondary">Loại dòng tiền</span>
          <SegmentedTabs<FlowDirection>
            ariaLabel="Chọn khoản chi hay khoản thu"
            size="compact"
            value={direction}
            onChange={setDirection}
            items={[
              { value: 'outflow', label: 'Khoản chi / Góp quỹ' },
              { value: 'inflow', label: 'Khoản thu' },
            ]}
          />
        </div>

        <div>
          <label
            htmlFor="record-tx-category"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Nội dung giao dịch
          </label>
          <input
            id="record-tx-category"
            type="text"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Ví dụ: Góp quỹ VCBF-FIF tháng 12 hoặc Thanh toán học phí"
            className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line px-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
          />
        </div>

        <div>
          <label
            htmlFor="record-tx-amount"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Số tiền (VND)
          </label>
          <input
            id="record-tx-amount"
            type="text"
            inputMode="numeric"
            value={numericAmount > 0 ? new Intl.NumberFormat('vi-VN').format(numericAmount) : ''}
            onChange={(e) => {
              setAmountInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="0"
            className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line px-3 font-mono text-base sm:text-sm tabular-nums text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
          />
          {/* Human-first confirmation preview: spell out large VND amounts + upfront fee */}
          <div className="mt-2 rounded-[7px] bg-elevated border border-line px-3 py-2 space-y-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] text-ink-muted">Xác nhận giá trị</span>
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  direction === 'inflow' ? 'text-status-ok' : 'text-ink-primary'
                }`}
              >
                {numericAmount > 0 ? formatVnd(signedAmount, true) : '0 ₫'}
              </span>
            </div>
            <p className="text-xs leading-[1.45] text-brass">
              {vndToVietnameseWords(numericAmount)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-ink-secondary mb-1.5">
              Tài khoản thực hiện
            </span>
            <Combobox
              ariaLabel="Chọn tài khoản thực hiện"
              value={accountId}
              onChange={setAccountId}
              className="w-full"
              menuMinWidth="min-w-[260px]"
              options={accounts.map((acc) => ({
                value: acc.id,
                label: acc.shortName,
              }))}
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-ink-secondary mb-1.5">
              Trạng thái đối soát
            </span>
            <Combobox<TransactionStatus>
              ariaLabel="Chọn trạng thái đối soát"
              value={status}
              onChange={setStatus}
              align="right"
              className="w-full"
              menuMinWidth="min-w-[190px]"
              options={[
                { value: 'reconciled', label: 'Đã đối soát', dotColor: '#5DD39E' },
                { value: 'pending', label: 'Chờ đối soát', dotColor: '#E8B863' },
                { value: 'internal', label: 'Chuyển nội bộ', dotColor: '#BCC4D0' },
              ]}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="record-tx-note"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Ghi chú ngắn (không bắt buộc)
          </label>
          <input
            id="record-tx-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Đối tác, đợt thanh toán hoặc mã hóa đơn"
            className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line px-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
          />
        </div>

        <button
          type="button"
          onClick={() => setTaxDeductible((v) => !v)}
          className="flex items-center gap-2.5 min-h-[44px] sm:min-h-[34px] text-xs text-ink-secondary hover:text-ink-primary transition-colors duration-150"
        >
          <span
            className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border ${
              taxDeductible
                ? 'bg-brass-soft border-brass-border text-brass'
                : 'border-line-strong text-transparent'
            }`}
          >
            <Check className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span>Lưu chứng từ để khấu trừ / quyết toán thuế</span>
        </button>

        {errorMsg && (
          <p role="alert" className="text-xs leading-[1.45] text-status-bad">
            {errorMsg}
          </p>
        )}
      </form>
    </OverlaySurface>
  );
};
