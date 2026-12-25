import { useMemo, useState } from 'react';
import { Calendar, Eye, ShieldCheck } from 'lucide-react';
import { AllocationWorkbench } from './components/AllocationWorkbench';
import { AssetAllocationRail } from './components/AssetAllocationRail';
import { NetWorthCanvasChart } from './components/NetWorthCanvasChart';
import { NetWorthStrip } from './components/NetWorthStrip';
import {
  EmptyStateView,
  ErrorOfflineView,
  LoadingSkeletonView,
} from './components/SystemStateViews';
import { TransactionDetailOverlay } from './components/TransactionDetailOverlay';
import { BrandLogo } from './components/ui/BrandLogo';
import { Combobox } from './components/ui/Combobox';
import { DataTable } from './components/ui/DataTable';
import { PageTransition } from './components/ui/PageTransition';
import { RevealRegion } from './components/ui/RevealRegion';
import { SegmentedTabs } from './components/ui/SegmentedTabs';
import { TableImportModal } from './components/ui/TableImportModal';
import { ToastHost, ToastNotice } from './components/ui/ToastHost';
import { smoothScrollTo, useSmoothScroll } from './components/ui/useSmoothScroll';
import {
  AssetCategoryId,
  AssetGroup,
  BASE_SERIES,
  filterTransactionsByPeriod,
  INITIAL_ASSET_GROUPS,
  INITIAL_TRANSACTIONS,
  PeriodKey,
  RoleKey,
  SystemStateKey,
  TransactionStatus,
  ViewTabKey,
  WealthTransaction,
} from './data/wealthData';

export default function App() {
  useSmoothScroll();

  const [activeTab, setActiveTab] = useState<ViewTabKey>('overview');
  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [role, setRole] = useState<RoleKey>('owner');
  const [systemState, setSystemState] = useState<SystemStateKey>('populated');

  const [assetGroups, setAssetGroups] = useState<AssetGroup[]>(INITIAL_ASSET_GROUPS);
  const [transactions, setTransactions] = useState<WealthTransaction[]>(INITIAL_TRANSACTIONS);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [externalStatusFilter, setExternalStatusFilter] = useState<TransactionStatus | 'all'>('all');
  const [emptyImportOpen, setEmptyImportOpen] = useState(false);
  const [offlineDraft, setOfflineDraft] = useState(
    'Lệnh dự kiến: Nạp 30.000.000 ₫ vào Quỹ trái phiếu VCBF-FIF khi cổng Techcombank khôi phục.'
  );
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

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

  // Live portfolio totals derived from assetGroups + any net cashflow delta from newly imported transactions
  const initialTxIds = useMemo(() => new Set(INITIAL_TRANSACTIONS.map((t) => t.id)), []);
  const importedNetDeltaVnd = useMemo(
    () =>
      transactions
        .filter((tx) => !initialTxIds.has(tx.id) && tx.status !== 'internal')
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

  const totalNetWorthVnd = baseHoldingsVnd + importedNetDeltaVnd;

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
        netCashflowVnd: pt.netCashflowVnd + importedNetDeltaVnd,
      };
    });
  }, [period, totalNetWorthVnd, inflowVnd, outflowVnd, importedNetDeltaVnd]);

  const netWorthDeltaPct = useMemo(() => {
    if (liveSeries.length < 2) return 0;
    const first = liveSeries[0].netWorthVnd;
    const last = liveSeries[liveSeries.length - 1].netWorthVnd;
    return first > 0 ? ((last - first) / first) * 100 : 0;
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
        ? `Đã gắn thẻ khấu trừ thuế cho ${target.id}.`
        : `Đã gỡ thẻ khấu trừ thuế khỏi ${target.id}.`,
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
      message: `Đã cập nhật thẻ thuế cho ${ids.length} lệnh đã chọn.`,
      actionLabel: 'Hoàn tác',
      onAction: () => setTransactions(prevList),
    });
  };

  const handleImportRows = (newRows: WealthTransaction[]) => {
    if (role === 'auditor' || newRows.length === 0) return;
    const prevList = transactions;
    setTransactions((cur) => [...newRows, ...cur]);
    if (systemState === 'empty') setSystemState('populated');
    pushToast({
      tone: 'undo',
      message: `Đã nhập ${newRows.length} lệnh giao dịch vào sổ cái.`,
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
      message: 'Đã cập nhật tỷ trọng mục tiêu cho 4 nhóm tài sản.',
      actionLabel: 'Hoàn tác',
      onAction: () => setAssetGroups(prevGroups),
    });
  };

  const handleQuickFilterPending = () => {
    setExternalStatusFilter((cur) => (cur === 'pending' ? 'all' : 'pending'));
    if (activeTab === 'allocation') setActiveTab('ledger');
    window.setTimeout(() => smoothScrollTo('so-lenh'), 60);
  };

  const isAuditor = role === 'auditor';

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="coding-terminal"
      className="min-h-[100svh] bg-canvas text-ink-primary flex flex-col"
    >
      {/* Compact Sticky Top Bar: stably pinned visible, exact h-11 sm:h-9 sibling height parity */}
      <header className="sticky top-0 z-30 bg-surface border-b border-line specular-top safe-pt">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 py-2 lg:py-0 lg:h-14">
            <div className="flex items-center justify-between gap-3 w-full lg:w-auto">
              <BrandLogo />
              <div className="flex lg:hidden items-center gap-2">
                <Combobox<PeriodKey>
                  ariaLabel="Chọn kỳ báo cáo"
                  value={period}
                  onChange={setPeriod}
                  align="right"
                  className="w-[116px]"
                  menuMinWidth="min-w-[150px]"
                  options={[
                    { value: '30d', label: '30 ngày' },
                    { value: 'quarter', label: 'Quý này' },
                    { value: '12m', label: '12 tháng' },
                  ]}
                />
              </div>
            </div>

            {/* View Switcher */}
            <div className="w-full lg:w-auto overflow-x-auto ledger-scroll">
              <SegmentedTabs<ViewTabKey>
                ariaLabel="Chuyển khu vực quản trị"
                value={activeTab}
                onChange={setActiveTab}
                items={[
                  { value: 'overview', label: 'Tổng quan dòng tiền' },
                  { value: 'ledger', label: 'Sổ lệnh & Giao dịch', count: periodTransactions.length },
                  { value: 'allocation', label: 'Phân bổ quỹ' },
                ]}
              />
            </div>

            {/* Scoped Toolbar Switchers (Period, Role, System State) */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto justify-end">
              <Combobox<PeriodKey>
                ariaLabel="Chọn kỳ dữ liệu"
                value={period}
                onChange={setPeriod}
                prefixIcon={<Calendar className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />}
                className="hidden lg:inline-flex w-[142px]"
                menuMinWidth="min-w-[152px]"
                options={[
                  { value: '30d', label: '30 ngày' },
                  { value: 'quarter', label: 'Quý này' },
                  { value: '12m', label: '12 tháng' },
                ]}
              />

              <Combobox<RoleKey>
                ariaLabel="Chọn vai trò truy cập"
                value={role}
                onChange={setRole}
                align="right"
                prefixIcon={
                  isAuditor ? (
                    <Eye className="h-3.5 w-3.5 text-brass" strokeWidth={1.4} aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
                  )
                }
                className="flex-1 sm:flex-initial sm:w-[196px]"
                menuMinWidth="min-w-[215px]"
                options={[
                  { value: 'owner', label: 'Chủ sở hữu', hint: 'Toàn quyền' },
                  { value: 'auditor', label: 'Kiểm toán — Chỉ xem', hint: 'Khóa ghi' },
                ]}
              />

              <Combobox<SystemStateKey>
                ariaLabel="Trạng thái hệ thống"
                value={systemState}
                onChange={setSystemState}
                align="right"
                className="flex-1 sm:flex-initial sm:w-[156px]"
                menuMinWidth="min-w-[180px]"
                options={[
                  { value: 'populated', label: 'Hoạt động', dotColor: '#5DD39E' },
                  { value: 'loading', label: 'Đang đồng bộ', dotColor: '#D4A359' },
                  { value: 'empty', label: 'Trống', dotColor: '#9AA5B4' },
                  { value: 'error', label: 'Mất kết nối', dotColor: '#F07F7F' },
                ]}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 sm:px-6 py-4 sm:py-5 space-y-4 safe-pb">
        {/* Role-Locked Subtle Strip (only when Auditor role active) */}
        {isAuditor && (
          <RevealRegion direction="from-top">
            <div
              role="note"
              className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-elevated border border-brass-border px-3.5 py-2 text-xs"
            >
              <div className="flex items-center gap-2 text-ink-primary">
                <Eye className="h-3.5 w-3.5 text-brass shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-medium">Chế độ Kiểm toán — Chỉ xem</span>
                <span className="text-ink-muted hidden sm:inline">
                  · Đã khóa nhập liệu, sửa thẻ thuế và tái cân bằng mục tiêu.
                </span>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-brass">
                READ-ONLY
              </span>
            </div>
          </RevealRegion>
        )}

        {/* 5-State Dispatcher */}
        {systemState === 'loading' ? (
          <LoadingSkeletonView />
        ) : systemState === 'empty' ? (
          <>
            <EmptyStateView
              role={role}
              onRestoreDemo={() => setSystemState('populated')}
              onOpenImport={() => setEmptyImportOpen(true)}
            />
            <TableImportModal
              open={emptyImportOpen}
              onClose={() => setEmptyImportOpen(false)}
              onImportRows={handleImportRows}
            />
          </>
        ) : systemState === 'error' ? (
          <ErrorOfflineView
            role={role}
            draftNote={offlineDraft}
            onChangeDraftNote={setOfflineDraft}
            onRetryConnection={() => setSystemState('populated')}
          />
        ) : (
          <PageTransition transitionKey={`${activeTab}-${period}`}>
            <div className="space-y-4">
              {/* Compact Inline Net Worth & Cashflow Strip */}
              <RevealRegion direction="from-top">
                <NetWorthStrip
                  totalNetWorthVnd={totalNetWorthVnd}
                  netWorthDeltaPct={netWorthDeltaPct}
                  monthlyNetCashflowVnd={netCashflowVnd}
                  savingsRatePct={savingsRatePct}
                  emergencyReserveVnd={emergencyReserveVnd}
                  emergencyMonths={emergencyMonths}
                  pendingCount={pendingCount}
                  onQuickFilterPending={handleQuickFilterPending}
                  onOpenAllocation={() => setActiveTab('allocation')}
                />
              </RevealRegion>

              {activeTab === 'overview' && (
                <>
                  {/* Asymmetric 8:4 Wealth Chart & Account Breakdown Rail */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                    <RevealRegion direction="from-left" delayMs={40} className="lg:col-span-8 flex flex-col">
                      <NetWorthCanvasChart series={liveSeries} period={period} />
                    </RevealRegion>
                    <RevealRegion direction="from-right" delayMs={70} className="lg:col-span-4 flex flex-col">
                      <AssetAllocationRail
                        groups={assetGroups}
                        totalNetWorthVnd={totalNetWorthVnd}
                        onInspectAllocation={() => setActiveTab('allocation')}
                      />
                    </RevealRegion>
                  </div>

                  {/* Full Operate Ledger Table */}
                  <RevealRegion direction="from-bottom" delayMs={100}>
                    <DataTable
                      rows={periodTransactions}
                      role={role}
                      onSelectRow={(tx) => setSelectedTxId(tx.id)}
                      onImportRows={handleImportRows}
                      onBulkToggleTax={handleBulkToggleTax}
                      externalStatusFilter={externalStatusFilter}
                      onExternalStatusReset={() => setExternalStatusFilter('all')}
                    />
                  </RevealRegion>
                </>
              )}

              {activeTab === 'ledger' && (
                <RevealRegion direction="from-bottom" delayMs={30}>
                  <DataTable
                    rows={periodTransactions}
                    role={role}
                    onSelectRow={(tx) => setSelectedTxId(tx.id)}
                    onImportRows={handleImportRows}
                    onBulkToggleTax={handleBulkToggleTax}
                    externalStatusFilter={externalStatusFilter}
                    onExternalStatusReset={() => setExternalStatusFilter('all')}
                  />
                </RevealRegion>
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
          </PageTransition>
        )}
      </main>

      {/* Content-retaining Settlement Detail Overlay */}
      <TransactionDetailOverlay
        transaction={selectedTx}
        role={role}
        onClose={() => setSelectedTxId(null)}
        onToggleTaxDeductible={handleToggleTaxDeductible}
      />

      {/* Undo / Critical-Error Toast Host */}
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
