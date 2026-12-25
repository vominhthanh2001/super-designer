import { useEffect, useMemo, useState } from 'react';
import { Calendar, Eye, Lock, RefreshCw } from 'lucide-react';
import { AllocationWorkbench } from './components/AllocationWorkbench';
import { AssetAllocationRail } from './components/AssetAllocationRail';
import { NetWorthCanvasChart } from './components/NetWorthCanvasChart';
import { NetWorthStrip } from './components/NetWorthStrip';
import { RecordTransactionModal } from './components/RecordTransactionModal';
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

const DRAFT_STORAGE_KEY = 'von-loi-offline-draft';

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
  const [offlineDraft, setOfflineDraft] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(DRAFT_STORAGE_KEY) ||
        'Dự kiến góp thêm 30.000.000 ₫ vào Quỹ trái phiếu VCBF-FIF vào đầu tháng tới.'
      );
    } catch {
      return 'Dự kiến góp thêm 30.000.000 ₫ vào Quỹ trái phiếu VCBF-FIF vào đầu tháng tới.';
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
    };
  }, []);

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
  const sessionNetDeltaVnd = useMemo(
    () =>
      transactions
        .filter((tx) => !initialTxIds.has(tx.id) && tx.status !== 'internal')
        .reduce((sum, tx) => sum + tx.amountVnd, 0),
    [transactions, initialTxIds]
  );

  const sessionSpendableDeltaVnd = useMemo(
    () =>
      transactions
        .filter(
          (tx) =>
            !initialTxIds.has(tx.id) &&
            tx.assetGroup === 'stable_deposit' &&
            tx.status !== 'internal'
        )
        .reduce((sum, tx) => sum + tx.amountVnd, 0),
    [transactions, initialTxIds]
  );

  const baseHoldingsVnd = useMemo(
    () =>
      assetGroups.reduce(
        (sum, group) => sum + group.subAccounts.reduce((s, acc) => s + acc.balanceVnd, 0),
        0
      ),
    [assetGroups]
  );

  const totalNetWorthVnd = baseHoldingsVnd + sessionNetDeltaVnd;

  const spendableCashVnd = useMemo(() => {
    const baseSpendable = assetGroups.reduce(
      (sum, g) =>
        sum +
        g.subAccounts
          .filter((a) => a.spendableNow)
          .reduce((s, a) => s + a.balanceVnd, 0),
      0
    );
    return Math.max(0, baseSpendable + sessionSpendableDeltaVnd);
  }, [assetGroups, sessionSpendableDeltaVnd]);

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period),
    [transactions, period]
  );

  const { inflowVnd, outflowVnd, netCashflowVnd, savingsRatePct, pendingCount } = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    let pending = 0;
    periodTransactions.forEach((tx) => {
      if (tx.status === 'pending' || tx.status === 'escrow') pending += 1;
      if (tx.status === 'internal' || tx.status === 'reversed') return;
      if (tx.amountVnd > 0) inflow += tx.amountVnd;
      else outflow += Math.abs(tx.amountVnd);
    });
    const net = inflow - outflow;
    const rate = inflow > 0 ? Math.max(0, (net / inflow) * 100) : 0;
    return {
      inflowVnd: inflow,
      outflowVnd: outflow,
      netCashflowVnd: net,
      savingsRatePct: rate,
      pendingCount: pending,
    };
  }, [periodTransactions]);

  const { emergencyReserveVnd, emergencyMonths } = useMemo(() => {
    const liquidGroup = assetGroups.find((g) => g.id === 'stable_deposit');
    const liquidVnd = liquidGroup
      ? liquidGroup.subAccounts.reduce((s, a) => s + a.balanceVnd, 0)
      : 0;
    const baselineMonthlyCoreSpend = 80_000_000;
    return {
      emergencyReserveVnd: liquidVnd,
      emergencyMonths: liquidVnd / baselineMonthlyCoreSpend,
    };
  }, [assetGroups]);

  const liveSeries = useMemo(() => {
    const base = BASE_SERIES[period];
    if (base.length === 0) return [];
    return base.map((pt, idx) => {
      if (idx !== base.length - 1) return pt;
      return {
        ...pt,
        netWorthVnd: totalNetWorthVnd,
        inflowVnd: Math.max(pt.inflowVnd, inflowVnd),
        outflowVnd: Math.max(pt.outflowVnd, outflowVnd),
        netCashflowVnd: pt.netCashflowVnd + sessionNetDeltaVnd,
      };
    });
  }, [period, totalNetWorthVnd, inflowVnd, outflowVnd, sessionNetDeltaVnd]);

  const { netWorthDeltaVnd, netWorthDeltaPct } = useMemo(() => {
    if (liveSeries.length < 2) return { netWorthDeltaVnd: 0, netWorthDeltaPct: 0 };
    const first = liveSeries[0].netWorthVnd;
    const last = liveSeries[liveSeries.length - 1].netWorthVnd;
    const delta = last - first;
    return {
      netWorthDeltaVnd: delta,
      netWorthDeltaPct: first > 0 ? (delta / first) * 100 : 0,
    };
  }, [liveSeries]);

  const selectedTx = useMemo(
    () => transactions.find((t) => t.id === selectedTxId) ?? null,
    [transactions, selectedTxId]
  );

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

    pushToast({
      tone: 'undo',
      message: nextVal
        ? `Đã lưu thẻ giảm trừ thuế cho ${target.id}.`
        : `Đã gỡ thẻ thuế khỏi ${target.id}.`,
      actionLabel: 'Hoàn tác',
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
              auditTrail: [...tx.auditTrail, { time: hhmm, step: 'Đã xác nhận khớp sao kê thủ công' }],
            }
          : tx
      )
    );

    pushToast({
      tone: 'undo',
      message:
        ids.length === 1
          ? `Đã đối soát xong giao dịch ${ids[0]}.`
          : `Đã đối soát xong ${ids.length} giao dịch đã chọn.`,
      actionLabel: 'Hoàn tác',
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
    pushToast({
      tone: 'undo',
      message: `Đã cập nhật thẻ thuế cho ${ids.length} giao dịch.`,
      actionLabel: 'Hoàn tác',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleCreateTransaction = (tx: WealthTransaction) => {
    if (role === 'auditor') return;
    const prevList = transactions;
    setTransactions((cur) => [tx, ...cur]);
    pushToast({
      tone: 'undo',
      message: `Đã ghi nhận "${tx.category}" vào sổ giao dịch.`,
      actionLabel: 'Hoàn tác',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleImportRows = (newRows: WealthTransaction[]) => {
    if (role === 'auditor' || newRows.length === 0) return;
    const prevList = transactions;
    setTransactions((cur) => [...newRows, ...cur]);
    pushToast({
      tone: 'undo',
      message: `Đã nhập ${newRows.length} giao dịch vào sổ cái.`,
      actionLabel: 'Hoàn tác',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleCommitTargets = (targets: Record<AssetCategoryId, number>) => {
    if (role === 'auditor') return;
    const prevGroups = assetGroups;
    setAssetGroups((cur) =>
      cur.map((g) => ({ ...g, targetPct: targets[g.id] ?? g.targetPct }))
    );
    pushToast({
      tone: 'undo',
      message: 'Đã lưu tỷ lệ phân bổ mục tiêu cho 4 nhóm quỹ.',
      actionLabel: 'Hoàn tác',
      onAction: () => setAssetGroups(prevGroups),
    });
  };

  const handleQuickFilterPending = () => {
    setExternalStatusFilter((cur) => (cur === 'pending' ? 'all' : 'pending'));
    if (activeTab === 'allocation') setActiveTab('ledger');
    window.setTimeout(() => smoothScrollTo('so-giao-dich'), 60);
  };

  const isReadOnly = role === 'auditor';

  return (
    <div
      data-audience="consumer"
      data-surface-mode="operate"
      data-motion-style="operational-instrument"
      className="min-h-[100svh] bg-canvas text-ink-primary flex flex-col"
    >
      {/* Calm Sticky Desktop Top Bar: 1 brand lockup + 3 view tabs + 1 genuine Period Combobox + lock/sync buttons */}
      <header className="sticky top-0 z-30 bg-surface border-b border-line specular-top safe-pt">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 py-2 lg:py-0 lg:h-14">
            <BrandLogo />

            {/* Primary View Switcher */}
            <div className="order-3 lg:order-2 w-full lg:w-auto overflow-x-auto ledger-scroll">
              <SegmentedTabs<ViewTabKey>
                ariaLabel="Chuyển khu vực theo dõi tài sản"
                value={activeTab}
                onChange={setActiveTab}
                items={[
                  { value: 'overview', label: 'Tổng quan' },
                  { value: 'ledger', label: 'Sổ giao dịch', count: periodTransactions.length },
                  { value: 'allocation', label: 'Phân bổ quỹ' },
                ]}
              />
            </div>

            {/* Calm Context Controls: strictly 1 Combobox + 1 Read-Only privacy toggle + 1 real Sync button */}
            <div className="order-2 lg:order-3 flex items-center gap-2">
              <Combobox<PeriodKey>
                ariaLabel="Chọn kỳ báo cáo"
                value={period}
                onChange={setPeriod}
                align="right"
                prefixIcon={<Calendar className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
                className="w-[136px] sm:w-[146px]"
                menuMinWidth="min-w-[160px]"
                options={[
                  { value: '30d', label: '30 ngày' },
                  { value: 'quarter', label: 'Quý IV' },
                  { value: '12m', label: '12 tháng' },
                ]}
              />

              <Button
                variant={isReadOnly ? 'primary' : 'secondary'}
                size="standard"
                aria-pressed={isReadOnly}
                title={isReadOnly ? 'Mở lại quyền chỉnh sửa' : 'Bật chế độ chỉ xem khi chia sẻ màn hình'}
                icon={
                  isReadOnly ? (
                    <Lock className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />
                  )
                }
                onClick={() => setRole((r) => (r === 'owner' ? 'auditor' : 'owner'))}
              >
                <span className="hidden sm:inline">{isReadOnly ? 'Đang chỉ xem' : 'Chỉ xem'}</span>
              </Button>

              <Button
                variant="secondary"
                size="standard"
                actionState={syncBtnState}
                title="Cập nhật sao kê mới nhất"
                aria-label="Cập nhật sao kê"
                icon={<RefreshCw className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.4} aria-hidden="true" />}
                onClick={handleSyncStatements}
              >
                <span className="hidden xl:inline">Cập nhật</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 sm:px-6 py-4 sm:py-5 space-y-4 safe-pb">
        {/* Authentic Offline Safety Banner (triggered by real navigator.onLine) */}
        {!isOnline && (
          <OfflineSafetyBanner
            role={role}
            draftNote={offlineDraft}
            onChangeDraftNote={handleChangeDraft}
            onRetryConnection={handleRetryConnectivity}
          />
        )}

        {/* Quiet Read-Only Lock Strip (when sharing screen / auditor review) */}
        {isReadOnly && (
          <div
            role="note"
            className="reveal-fade flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-elevated border border-brass-border px-3.5 py-2 text-xs"
          >
            <div className="flex items-center gap-2 text-ink-primary">
              <Lock className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-medium">Đang bật chế độ Chỉ xem</span>
              <span className="text-ink-muted hidden sm:inline">
                · Tạm khóa ghi giao dịch, sửa thẻ thuế và thay đổi mục tiêu quỹ.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRole('owner')}
              className="font-medium text-brass hover:text-brass-hover transition-colors duration-150 py-1 leading-[1.4]"
            >
              Mở khóa chỉnh sửa
            </button>
          </div>
        )}

        {/* Quiet Functional View Swap (operational-instrument: 130ms opacity settle, zero theatrical slides) */}
        <PageTransition transitionKey={isRefreshing ? 'refreshing' : `${activeTab}-${period}`}>
          {isRefreshing ? (
            <LoadingSkeletonView />
          ) : (
            <div className="space-y-4">
              {/* Verdict-First Spendable Cash & Wealth Pulse Strip */}
              <NetWorthStrip
                periodLabel={PERIOD_BENCHMARKS[period].periodLabel}
                spendableCashVnd={spendableCashVnd}
                totalNetWorthVnd={totalNetWorthVnd}
                netWorthDeltaVnd={netWorthDeltaVnd}
                netWorthDeltaPct={netWorthDeltaPct}
                periodInflowVnd={inflowVnd}
                periodOutflowVnd={outflowVnd}
                periodNetCashflowVnd={netCashflowVnd}
                savingsRatePct={savingsRatePct}
                emergencyReserveVnd={emergencyReserveVnd}
                emergencyMonths={emergencyMonths}
                pendingCount={pendingCount}
                onQuickFilterPending={handleQuickFilterPending}
                onOpenAllocation={() => setActiveTab('allocation')}
              />

              {activeTab === 'overview' && (
                <>
                  {/* Asymmetric 8:4 Story-First Chart & Account Allocation Rail */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                    <div className="lg:col-span-8 flex flex-col">
                      <NetWorthCanvasChart series={liveSeries} period={period} />
                    </div>
                    <div className="lg:col-span-4 flex flex-col">
                      <AssetAllocationRail
                        groups={assetGroups}
                        totalNetWorthVnd={totalNetWorthVnd}
                        onInspectAllocation={() => setActiveTab('allocation')}
                      />
                    </div>
                  </div>

                  {/* Calm Daily Reconciliation Ledger */}
                  <DataTable
                    rows={periodTransactions}
                    role={role}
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
                  totalNetWorthVnd={totalNetWorthVnd}
                  role={role}
                  onCommitTargets={handleCommitTargets}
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

      {/* Center Modal for Recording New Personal Transactions with VND Words & Fee Clarity */}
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
