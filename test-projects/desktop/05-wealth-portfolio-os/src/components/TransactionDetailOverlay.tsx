import React, { useState } from 'react';
import { CheckCircle2, Download, Lock, Tag } from 'lucide-react';
import { RoleKey, STATUS_META, WealthTransaction } from '../data/wealthData';
import { formatUsd, usdToEnglishWords } from '../lib/format';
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
        'LEDGERLINE RECONCILIATION RECEIPT',
        `Entry ID: ${retainedTx.id}`,
        `Description: ${retainedTx.category}`,
        `Memo: ${retainedTx.fundOrCounterparty}`,
        `Account: ${retainedTx.accountName} (${retainedTx.accountCode})`,
        `Recorded: ${retainedTx.recordedAt}`,
        `Amount: ${formatUsd(retainedTx.amountUsd, true)} (${usdToEnglishWords(retainedTx.amountUsd)})`,
        `Fee: ${formatUsd(retainedTx.feeUsd, false, true)}`,
        `Status: ${STATUS_META[retainedTx.status].label}`,
        `Bank Ref: ${retainedTx.bankRef}`,
        `Tax Deductible: ${retainedTx.taxDeductible ? 'Yes' : 'No'}`,
      ].join('\n');

      const blob = new Blob([`\uFEFF${receipt}`], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ledgerline-receipt-${retainedTx.id.toLowerCase()}.txt`;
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
      title={retainedTx ? retainedTx.category : 'Entry Details'}
      subtitle={retainedTx ? `${retainedTx.id} · ${retainedTx.recordedAt}` : undefined}
      footer={
        retainedTx ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              disabled={isReadOnly}
              title={isReadOnly ? 'Read-only mode is active' : 'Toggle tax-deductible tag'}
              icon={
                isReadOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
                ) : (
                  <Tag className="h-3.5 w-3.5 text-brass" strokeWidth={1.4} aria-hidden="true" />
                )
              }
              onClick={() => onToggleTaxDeductible(retainedTx.id)}
            >
              {retainedTx.taxDeductible ? 'Remove Tax Tag' : 'Tag Tax Deductible'}
            </Button>

            <div className="flex items-center gap-2">
              {needsReconcile && (
                <Button
                  variant="primary"
                  disabled={isReadOnly}
                  title={isReadOnly ? 'Read-only mode is active' : 'Mark statement matched'}
                  icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />}
                  onClick={() => onMarkReconciled(retainedTx.id)}
                >
                  Confirm Reconciled
                </Button>
              )}

              <Button
                variant={needsReconcile ? 'secondary' : 'primary'}
                actionState={receiptState}
                icon={<Download className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                onClick={handleExportReceipt}
              >
                Download Receipt
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {retainedTx && (
        <div className="space-y-5">
          {/* Primary Amount + English Words + Fee Clarity */}
          <div className="rounded-[8px] bg-elevated border border-line specular-top p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-ink-muted">Transaction Amount</div>
                <div
                  className={`mt-1 font-mono text-2xl font-semibold tabular-nums leading-[1.25] ${
                    retainedTx.amountUsd > 0 ? 'text-status-ok' : 'text-ink-primary'
                  }`}
                >
                  {formatUsd(retainedTx.amountUsd, true)}
                </div>
                <div className="mt-1 text-xs leading-[1.45] text-brass">
                  {usdToEnglishWords(retainedTx.amountUsd)}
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
              Reconciliation Details
            </h3>
            <dl className="ml-1 pl-3.5 border-l border-line space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Entry ID</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.id} label="entry ID" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Bank Reference</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.bankRef} label="bank reference" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Account Number</dt>
                <dd className="text-ink-primary">
                  <CopyableValue value={retainedTx.accountCode} label="account number" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Account</dt>
                <dd className="text-ink-primary text-right font-medium">
                  {retainedTx.accountName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Settlement Rail</dt>
                <dd className="text-ink-secondary text-right">{retainedTx.settlementChannel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Transaction Fee</dt>
                <dd className="font-mono tabular-nums text-ink-primary">
                  {formatUsd(retainedTx.feeUsd, false, true)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-muted shrink-0">Tax Record</dt>
                <dd className="text-right">
                  <span
                    className={`font-medium ${
                      retainedTx.taxDeductible ? 'text-brass' : 'text-ink-secondary'
                    }`}
                  >
                    {retainedTx.taxDeductible ? 'Tax-deductible' : 'Standard entry'}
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
            <h3 className="text-xs font-semibold text-ink-primary mb-2">Settlement Timeline</h3>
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
