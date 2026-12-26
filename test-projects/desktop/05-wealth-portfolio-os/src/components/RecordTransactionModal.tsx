import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Plus } from 'lucide-react';
import {
  AssetCategoryId,
  AssetGroup,
  TransactionStatus,
  WealthTransaction,
} from '../data/wealthData';
import { formatUsd, usdToEnglishWords } from '../lib/format';
import { Button } from './ui/Button';
import { Combobox } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';

export interface TransferMeta {
  fromAccountId: string;
  toAccountId: string;
  amountUsd: number;
}

export interface RecordTransactionModalProps {
  open: boolean;
  onClose: () => void;
  assetGroups: AssetGroup[];
  onCreateTransaction: (tx: WealthTransaction, transfer?: TransferMeta) => void;
}

type FlowDirection = 'outflow' | 'inflow' | 'transfer';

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
  const [amountInput, setAmountInput] = useState('2500');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? 'acc-mercury-chk');
  const [toAccountId, setToAccountId] = useState(accounts[2]?.id ?? accounts[1]?.id ?? 'acc-vanguard-voo');
  const [status, setStatus] = useState<TransactionStatus>('reconciled');
  const [taxDeductible, setTaxDeductible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numericAmount = useMemo(() => {
    const cleaned = amountInput.replace(/[^0-9.]/g, '');
    if (!cleaned) return 0;
    const parts = cleaned.split('.');
    const normalized = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [amountInput]);

  const isTransfer = direction === 'transfer';
  const signedAmount = direction === 'outflow' ? -numericAmount : numericAmount;
  const selectedAccount = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const destinationAccount = accounts.find((a) => a.id === toAccountId) ?? accounts[1] ?? accounts[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      setErrorMsg('Transaction amount must be greater than $0.00.');
      return;
    }
    if (isTransfer && selectedAccount?.id === destinationAccount?.id) {
      setErrorMsg('Choose a different destination account for a transfer or rebalance.');
      return;
    }
    const defaultTransferTitle =
      selectedAccount && destinationAccount
        ? `Rebalance Transfer: ${selectedAccount.shortName} → ${destinationAccount.shortName}`
        : 'Internal Portfolio Transfer';
    const trimmedTitle = category.trim() || (isTransfer ? defaultTransferTitle : '');
    if (!trimmedTitle) {
      setErrorMsg('Enter a description for this entry.');
      return;
    }
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const isoDate = '2026-12-25';
    const seq = String(Math.floor(100 + Math.random() * 899));
    const targetAcc = isTransfer ? destinationAccount : selectedAccount;

    const tx: WealthTransaction = {
      id: `LL-2612-${seq}`,
      category: trimmedTitle,
      fundOrCounterparty:
        note.trim() ||
        (isTransfer
          ? `Moved from ${selectedAccount?.shortName} to ${destinationAccount?.shortName}`
          : direction === 'inflow'
            ? 'Direct income entry'
            : 'Direct expense or allocation entry'),
      assetGroup: targetAcc?.assetGroup ?? 'cash_reserves',
      accountName: targetAcc?.shortName ?? 'Mercury Checking',
      accountCode: targetAcc?.accountCode ?? '4082 9104 3318',
      recordedAt: `${isoDate} ${hhmm}`,
      isoDate,
      amountUsd: signedAmount,
      feeUsd: 0,
      status: isTransfer ? 'internal' : status,
      taxDeductible: isTransfer ? false : taxDeductible,
      taxNote: isTransfer
        ? 'Internal rebalance transfer · Neutral to total net worth'
        : taxDeductible
          ? 'Flagged for tax deduction documentation'
          : 'Manual personal ledger entry · $0.00 fee',
      bankRef: `LL${Date.now().toString().slice(-10)}`,
      settlementChannel: isTransfer ? 'Internal allocation rebalance' : 'Recorded directly in Ledgerline',
      auditTrail: [
        {
          time: hhmm,
          step: isTransfer
            ? `Transferred ${formatUsd(numericAmount)} from ${selectedAccount?.shortName} to ${destinationAccount?.shortName}`
            : 'Posted new entry to personal wealth ledger',
        },
      ],
    };

    onCreateTransaction(
      tx,
      isTransfer && selectedAccount && destinationAccount
        ? {
            fromAccountId: selectedAccount.id,
            toAccountId: destinationAccount.id,
            amountUsd: numericAmount,
          }
        : undefined
    );
    setCategory('');
    setNote('');
    setAmountInput('2500');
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
      title={isTransfer ? 'Record Transfer / Rebalance' : 'Record Entry'}
      subtitle="Verify the spelled-out USD amount and zero fee before posting"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            Processing: <strong className="text-ink-primary">$0.00 fee</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              form="record-tx-form"
              icon={
                isTransfer ? (
                  <ArrowRightLeft className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                )
              }
            >
              {isTransfer ? 'Post Transfer' : 'Record Entry'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="record-tx-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-medium text-ink-secondary">Flow Direction</span>
          <SegmentedTabs<FlowDirection>
            ariaLabel="Select outflow, inflow, or transfer"
            size="compact"
            value={direction}
            onChange={(next) => {
              setDirection(next);
              setErrorMsg(null);
            }}
            items={[
              { value: 'outflow', label: 'Outflow' },
              { value: 'inflow', label: 'Inflow' },
              { value: 'transfer', label: 'Transfer' },
            ]}
          />
        </div>

        <div>
          <label
            htmlFor="record-tx-category"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Description {isTransfer ? '(optional)' : ''}
          </label>
          <input
            id="record-tx-category"
            type="text"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={
              isTransfer
                ? `Rebalance: ${selectedAccount?.shortName} → ${destinationAccount?.shortName}`
                : 'e.g., Vanguard S&P 500 ETF buy or Quarterly advisory retainer'
            }
            className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line px-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
          />
        </div>

        <div>
          <label
            htmlFor="record-tx-amount"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Amount (USD)
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-muted"
              aria-hidden="true"
            >
              $
            </span>
            <input
              id="record-tx-amount"
              type="text"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value.replace(/[^0-9.,]/g, ''));
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="0.00"
              className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line pl-7 pr-3 font-mono text-base sm:text-sm tabular-nums text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
            />
          </div>

          {/* Live USD-to-words confirmation + upfront $0.00 fee */}
          <div className="mt-2.5 rounded-[7px] bg-elevated border border-line px-3.5 py-2.5 space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] text-ink-muted">
                {isTransfer ? 'Internal transfer · $0.00 fee' : 'Amount confirmation · $0.00 fee'}
              </span>
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${
                  direction === 'inflow'
                    ? 'text-status-ok'
                    : isTransfer
                      ? 'text-brass'
                      : 'text-ink-primary'
                }`}
              >
                {numericAmount > 0
                  ? isTransfer
                    ? formatUsd(numericAmount)
                    : formatUsd(signedAmount, true)
                  : '$0.00'}
              </span>
            </div>
            <p className="text-xs leading-[1.45] text-brass">
              {usdToEnglishWords(numericAmount)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-ink-secondary mb-1.5">
              {isTransfer ? 'From Account' : 'Account'}
            </span>
            <Combobox
              ariaLabel={isTransfer ? 'Select source account' : 'Select account'}
              value={accountId}
              onChange={(val) => {
                setAccountId(val);
                if (errorMsg) setErrorMsg(null);
              }}
              className="w-full"
              menuMinWidth="min-w-[240px]"
              options={accounts.map((acc) => ({
                value: acc.id,
                label: acc.shortName,
              }))}
            />
          </div>

          {isTransfer ? (
            <div>
              <span className="block text-xs font-medium text-ink-secondary mb-1.5">
                To Account
              </span>
              <Combobox
                ariaLabel="Select destination account"
                value={toAccountId}
                onChange={(val) => {
                  setToAccountId(val);
                  if (errorMsg) setErrorMsg(null);
                }}
                align="right"
                className="w-full"
                menuMinWidth="min-w-[240px]"
                options={accounts.map((acc) => ({
                  value: acc.id,
                  label: acc.shortName,
                }))}
              />
            </div>
          ) : (
            <div>
              <span className="block text-xs font-medium text-ink-secondary mb-1.5">
                Reconciliation Status
              </span>
              <Combobox<TransactionStatus>
                ariaLabel="Select reconciliation status"
                value={status}
                onChange={setStatus}
                align="right"
                className="w-full"
                menuMinWidth="min-w-[180px]"
                options={[
                  { value: 'reconciled', label: 'Reconciled', dotColor: '#5DD39E' },
                  { value: 'pending', label: 'Pending', dotColor: '#E8B863' },
                  { value: 'internal', label: 'Internal', dotColor: '#BCC4D0' },
                ]}
              />
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="record-tx-note"
            className="block text-xs font-medium text-ink-secondary mb-1.5"
          >
            Counterparty or Memo (optional)
          </label>
          <input
            id="record-tx-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Invoice number, share count, or settlement memo"
            className="h-11 sm:h-9 w-full rounded-[6px] bg-canvas border border-line px-3 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted focus:border-brass focus:outline-none transition-colors duration-150"
          />
        </div>

        {!isTransfer && (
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
            <span>Flag receipt as tax-deductible for year-end filing</span>
          </button>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs leading-[1.45] text-status-bad">
            {errorMsg}
          </p>
        )}
      </form>
    </OverlaySurface>
  );
};
