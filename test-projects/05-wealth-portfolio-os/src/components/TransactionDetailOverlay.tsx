import React, { useState } from 'react';
import { Download, Lock, Tag } from 'lucide-react';
import { RoleKey, STATUS_META, WealthTransaction } from '../data/wealthData';
import { formatVnd } from '../lib/format';
import { Button, ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface, useRetainedValue } from './ui/OverlaySurface';
import { StatusBadge } from './ui/StatusBadge';

export interface TransactionDetailOverlayProps {
  transaction: WealthTransaction | null;
  role: RoleKey;
  onClose: () => void;
  onToggleTaxDeductible: (txId: string) => void;
}

export const TransactionDetailOverlay: React.FC<TransactionDetailOverlayProps> = ({
  transaction,
  role,
  onClose,
  onToggleTaxDeductible,
}) => {
  // Retain last non-null transaction throughout exit transition for single-stage intact exit
  const retainedTx = useRetainedValue(transaction);
  const [receiptState, setReceiptState] = useState<ButtonActionState>('idle');

  const isReadOnly = role === 'auditor';

  const handleExportReceipt = () => {
    if (!retainedTx) return;
    setReceiptState('loading');
    window.setTimeout(() => {
      const receipt = [
        `BIÊN LAI ĐỐI SOÁT — VỐN LÕI CORELEDGER`,
        `Mã lệnh: ${retainedTx.id}`,
        `Hạng mục: ${retainedTx.category}`,
        `Diễn giải: ${retainedTx.fundOrCounterparty}`,
        `Tài khoản: ${retainedTx.accountName} (${retainedTx.accountCode})`,
        `Thời gian: ${retainedTx.recordedAt}`,
        `Số tiền: ${formatVnd(retainedTx.amountVnd, true)}`,
        `Phí giao dịch: ${formatVnd(retainedTx.feeVnd)}`,
        `Trạng thái: ${STATUS_META[retainedTx.status].label}`,
        `Mã tham chiếu NH: ${retainedTx.bankRef}`,
        `Khấu trừ thuế: ${retainedTx.taxDeductible ? 'Có' : 'Không'}`,
      ].join('\n');

      const blob = new Blob([`\uFEFF${receipt}`], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bien-lai-${retainedTx.id.toLowerCase()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setReceiptState('success');
      window.setTimeout(() => setReceiptState('idle'), 1200);
    }, 320);
  };

  return (
    <OverlaySurface
      open={Boolean(transaction)}
      onClose={onClose}
      placement="drawer-right"
      size="md"
      title={retainedTx ? retainedTx.category : 'Chi tiết lệnh'}
      subtitle={retainedTx ? `${retainedTx.id} · ${retainedTx.recordedAt}` : undefined}
      footer={
        retainedTx ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              disabled={isReadOnly}
              title={isReadOnly ? 'Chỉ dành cho chủ sở hữu' : 'Đổi trạng thái khấu trừ thuế'}
              icon={
                isReadOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
                ) : (
                  <Tag className="h-3.5 w-3.5 text-brass" strokeWidth={1.4} aria-hidden="true" />
                )
              }
              onClick={() => onToggleTaxDeductible(retainedTx.id)}
            >
              {retainedTx.taxDeductible ? 'Bỏ thẻ thuế' : 'Đánh dấu khấu trừ thuế'}
            </Button>

            <Button
              variant="primary"
              actionState={receiptState}
              icon={<Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              onClick={handleExportReceipt}
            >
              Xuất biên lai
            </Button>
          </div>
        ) : null
      }
    >
      {retainedTx && (
        <div className="space-y-5">
          {/* Primary Amount & Status Header */}
          <div className="rounded-[8px] bg-elevated border border-line specular-top p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                  Giá trị ghi nhận
                </div>
                <div
                  className={`mt-1 font-mono text-2xl font-semibold tabular-nums leading-[1.25] ${
                    retainedTx.amountVnd > 0 ? 'text-status-ok' : 'text-ink-primary'
                  }`}
                >
                  {formatVnd(retainedTx.amountVnd, true)}
                </div>
              </div>
              <StatusBadge
                tone={STATUS_META[retainedTx.status].tone}
                label={STATUS_META[retainedTx.status].label}
              />
            </div>
            <p className="mt-2.5 text-xs leading-[1.5] text-ink-secondary">
              {retainedTx.fundOrCounterparty}
            </p>
          </div>

          {/* Settlement Metadata (Indented structural grouping) */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted mb-2">
              Thông tin đối soát
            </h3>
            <dl className="ml-1 pl-3.5 border-l border-line space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Mã lệnh hệ thống</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.id} label="mã lệnh" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Mã tham chiếu ngân hàng</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.bankRef} label="mã tham chiếu ngân hàng" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Tài khoản thụ hưởng</dt>
                <dd className="text-ink-primary text-right font-medium">
                  {retainedTx.accountName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Kênh thanh toán</dt>
                <dd className="text-ink-secondary text-right">{retainedTx.settlementChannel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Phí giao dịch</dt>
                <dd className="font-mono tabular-nums text-ink-primary">
                  {formatVnd(retainedTx.feeVnd)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-muted shrink-0">Phân loại thuế</dt>
                <dd className="text-right">
                  <span
                    className={`font-medium ${
                      retainedTx.taxDeductible ? 'text-brass' : 'text-ink-secondary'
                    }`}
                  >
                    {retainedTx.taxDeductible ? 'Đủ điều kiện khấu trừ' : 'Không khấu trừ'}
                  </span>
                  <div className="text-[11px] text-ink-muted mt-0.5 leading-[1.45]">
                    {retainedTx.taxNote}
                  </div>
                </dd>
              </div>
            </dl>
          </div>

          {/* Audit Timeline */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted mb-2">
              Nhật ký đối chiếu
            </h3>
            <ol className="ml-1 pl-3.5 border-l border-line space-y-3">
              {retainedTx.auditTrail.map((entry, idx) => (
                <li key={`${entry.time}-${idx}`} className="relative text-xs">
                  <span
                    className="absolute -left-[18px] top-1.5 h-1.5 w-1.5 rounded-full bg-brass"
                    aria-hidden="true"
                  />
                  <div className="font-mono text-[11px] tabular-nums text-ink-muted">
                    {retainedTx.isoDate} · {entry.time}
                  </div>
                  <div className="mt-0.5 text-ink-secondary leading-[1.45]">{entry.step}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
