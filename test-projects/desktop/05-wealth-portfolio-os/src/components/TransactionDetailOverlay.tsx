import React, { useState } from 'react';
import { CheckCircle2, Download, Lock, Tag } from 'lucide-react';
import { RoleKey, STATUS_META, WealthTransaction } from '../data/wealthData';
import { formatVnd, vndToVietnameseWords } from '../lib/format';
import { Button, ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface, useRetainedValue } from './ui/OverlaySurface';
import { StatusBadge } from './ui/StatusBadge';

export interface TransactionDetailOverlayProps {
  transaction: WealthTransaction | null;
  role: RoleKey;
  onClose: () => void;
  onToggleTaxDeductible: (txId: string) => void;
  onMarkReconciled: (txId: string) => void;
}

export const TransactionDetailOverlay: React.FC<TransactionDetailOverlayProps> = ({
  transaction,
  role,
  onClose,
  onToggleTaxDeductible,
  onMarkReconciled,
}) => {
  // Retain last non-null transaction throughout exit transition for single-stage intact exit
  const retainedTx = useRetainedValue(transaction);
  const [receiptState, setReceiptState] = useState<ButtonActionState>('idle');

  const isReadOnly = role === 'auditor';
  const needsReconcile =
    retainedTx !== null && (retainedTx.status === 'pending' || retainedTx.status === 'escrow');

  const handleExportReceipt = () => {
    if (!retainedTx) return;
    setReceiptState('loading');
    window.setTimeout(() => {
      const receipt = [
        `BIÊN LAI ĐỐI SOÁT — VỐN LÕI`,
        `Mã giao dịch: ${retainedTx.id}`,
        `Hạng mục: ${retainedTx.category}`,
        `Diễn giải: ${retainedTx.fundOrCounterparty}`,
        `Tài khoản: ${retainedTx.accountName} (${retainedTx.accountCode})`,
        `Thời gian: ${retainedTx.recordedAt}`,
        `Số tiền: ${formatVnd(retainedTx.amountVnd, true)} (${vndToVietnameseWords(retainedTx.amountVnd)})`,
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
      title={retainedTx ? retainedTx.category : 'Chi tiết giao dịch'}
      subtitle={retainedTx ? `${retainedTx.id} · ${retainedTx.recordedAt}` : undefined}
      footer={
        retainedTx ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              disabled={isReadOnly}
              title={isReadOnly ? 'Đang bật chế độ chỉ xem' : 'Đổi trạng thái khấu trừ thuế'}
              icon={
                isReadOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
                ) : (
                  <Tag className="h-3.5 w-3.5 text-brass" strokeWidth={1.4} aria-hidden="true" />
                )
              }
              onClick={() => onToggleTaxDeductible(retainedTx.id)}
            >
              {retainedTx.taxDeductible ? 'Bỏ thẻ thuế' : 'Lưu thẻ thuế'}
            </Button>

            <div className="flex items-center gap-2">
              {needsReconcile && (
                <Button
                  variant="primary"
                  disabled={isReadOnly}
                  title={isReadOnly ? 'Đang bật chế độ chỉ xem' : 'Đánh dấu đã khớp sao kê'}
                  icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />}
                  onClick={() => onMarkReconciled(retainedTx.id)}
                >
                  Xác nhận đối soát
                </Button>
              )}

              <Button
                variant={needsReconcile ? 'secondary' : 'primary'}
                actionState={receiptState}
                icon={<Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                onClick={handleExportReceipt}
              >
                Xuất biên lai
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {retainedTx && (
        <div className="space-y-5">
          {/* Primary Amount + Vietnamese Words + Upfront Fee Clarity */}
          <div className="rounded-[8px] bg-elevated border border-line specular-top p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-ink-muted">Giá trị giao dịch</div>
                <div
                  className={`mt-1 font-mono text-2xl font-semibold tabular-nums leading-[1.25] ${
                    retainedTx.amountVnd > 0 ? 'text-status-ok' : 'text-ink-primary'
                  }`}
                >
                  {formatVnd(retainedTx.amountVnd, true)}
                </div>
                <div className="mt-1 text-xs leading-[1.45] text-brass">
                  {vndToVietnameseWords(retainedTx.amountVnd)}
                </div>
              </div>
              <StatusBadge
                tone={STATUS_META[retainedTx.status].tone}
                label={STATUS_META[retainedTx.status].label}
              />
            </div>
            <p className="mt-3 pt-2.5 border-t border-line text-xs leading-[1.5] text-ink-secondary">
              {retainedTx.fundOrCounterparty}
            </p>
          </div>

          {/* Settlement Metadata (Indented structural grouping; paste-worthy codes live cleanly here) */}
          <div>
            <h3 className="text-xs font-semibold text-ink-primary mb-2">
              Thông tin đối soát
            </h3>
            <dl className="ml-1 pl-3.5 border-l border-line space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Mã giao dịch</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.id} label="mã giao dịch" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Mã tham chiếu ngân hàng</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.bankRef} label="mã tham chiếu ngân hàng" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Số tài khoản</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.accountCode} label="số tài khoản" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Tài khoản thực hiện</dt>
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
                <dt className="text-ink-muted shrink-0">Hồ sơ thuế</dt>
                <dd className="text-right">
                  <span
                    className={`font-medium ${
                      retainedTx.taxDeductible ? 'text-brass' : 'text-ink-secondary'
                    }`}
                  >
                    {retainedTx.taxDeductible ? 'Đủ điều kiện giảm trừ' : 'Không áp dụng'}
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
            <h3 className="text-xs font-semibold text-ink-primary mb-2">
              Tiến trình ghi nhận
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
