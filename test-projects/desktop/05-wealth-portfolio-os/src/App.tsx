import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Eye, Lock, RefreshCw } from 'lucide-react';
import { AllocationWorkbench } from './components/AllocationWorkbench';
import { AssetAllocationRail } from './components/AssetAllocationRail';
import { NetWorthCanvasChart } from './components/NetWorthCanvasChart';
import { LivePortfolioDelta, NetWorthStrip } from './components/NetWorthStrip';
import { RecordTransactionModal, TransferMeta } from './components/RecordTransactionModal';
import { LoadingSkeletonView, OfflineSafetyBanner } from './components/SystemStateViews';
import { TransactionDetailOverlay } from './components/TransactionDetailOverlay';
import { BrandLogo } from './components/ui/BrandLogo';
import { Button, ButtonActionState } from './components/ui/Button';
import { Combobox } from './components/ui/Combobox';
import { DataTable } from './components/ui/DataTable';
import { PageTransition } from './components/ui/PageTransition';
import { SegmentedTabs } from './components/ui/SegmentedTabs';
import { ToastHost, ToastNotice } from './components/ui/ToastHost';
import { smoothScrollTo, useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  AssetCategoryId,
  AssetGroup,
  BASE_SERIES,
  filterTransactionsByPeriod,
  INITIAL_ASSET_GROUPS,
  INITIAL_TRANSACTIONS,
  PERIOD_BENCHMARKS,
  PeriodKey,
  RoleKey,
  TransactionStatus,
  ViewTabKey,
  WealthTransaction,
} from './data/wealthData';
import { formatUsdCompact } from './lib/format';

const DRAFT_STORAGE_KEY = 'ledgerline-offline-draft';
const DEFAULT_OFFLINE_DRAFT =
  'Plan to deploy $10,000 into Vanguard S&P 500 ETF on the first trading day next month.';
const BASELINE_MONTHLY_CORE_SPEND = 30_000;

export default function App() {
  useSmoothScroll();

  const [activeTab, setActiveTab] = useState<ViewTabKey>('overview');
  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [role, setRole] = useState<RoleKey>('owner');

  // Authentic browser connectivity detection (zero QA simulator chrome)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncBtnState, setSyncBtnState] = useState<ButtonActionState>('idle');

  const [assetGroups, setAssetGroups] = useState<AssetGroup[]>(INITIAL_ASSET_GROUPS);
  const [transactions, setTransactions] = useState<WealthTransaction[]>(INITIAL_TRANSACTIONS);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [externalStatusFilter, setExternalStatusFilter] = useState<TransactionStatus | 'all'>('all');
  const [assetFilter, setAssetFilter] = useState<AssetCategoryId | 'all'>('all');

  // Spatial causality live feedback cues (delta pills, arrival row highlights, spring badge pops)
  const [liveDelta, setLiveDelta] = useState<LivePortfolioDelta | null>(null);
  const [arrivedRowIds, setArrivedRowIds] = useState<Set<string>>(new Set());
  const [ledgerPulseSeq, setLedgerPulseSeq] = useState(0);
  const [filterPulseSeq, setFilterPulseSeq] = useState(0);
  const [allocationLiveDot, setAllocationLiveDot] = useState(false);

  const deltaTimerRef = useRef<number | null>(null);
  const arrivalTimerRef = useRef<number | null>(null);
  const deltaSeqRef = useRef(0);

  const [offlineDraft, setOfflineDraft] = useState<string>(() => {
    try {
      return window.localStorage.getItem(DRAFT_STORAGE_KEY) || DEFAULT_OFFLINE_DRAFT;
    } catch {
      return DEFAULT_OFFLINE_DRAFT;
    }
  });
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (deltaTimerRef.current !== null) window.clearTimeout(deltaTimerRef.current);
      if (arrivalTimerRef.current !== null) window.clearTimeout(arrivalTimerRef.current);
    };
  }, []);

  const triggerLiveDelta = (delta: Omit<LivePortfolioDelta, 'seq'>) => {
    deltaSeqRef.current += 1;
    setLiveDelta({ ...delta, seq: deltaSeqRef.current });
    if (deltaTimerRef.current !== null) window.clearTimeout(deltaTimerRef.current);
    deltaTimerRef.current = window.setTimeout(() => setLiveDelta(null), 4200);
  };

  const highlightArrivedRows = (ids: string[]) => {
    if (ids.length === 0) return;
    setArrivedRowIds(new Set(ids));
    setLedgerPulseSeq((s) => s + 1);
    if (arrivalTimerRef.current !== null) window.clearTimeout(arrivalTimerRef.current);
    arrivalTimerRef.current = window.setTimeout(() => setArrivedRowIds(new Set()), 2500);
  };

  const handleChangeDraft = (val: string) => {
    setOfflineDraft(val);
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, val);
    } catch {
      // Ignore storage quota errors in restricted webviews
    }
  };

  const pushToast = (notice: Omit<ToastNotice, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...notice, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Authentic user-triggered sync action (geometry-matched skeleton + in-place button morph)
  const handleSyncStatements = () => {
    if (!navigator.onLine) {
      setIsOnline(false);
      setSyncBtnState('error');
      window.setTimeout(() => setSyncBtnState('idle'), 1400);
      return;
    }
    setSyncBtnState('loading');
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      setSyncBtnState('success');
      window.setTimeout(() => setSyncBtnState('idle'), 1200);
    }, 480);
  };

  const handleRetryConnectivity = () => {
    const nowOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    setIsOnline(nowOnline);
    return nowOnline;
  };

  // Live portfolio totals derived from assetGroups + newly recorded/imported session deltas
  const initialTxIds = useMemo(() => new Set(INITIAL_TRANSACTIONS.map((t) => t.id)), []);
  const sessionNetDeltaUsd = useMemo(
    () =>
      transactions
        .filter((tx) => !initialTxIds.has(tx.id) && tx.status !== 'internal')
        .reduce((sum, tx) => sum + tx.amountUsd, 0),
    [transactions, initialTxIds]
  );

  const sessionSpendableDeltaUsd = useMemo(
    () =>
      transactions
        .filter(
          (tx) =>
            !initialTxIds.has(tx.id) &&
            tx.assetGroup === 'cash_reserves' &&
            tx.status !== 'internal'
        )
        .reduce((sum, tx) => sum + tx.amountUsd, 0),
    [transactions, initialTxIds]
  );

  const baseHoldingsUsd = useMemo(
    () =>
      assetGroups.reduce(
        (sum, group) => sum + group.subAccounts.reduce((s, acc) => s + acc.balanceUsd, 0),
        0
      ),
    [assetGroups]
  );

  const totalNetWorthUsd = baseHoldingsUsd + sessionNetDeltaUsd;

  const spendableCashUsd = useMemo(() => {
    const baseSpendable = assetGroups.reduce(
      (sum, g) =>
        sum +
        g.subAccounts
          .filter((a) => a.spendableNow)
          .reduce((s, a) => s + a.balanceUsd, 0),
      0
    );
    return Math.max(0, baseSpendable + sessionSpendableDeltaUsd);
  }, [assetGroups, sessionSpendableDeltaUsd]);

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period),
    [transactions, period]
  );

  const entryCountByAsset = useMemo(() => {
    const counts: Record<AssetCategoryId, number> = {
      cash_reserves: 0,
      index_etfs: 0,
      dividend_equities: 0,
      treasuries: 0,
    };
    periodTransactions.forEach((tx) => {
      counts[tx.assetGroup] = (counts[tx.assetGroup] ?? 0) + 1;
    });
    return counts;
  }, [periodTransactions]);

  const visibleLedgerCount = useMemo(
    () =>
      assetFilter === 'all'
        ? periodTransactions.length
        : periodTransactions.filter((t) => t.assetGroup === assetFilter).length,
    [periodTransactions, assetFilter]
  );

  const { inflowUsd, outflowUsd, netCashflowUsd, savingsRatePct, pendingCount } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    let pending = 0;
    periodTransactions.forEach((tx) => {
      if (tx.status === 'pending' || tx.status === 'escrow') pending += 1;
      if (tx.status === 'internal' || tx.status === 'reversed') return;
      if (tx.amountUsd > 0) inflow += tx.amountUsd;
      else outflow += Math.abs(tx.amountUsd);
    });
    const net = inflow - outflow;
    const rate = inflow > 0 ? Math.max(0, (net / inflow) * 100) : 0;
    return {
      inflowUsd: inflow,
      outflowUsd: outflow,
      netCashflowUsd: net,
      savingsRatePct: rate,
      pendingCount: pending,
    };
  }, [periodTransactions]);

  const { emergencyReserveUsd, emergencyMonths } = useMemo(() => {
    const liquidGroup = assetGroups.find((g) => g.id === 'cash_reserves');
    const liquidUsd = liquidGroup
      ? liquidGroup.subAccounts.reduce((s, a) => s + a.balanceUsd, 0)
      : 0;
    return {
      emergencyReserveUsd: liquidUsd,
      emergencyMonths: liquidUsd / BASELINE_MONTHLY_CORE_SPEND,
    };
  }, [assetGroups]);

  const liveSeries = useMemo(() => {
    const base = BASE_SERIES[period];
    if (base.length === 0) return [];
    return base.map((pt, idx) => {
      if (idx !== base.length - 1) return pt;
      return {
        ...pt,
        netWorthUsd: totalNetWorthUsd,
        inflowUsd: Math.max(pt.inflowUsd, inflowUsd),
        outflowUsd: Math.max(pt.outflowUsd, outflowUsd),
        netCashflowUsd: pt.netCashflowUsd + sessionNetDeltaUsd,
      };
    });
  }, [period, totalNetWorthUsd, inflowUsd, outflowUsd, sessionNetDeltaUsd]);

  const { netWorthDeltaUsd, netWorthDeltaPct } = useMemo(() => {
    if (liveSeries.length < 2) return { netWorthDeltaUsd: 0, netWorthDeltaPct: 0 };
    const first = liveSeries[0].netWorthUsd;
    const last = liveSeries[liveSeries.length - 1].netWorthUsd;
    const delta = last - first;
    return {
      netWorthDeltaUsd: delta,
      netWorthDeltaPct: first > 0 ? (delta / first) * 100 : 0,
    };
  }, [liveSeries]);

  const selectedTx = useMemo(
    () => transactions.find((t) => t.id === selectedTxId) ?? null,
    [transactions, selectedTxId]
  );

  // Cross-filter asset class from Overview allocation rail or DataTable
  const handleToggleAssetFilter = (groupId: AssetCategoryId) => {
    setAssetFilter((cur) => (cur === groupId ? 'all' : groupId));
    setLedgerPulseSeq((s) => s + 1);
    setFilterPulseSeq((s) => s + 1);
  };

  const handleAssetFilterChange = (val: AssetCategoryId | 'all') => {
    setAssetFilter(val);
    setLedgerPulseSeq((s) => s + 1);
    setFilterPulseSeq((s) => s + 1);
  };

  const handleInspectAssetLedger = (groupId: AssetCategoryId) => {
    setAssetFilter(groupId);
    setActiveTab('ledger');
    setLedgerPulseSeq((s) => s + 1);
    setFilterPulseSeq((s) => s + 1);
  };

  // Optimistic tax-deductible toggle with Undo toast
  const handleToggleTaxDeductible = (txId: string) => {
    if (role === 'auditor') return;
    const prevList = transactions;
    const target = prevList.find((t) => t.id === txId);
    if (!target) return;
    const nextVal = !target.taxDeductible;

    setTransactions((cur) =>
      cur.map((tx) => (tx.id === txId ? { ...tx, taxDeductible: nextVal } : tx))
    );
    highlightArrivedRows([txId]);

    pushToast({
      tone: 'undo',
      message: nextVal
        ? `Marked ${target.id} as tax-deductible.`
        : `Removed tax tag from ${target.id}.`,
      actionLabel: 'Undo',
      onAction: () => setTransactions(prevList),
    });
  };

  // Mark single or multiple pending/escrow items as reconciled with Undo rollback
  const handleReconcileIds = (ids: string[]) => {
    if (role === 'auditor' || ids.length === 0) return;
    const prevList = transactions;
    const idSet = new Set(ids);
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setTransactions((cur) =>
      cur.map((tx) =>
        idSet.has(tx.id)
          ? {
              ...tx,
              status: 'reconciled',
              auditTrail: [...tx.auditTrail, { time: hhmm, step: 'Manually confirmed reconciled against statement' }],
            }
          : tx
      )
    );
    highlightArrivedRows(ids);
    triggerLiveDelta({
      label: `Reconciled ${ids.length} ${ids.length === 1 ? 'entry' : 'entries'}`,
      netWorthUsd: 0,
      spendableUsd: 0,
      cashflowUsd: 0,
    });

    pushToast({
      tone: 'undo',
      message:
        ids.length === 1
          ? `Reconciled entry ${ids[0]}.`
          : `Reconciled ${ids.length} selected entries.`,
      actionLabel: 'Undo',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleBulkToggleTax = (ids: string[]) => {
    if (role === 'auditor' || ids.length === 0) return;
    const prevList = transactions;
    const idSet = new Set(ids);
    setTransactions((cur) =>
      cur.map((tx) => (idSet.has(tx.id) ? { ...tx, taxDeductible: !tx.taxDeductible } : tx))
    );
    highlightArrivedRows(ids);
    pushToast({
      tone: 'undo',
      message: `Updated tax tag for ${ids.length} ${ids.length === 1 ? 'entry' : 'entries'}.`,
      actionLabel: 'Undo',
      onAction: () => setTransactions(prevList),
    });
  };

  // Record entry OR internal rebalance transfer with live +delta cues + arrival row highlight + Undo
  const handleCreateTransaction = (tx: WealthTransaction, transfer?: TransferMeta) => {
    if (role === 'auditor') return;
    const prevList = transactions;
    const prevGroups = assetGroups;

    setTransactions((cur) => [tx, ...cur]);
    highlightArrivedRows([tx.id]);

    if (transfer) {
      let spendableDelta = 0;
      let liquidDelta = 0;
      prevGroups.forEach((group) => {
        group.subAccounts.forEach((acc) => {
          if (acc.id === transfer.fromAccountId) {
            if (acc.spendableNow) spendableDelta -= transfer.amountUsd;
            if (group.id === 'cash_reserves') liquidDelta -= transfer.amountUsd;
          }
          if (acc.id === transfer.toAccountId) {
            if (acc.spendableNow) spendableDelta += transfer.amountUsd;
            if (group.id === 'cash_reserves') liquidDelta += transfer.amountUsd;
          }
        });
      });

      setAssetGroups((cur) =>
        cur.map((group) => ({
          ...group,
          subAccounts: group.subAccounts.map((acc) => {
            if (acc.id === transfer.fromAccountId) {
              return { ...acc, balanceUsd: Math.max(0, acc.balanceUsd - transfer.amountUsd) };
            }
            if (acc.id === transfer.toAccountId) {
              return { ...acc, balanceUsd: acc.balanceUsd + transfer.amountUsd };
            }
            return acc;
          }),
        }))
      );

      setAllocationLiveDot(true);
      triggerLiveDelta({
        label: `Transfer posted · ${formatUsdCompact(transfer.amountUsd)}`,
        netWorthUsd: 0,
        spendableUsd: spendableDelta,
        cashflowUsd: 0,
        runwayMonthsDelta: liquidDelta / BASELINE_MONTHLY_CORE_SPEND,
      });

      pushToast({
        tone: 'undo',
        message: `Posted transfer "${tx.category}" (${formatUsdCompact(transfer.amountUsd)}).`,
        actionLabel: 'Undo',
        onAction: () => {
          setTransactions(prevList);
          setAssetGroups(prevGroups);
        },
      });
      return;
    }

    const isInternal = tx.status === 'internal';
    const spendDelta = !isInternal && tx.assetGroup === 'cash_reserves' ? tx.amountUsd : 0;
    const nwDelta = isInternal ? 0 : tx.amountUsd;
    triggerLiveDelta({
      label: `Posted ${formatUsdCompact(tx.amountUsd, true)}`,
      netWorthUsd: nwDelta,
      spendableUsd: spendDelta,
      cashflowUsd: nwDelta,
    });

    pushToast({
      tone: 'undo',
      message: `Recorded "${tx.category}" in your ledger.`,
      actionLabel: 'Undo',
      onAction: () => setTransactions(prevList),
    });
  };

  // One-click rebalance transfer from AllocationWorkbench (moves between Mercury Checking & target class)
  const handleQuickRebalance = (groupId: AssetCategoryId, deltaUsd: number) => {
    if (role === 'auditor' || deltaUsd === 0) return;
    const targetGroup = assetGroups.find((g) => g.id === groupId);
    const cashGroup = assetGroups.find((g) => g.id === 'cash_reserves');
    const targetAcc = targetGroup?.subAccounts[0];
    const cashAcc = cashGroup?.subAccounts[0];
    if (!targetGroup || !targetAcc || !cashAcc) return;

    const prevList = transactions;
    const prevGroups = assetGroups;
    const absAmount = Math.abs(deltaUsd);
    const addingToTarget = deltaUsd > 0;
    const fromId = addingToTarget ? cashAcc.id : targetAcc.id;
    const toId = addingToTarget ? targetAcc.id : cashAcc.id;

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const seq = String(Math.floor(200 + Math.random() * 799));
    const tx: WealthTransaction = {
      id: `LL-2612-${seq}`,
      category: addingToTarget
        ? `Rebalance Buy: ${targetGroup.name}`
        : `Rebalance Trim: ${targetGroup.name}`,
      fundOrCounterparty: addingToTarget
        ? `Allocated from ${cashAcc.name} to ${targetAcc.name}`
        : `Trimmed ${targetAcc.name} into ${cashAcc.name}`,
      assetGroup: groupId,
      accountName: targetAcc.name,
      accountCode: targetAcc.accountCode,
      recordedAt: `2026-12-25 ${hhmm}`,
      isoDate: '2026-12-25',
      amountUsd: deltaUsd,
      feeUsd: 0,
      status: 'internal',
      taxDeductible: false,
      taxNote: 'Policy rebalance transfer · Neutral to total net worth',
      bankRef: `REB${Date.now().toString().slice(-9)}`,
      settlementChannel: 'Ledgerline policy rebalance',
      auditTrail: [
        {
          time: hhmm,
          step: `${addingToTarget ? 'Deployed' : 'Trimmed'} ${formatUsdCompact(absAmount)} across ${targetGroup.name}`,
        },
      ],
    };

    setAssetGroups((cur) =>
      cur.map((group) => ({
        ...group,
        subAccounts: group.subAccounts.map((acc) => {
          if (acc.id === fromId) return { ...acc, balanceUsd: Math.max(0, acc.balanceUsd - absAmount) };
          if (acc.id === toId) return { ...acc, balanceUsd: acc.balanceUsd + absAmount };
          return acc;
        }),
      }))
    );
    setTransactions((cur) => [tx, ...cur]);
    highlightArrivedRows([tx.id]);

    const spendDelta = addingToTarget ? -absAmount : absAmount;
    triggerLiveDelta({
      label: `Rebalanced ${targetGroup.name} (${formatUsdCompact(deltaUsd, true)})`,
      netWorthUsd: 0,
      spendableUsd: spendDelta,
      cashflowUsd: 0,
      runwayMonthsDelta: spendDelta / BASELINE_MONTHLY_CORE_SPEND,
    });

    pushToast({
      tone: 'undo',
      message: `Posted ${formatUsdCompact(absAmount)} rebalance for ${targetGroup.name}.`,
      actionLabel: 'Undo',
      onAction: () => {
        setTransactions(prevList);
        setAssetGroups(prevGroups);
      },
    });
  };

  const handleImportRows = (newRows: WealthTransaction[]) => {
    if (role === 'auditor' || newRows.length === 0) return;
    const prevList = transactions;
    setTransactions((cur) => [...newRows, ...cur]);
    highlightArrivedRows(newRows.map((r) => r.id));

    const netImport = newRows
      .filter((r) => r.status !== 'internal')
      .reduce((sum, r) => sum + r.amountUsd, 0);
    triggerLiveDelta({
      label: `Imported ${newRows.length} ${newRows.length === 1 ? 'entry' : 'entries'} (${formatUsdCompact(netImport, true)})`,
      netWorthUsd: netImport,
      spendableUsd: newRows
        .filter((r) => r.assetGroup === 'cash_reserves' && r.status !== 'internal')
        .reduce((sum, r) => sum + r.amountUsd, 0),
      cashflowUsd: netImport,
    });

    pushToast({
      tone: 'undo',
      message: `Imported ${newRows.length} ${newRows.length === 1 ? 'entry' : 'entries'} into ledger.`,
      actionLabel: 'Undo',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleCommitTargets = (targets: Record<AssetCategoryId, number>) => {
    if (role === 'auditor') return;
    const prevGroups = assetGroups;
    setAssetGroups((cur) =>
      cur.map((g) => ({ ...g, targetPct: targets[g.id] ?? g.targetPct }))
    );
    setAllocationLiveDot(true);
    triggerLiveDelta({
      label: 'Target allocation policy updated',
      netWorthUsd: 0,
      spendableUsd: 0,
      cashflowUsd: 0,
    });
    pushToast({
      tone: 'undo',
      message: 'Saved target weights across all 4 asset classes.',
      actionLabel: 'Undo',
      onAction: () => setAssetGroups(prevGroups),
    });
  };

  const handleQuickFilterPending = () => {
    setExternalStatusFilter((cur) => (cur === 'pending' ? 'all' : 'pending'));
    if (activeTab === 'allocation') setActiveTab('ledger');
    window.setTimeout(() => smoothScrollTo('transactions-ledger'), 60);
  };

  const handleTabChange = (next: ViewTabKey) => {
    setActiveTab(next);
    if (next === 'allocation') setAllocationLiveDot(false);
  };

  const isReadOnly = role === 'auditor';

  return (
    <div
      data-audience="consumer"
      data-surface-mode="operate"
      data-motion-style="operational-instrument"
      className="min-h-[100svh] bg-canvas text-ink-primary flex flex-col"
    >
      {/* Compact Sticky Top Bar (<= 108px on 375px mobile; all controls >= 44x44px) */}
      <header className="sticky top-0 z-30 bg-surface border-b border-line specular-top safe-pt">
        <div className="mx-auto max-w-[1400px] px-3 sm:px-6">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-y-1 gap-x-1.5 sm:gap-2.5 py-1 lg:py-0 lg:h-16">
            <BrandLogo />

            {/* Primary View Switcher with GPU Mechanical Rail & Spring Count Pop */}
            <div className="order-3 lg:order-2 w-full lg:w-auto overflow-x-auto ledger-scroll">
              <SegmentedTabs<ViewTabKey>
                ariaLabel="Switch workspace section"
                value={activeTab}
                onChange={handleTabChange}
                items={[
                  { value: 'overview', label: 'Overview' },
                  {
                    value: 'ledger',
                    label: 'Transactions',
                    count: visibleLedgerCount,
                    pulseSeq: ledgerPulseSeq,
                    liveDot: assetFilter !== 'all',
                  },
                  {
                    value: 'allocation',
                    label: 'Allocation',
                    liveDot: allocationLiveDot && activeTab !== 'allocation',
                  },
                ]}
              />
            </div>

            {/* Calm Context Controls: 1 Portaled Period Combobox + Read-Only toggle + Sync button */}
            <div className="order-2 lg:order-3 flex items-center gap-1.5 sm:gap-2">
              <Combobox<PeriodKey>
                ariaLabel="Select reporting period"
                value={period}
                onChange={setPeriod}
                align="right"
                prefixIcon={<Calendar className="hidden sm:block h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
                className="w-[132px] sm:w-[152px]"
                menuMinWidth="min-w-[168px]"
                options={[
                  { value: '30d', label: 'Last 30 days' },
                  { value: 'quarter', label: 'Q4 2026' },
                  { value: '12m', label: 'Last 12 months' },
                ]}
              />

              <Button
                variant={isReadOnly ? 'primary' : 'secondary'}
                size="standard"
                aria-pressed={isReadOnly}
                aria-label={isReadOnly ? 'Resume full editing access' : 'Switch to read-only view'}
                title={isReadOnly ? 'Resume full editing access' : 'Lock edits for screen sharing'}
                icon={
                  isReadOnly ? (
                    <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />
                  )
                }
                onClick={() => setRole((r) => (r === 'owner' ? 'auditor' : 'owner'))}
              >
                <span className="hidden sm:inline">{isReadOnly ? 'Read-Only' : 'View Only'}</span>
              </Button>

              <Button
                variant="secondary"
                size="standard"
                actionState={syncBtnState}
                title="Refresh connected statements"
                aria-label="Sync statements"
                icon={<RefreshCw className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
                onClick={handleSyncStatements}
              >
                <span className="hidden xl:inline">Sync</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 sm:px-6 py-5 sm:py-6 space-y-5 safe-pb">
        {/* Authentic Offline Safety Banner (triggered by real navigator.onLine) */}
        {!isOnline && (
          <OfflineSafetyBanner
            role={role}
            draftNote={offlineDraft}
            onChangeDraftNote={handleChangeDraft}
            onRetryConnection={handleRetryConnectivity}
          />
        )}

        {/* Quiet Read-Only Lock Strip (when sharing screen / advisor review) */}
        {isReadOnly && (
          <div
            role="note"
            className="reveal-fade flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-elevated border border-brass-border px-4 py-2 text-xs"
          >
            <div className="flex items-center gap-2 text-ink-primary">
              <Lock className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-medium">Read-only mode active</span>
              <span className="text-ink-muted hidden sm:inline">
                · Posting entries, editing tax tags, and rebalancing targets are paused.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRole('owner')}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 items-center justify-center rounded-[5px] px-2.5 py-2 sm:py-1 font-medium text-brass hover:bg-hover hover:text-brass-hover transition-colors duration-150 leading-[1.4]"
            >
              Unlock Editing
            </button>
          </div>
        )}

        {/* Quiet Functional View Swap (operational-instrument: 130ms opacity settle, transform: none) */}
        <PageTransition transitionKey={isRefreshing ? 'refreshing' : `${activeTab}-${period}`}>
          {isRefreshing ? (
            <LoadingSkeletonView />
          ) : (
            <div className="space-y-5">
              {/* Separated Spendable-Cash Verdict Banner + 4-KPI Strip with Live +delta Cues */}
              <NetWorthStrip
                periodLabel={PERIOD_BENCHMARKS[period].periodLabel}
                shortPeriodLabel={PERIOD_BENCHMARKS[period].shortPeriodLabel}
                spendableCashUsd={spendableCashUsd}
                totalNetWorthUsd={totalNetWorthUsd}
                netWorthDeltaUsd={netWorthDeltaUsd}
                netWorthDeltaPct={netWorthDeltaPct}
                periodInflowUsd={inflowUsd}
                periodOutflowUsd={outflowUsd}
                periodNetCashflowUsd={netCashflowUsd}
                savingsRatePct={savingsRatePct}
                emergencyReserveUsd={emergencyReserveUsd}
                emergencyMonths={emergencyMonths}
                pendingCount={pendingCount}
                liveDelta={liveDelta}
                onQuickFilterPending={handleQuickFilterPending}
                onOpenAllocation={() => handleTabChange('allocation')}
              />

              {activeTab === 'overview' && (
                <>
                  {/* Asymmetric 8:4 Chart & Account Allocation Rail */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <div className="lg:col-span-8 flex flex-col">
                      <NetWorthCanvasChart series={liveSeries} period={period} />
                    </div>
                    <div className="lg:col-span-4 flex flex-col">
                      <AssetAllocationRail
                        groups={assetGroups}
                        totalNetWorthUsd={totalNetWorthUsd}
                        activeAssetFilter={assetFilter}
                        entryCountByAsset={entryCountByAsset}
                        onToggleAssetFilter={handleToggleAssetFilter}
                        onClearAssetFilter={() => handleAssetFilterChange('all')}
                        onInspectAllocation={() => handleTabChange('allocation')}
                      />
                    </div>
                  </div>

                  {/* Daily Reconciliation Ledger (cross-filtered by AssetAllocationRail) */}
                  <DataTable
                    rows={periodTransactions}
                    role={role}
                    assetGroups={assetGroups}
                    assetFilter={assetFilter}
                    onAssetFilterChange={handleAssetFilterChange}
                    arrivedRowIds={arrivedRowIds}
                    filterPulseSeq={filterPulseSeq}
                    onSelectRow={(tx) => setSelectedTxId(tx.id)}
                    onImportRows={handleImportRows}
                    onBulkToggleTax={handleBulkToggleTax}
                    onBulkReconcile={handleReconcileIds}
                    onOpenRecordModal={() => setRecordModalOpen(true)}
                    externalStatusFilter={externalStatusFilter}
                    onExternalStatusReset={() => setExternalStatusFilter('all')}
                  />
                </>
              )}

              {activeTab === 'ledger' && (
                <DataTable
                  rows={periodTransactions}
                  role={role}
                  assetGroups={assetGroups}
                  assetFilter={assetFilter}
                  onAssetFilterChange={handleAssetFilterChange}
                  arrivedRowIds={arrivedRowIds}
                  filterPulseSeq={filterPulseSeq}
                  onSelectRow={(tx) => setSelectedTxId(tx.id)}
                  onImportRows={handleImportRows}
                  onBulkToggleTax={handleBulkToggleTax}
                  onBulkReconcile={handleReconcileIds}
                  onOpenRecordModal={() => setRecordModalOpen(true)}
                  externalStatusFilter={externalStatusFilter}
                  onExternalStatusReset={() => setExternalStatusFilter('all')}
                />
              )}

              {activeTab === 'allocation' && (
                <AllocationWorkbench
                  groups={assetGroups}
                  totalNetWorthUsd={totalNetWorthUsd}
                  role={role}
                  onCommitTargets={handleCommitTargets}
                  onQuickRebalance={handleQuickRebalance}
                  onInspectAssetLedger={handleInspectAssetLedger}
                />
              )}
            </div>
          )}
        </PageTransition>
      </main>

      {/* Content-Retaining Transaction Detail Drawer */}
      <TransactionDetailOverlay
        transaction={selectedTx}
        role={role}
        onClose={() => setSelectedTxId(null)}
        onToggleTaxDeductible={handleToggleTaxDeductible}
        onMarkReconciled={(id) => handleReconcileIds([id])}
      />

      {/* Center Modal for Recording New Entries & Rebalance Transfers */}
      <RecordTransactionModal
        open={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        assetGroups={assetGroups}
        onCreateTransaction={handleCreateTransaction}
      />

      {/* Undo / Critical-Error Toast Host */}
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
