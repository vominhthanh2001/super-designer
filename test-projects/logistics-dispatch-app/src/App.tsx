import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import { DRIVERS, HUBS, INITIAL_WAYBILLS } from './data/fixtures';
import {
  DemoSystemState,
  DriverVehicle,
  IncidentSeverity,
  ToastNotice,
  Waybill,
  WaybillStatus,
  WorkspaceTab,
} from './types';
import { STATUS_META } from './utils/format';
import { exportWaybillsXlsx } from './utils/excel';
import { BrandLogo } from './components/ui/BrandLogo';
import { Combobox } from './components/ui/Combobox';
import { RevealRegion } from './components/ui/RevealRegion';
import { SegmentedTabs } from './components/ui/SegmentedTabs';
import { ToastBar } from './components/ui/ToastBar';
import { useSmoothScroll } from './components/ui/useSmoothScroll';
import { SummaryStrip } from './components/SummaryStrip';
import { UrgentQueueStrip } from './components/UrgentQueueStrip';
import { TableFilters, WaybillTable } from './components/WaybillTable';
import { DrawerTab, WaybillDrawer } from './components/WaybillDrawer';
import { ImportExcelModal } from './components/ImportExcelModal';
import { BulkAssignModal } from './components/BulkAssignModal';
import { FleetHubsView } from './components/FleetHubsView';
import { TimelineSlotView } from './components/TimelineSlotView';
import { CommandPalette } from './components/CommandPalette';

const DEFAULT_FILTERS: TableFilters = {
  query: '',
  route: 'all',
  hub: 'all',
  status: 'all',
  driver: 'all',
  codOnlyPending: false,
  slotHour: null,
};

export default function App() {
  useSmoothScroll();

  const [waybills, setWaybills] = useState<Waybill[]>(INITIAL_WAYBILLS);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('waybills');
  const [filters, setFilters] = useState<TableFilters>(DEFAULT_FILTERS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeWaybillId, setActiveWaybillId] = useState<string | null>(null);
  const [drawerInitialTab, setDrawerInitialTab] = useState<DrawerTab>('journey');
  const [importOpen, setImportOpen] = useState(false);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [systemState, setSystemState] = useState<DemoSystemState>('ready');
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const readOnly = systemState === 'role_locked';

  const driverMap = useMemo(() => {
    const m = new Map<string, DriverVehicle>();
    DRIVERS.forEach((d) => m.set(d.id, d));
    return m;
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ ...notice, id: String(Date.now()) });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const existingCodes = useMemo(() => new Set(waybills.map((w) => w.code)), [waybills]);

  const allRoutes = useMemo(
    () => Array.from(new Set(waybills.map((w) => w.routeLabel))).sort((a, b) => a.localeCompare(b, 'vi')),
    [waybills],
  );

  const urgentWaybills = useMemo(
    () =>
      waybills
        .filter((w) => w.status === 'incident' || w.status === 'delayed')
        .sort((a, b) => STATUS_META[a.status].rank - STATUS_META[b.status].rank || b.delayMinutes - a.delayMinutes),
    [waybills],
  );

  const filteredWaybills = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return waybills.filter((w) => {
      if (filters.route !== 'all' && w.routeLabel !== filters.route) return false;
      if (filters.hub !== 'all' && w.hubCode !== filters.hub) return false;
      if (filters.status === 'urgent') {
        if (w.status !== 'incident' && w.status !== 'delayed') return false;
      } else if (filters.status !== 'all' && w.status !== filters.status) {
        return false;
      }
      if (filters.driver === 'unassigned') {
        if (w.driverId !== null) return false;
      } else if (filters.driver !== 'all' && w.driverId !== filters.driver) {
        return false;
      }
      if (filters.codOnlyPending && (w.codAmount <= 0 || w.codReconciled)) return false;
      if (filters.slotHour !== null && w.slotHour !== filters.slotHour) return false;

      if (q) {
        const driver = w.driverId ? driverMap.get(w.driverId) : undefined;
        const hay = [
          w.code,
          w.senderName,
          w.receiverName,
          w.receiverPhone,
          w.routeLabel,
          w.hubCode,
          driver?.name ?? '',
          driver?.plate ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [waybills, filters, driverMap]);

  const activeWaybill = useMemo(
    () => (activeWaybillId ? waybills.find((w) => w.id === activeWaybillId) ?? null : null),
    [waybills, activeWaybillId],
  );

  const activeQuickFilter = useMemo(() => {
    if (activeTab === 'fleet_hubs') return 'hubs';
    if (filters.codOnlyPending) return 'cod_pending';
    if (filters.status === 'urgent') return 'urgent';
    if (filters.status === 'delivered') return 'delivered';
    if (filters.status === 'in_transit') return 'in_transit';
    return 'all';
  }, [activeTab, filters]);

  const handleQuickFilter = (
    key: 'all' | 'in_transit' | 'delivered' | 'urgent' | 'cod_pending' | 'hubs',
  ) => {
    if (key === 'hubs') {
      setActiveTab('fleet_hubs');
      return;
    }
    setActiveTab('waybills');
    if (key === 'all') {
      setFilters(DEFAULT_FILTERS);
    } else if (key === 'cod_pending') {
      setFilters({ ...DEFAULT_FILTERS, codOnlyPending: true });
    } else {
      setFilters({ ...DEFAULT_FILTERS, status: key });
    }
  };

  const openWaybill = (w: Waybill, tab: DrawerTab = 'journey') => {
    setDrawerInitialTab(tab);
    setActiveWaybillId(w.id);
  };

  const handleUpdateWaybill = (
    id: string,
    patch: {
      status: WaybillStatus;
      driverId: string | null;
      etaTime: string;
      codReconciled: boolean;
      dispatchNote: string;
    },
  ) => {
    const prevSnapshot = waybills;
    const nextDriver = patch.driverId ? driverMap.get(patch.driverId) : undefined;
    const hour = Number(patch.etaTime.split(':')[0] || 14);
    const slotHour = Math.min(20, Math.max(6, Math.floor(hour / 2) * 2));

    setWaybills((curr) =>
      curr.map((w) => {
        if (w.id !== id) return w;
        const legs = [...w.trackingHistory];
        legs.push({
          id: `leg-${Date.now()}`,
          timestamp: '25/12 22:25',
          hubCode: w.hubCode,
          location: `Điều phối trung tâm · ${w.hubCode}`,
          note: `Cập nhật trạng thái: ${STATUS_META[patch.status].label}${
            nextDriver ? ` · Giao tài xế ${nextDriver.name} (${nextDriver.plate})` : ''
          }`,
          actor: 'Điều phối viên',
          kind: patch.status === 'delivered' ? 'deliver' : patch.status === 'incident' ? 'incident' : 'transit',
        });
        return {
          ...w,
          status: patch.status,
          driverId: patch.driverId,
          etaTime: patch.etaTime,
          slotHour,
          delayMinutes: patch.status === 'delivered' ? 0 : w.delayMinutes,
          codReconciled: patch.codReconciled,
          dispatchNote: patch.dispatchNote,
          trackingHistory: legs,
          updatedAt: new Date().toISOString(),
        };
      }),
    );

    showToast({
      message: 'Đã cập nhật vận đơn.',
      tone: 'neutral',
      undoLabel: 'Hoàn tác',
      onUndo: () => setWaybills(prevSnapshot),
    });
  };

  const handleAddIncident = (
    id: string,
    payload: { category: string; severity: IncidentSeverity; summary: string },
  ) => {
    const prevSnapshot = waybills;
    setWaybills((curr) =>
      curr.map((w) => {
        if (w.id !== id) return w;
        const code = `BB-2512-${String(20 + w.incidents.length + 1)}`;
        return {
          ...w,
          status: payload.severity === 'high' ? 'incident' : w.status,
          incidents: [
            {
              id: `inc-${Date.now()}`,
              code,
              reportedAt: '25/12 22:25',
              severity: payload.severity,
              category: payload.category,
              summary: payload.summary,
              resolutionNote: 'Đang chờ điều phối viên xử lý.',
              resolved: false,
              reporter: 'Điều phối viên',
            },
            ...w.incidents,
          ],
          trackingHistory: [
            ...w.trackingHistory,
            {
              id: `leg-inc-${Date.now()}`,
              timestamp: '25/12 22:25',
              hubCode: w.hubCode,
              location: w.hubCode,
              note: `Lập biên bản ${code}: ${payload.category}`,
              actor: 'Điều phối viên',
              kind: 'incident',
            },
          ],
        };
      }),
    );
    showToast({
      message: 'Đã thêm biên bản sự cố.',
      tone: 'neutral',
      onUndo: () => setWaybills(prevSnapshot),
    });
  };

  const handleToggleIncidentResolved = (waybillId: string, incidentId: string) => {
    setWaybills((curr) =>
      curr.map((w) =>
        w.id !== waybillId
          ? w
          : {
              ...w,
              incidents: w.incidents.map((inc) =>
                inc.id === incidentId ? { ...inc, resolved: !inc.resolved } : inc,
              ),
            },
      ),
    );
  };

  const handleBulkAssign = (driverId: string, nextStatus: WaybillStatus | 'keep') => {
    const prevSnapshot = waybills;
    const count = selectedIds.size;
    const drv = driverMap.get(driverId);
    setWaybills((curr) =>
      curr.map((w) => {
        if (!selectedIds.has(w.id)) return w;
        const status = nextStatus === 'keep' ? w.status : nextStatus;
        return {
          ...w,
          driverId,
          status,
          trackingHistory: [
            ...w.trackingHistory,
            {
              id: `leg-bulk-${Date.now()}-${w.id}`,
              timestamp: '25/12 22:25',
              hubCode: w.hubCode,
              location: 'Điều phối hàng loạt',
              note: `Gán chuyến cho ${drv?.name ?? ''} (${drv?.plate ?? ''})`,
              actor: 'Điều phối viên',
              kind: 'transit',
            },
          ],
        };
      }),
    );
    setSelectedIds(new Set());
    showToast({
      message: `Đã gán ${count} vận đơn cho ${drv?.name ?? 'tài xế'}.`,
      tone: 'neutral',
      onUndo: () => setWaybills(prevSnapshot),
    });
  };

  const handleBulkReconcile = () => {
    const prevSnapshot = waybills;
    const eligible = waybills.filter((w) => selectedIds.has(w.id) && w.codAmount > 0 && !w.codReconciled).length;
    setWaybills((curr) =>
      curr.map((w) =>
        selectedIds.has(w.id) && w.codAmount > 0 ? { ...w, codReconciled: true } : w,
      ),
    );
    setSelectedIds(new Set());
    showToast({
      message:
        eligible > 0
          ? `Đã đối soát COD cho ${eligible} vận đơn.`
          : 'Các đơn đã chọn không có COD chờ đối soát.',
      tone: 'neutral',
      onUndo: eligible > 0 ? () => setWaybills(prevSnapshot) : undefined,
    });
  };

  const handleImportWaybills = (rows: Waybill[]) => {
    const prevSnapshot = waybills;
    setWaybills((curr) => [...rows, ...curr]);
    setActiveTab('waybills');
    showToast({
      message: `Đã nhập ${rows.length} vận đơn từ Excel đối tác.`,
      tone: 'neutral',
      onUndo: () => setWaybills(prevSnapshot),
    });
  };

  return (
    <div
      data-surface-mode="operate"
      data-motion-style="operational-instrument"
      className="min-h-[100svh] bg-canvas text-ink flex flex-col"
    >
      {/* Desktop-pinned Top Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-line safe-top">
        <RevealRegion direction="from-top">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-auto min-h-[56px] py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 shrink-0">
              <BrandLogo size={28} />
              <span className="hidden xl:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-line bg-subtle/60 text-[12px] font-medium text-ink-2 tabular-nums whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 text-ink-3" />
                Thứ Sáu, 25/12/2026
              </span>
            </div>

            <div className="order-3 lg:order-2 w-full lg:w-auto flex items-center overflow-x-auto pb-0.5 lg:pb-0">
              <SegmentedTabs<WorkspaceTab>
                ariaLabel="Khu vực làm việc điều phối"
                value={activeTab}
                onChange={setActiveTab}
                options={[
                  { value: 'waybills', label: 'Vận đơn', count: waybills.length },
                  { value: 'fleet_hubs', label: 'Đội xe & Kho', count: DRIVERS.length },
                  { value: 'timeline', label: 'Theo khung giờ' },
                ]}
              />
            </div>

            <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="Mở tìm kiếm nhanh"
                className="h-11 sm:h-9 px-2.5 sm:px-3 rounded-md border border-line bg-surface hover:bg-subtle text-[13px] text-ink-2 inline-flex items-center gap-2 whitespace-nowrap leading-[1.45] transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-ink-3" />
                <span className="hidden sm:inline">Tìm nhanh</span>
                <kbd className="hidden md:inline font-mono text-[11px] text-ink-3 bg-subtle border border-line px-1.5 rounded leading-[1.35]">
                  Ctrl K
                </kbd>
              </button>

              <Combobox
                ariaLabel="Chế độ hiển thị hệ thống"
                value={systemState}
                onChange={(v) => setSystemState(v as DemoSystemState)}
                options={[
                  { value: 'ready', label: 'Bình thường' },
                  { value: 'loading', label: 'Đang tải' },
                  { value: 'error', label: 'Lỗi kết nối' },
                  { value: 'role_locked', label: 'Chỉ xem' },
                ]}
                className="w-[126px] sm:w-[132px]"
                menuMinWidth={155}
              />
            </div>
          </div>
        </RevealRegion>
      </header>

      {/* Inline Live Summary Strip */}
      <RevealRegion direction="from-top" delayMs={40}>
        <SummaryStrip
          waybills={waybills}
          hubs={HUBS}
          activeQuickFilter={activeQuickFilter}
          onQuickFilter={handleQuickFilter}
        />
      </RevealRegion>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 pt-4 pb-20 space-y-4">
        {activeTab === 'waybills' && (
          <div key="tab-waybills" className="view-panel-enter space-y-4">
            <RevealRegion direction="from-left" delayMs={60}>
              <UrgentQueueStrip
                urgentWaybills={urgentWaybills}
                driverMap={driverMap}
                onOpenWaybill={(w, t) => openWaybill(w, t)}
                onFilterUrgent={() => setFilters({ ...DEFAULT_FILTERS, status: 'urgent' })}
              />
            </RevealRegion>

            <RevealRegion direction="from-bottom" delayMs={90}>
              <WaybillTable
                waybills={filteredWaybills}
                allWaybillsCount={waybills.length}
                allRoutes={allRoutes}
                drivers={DRIVERS}
                hubs={HUBS}
                driverMap={driverMap}
                filters={filters}
                onFiltersChange={setFilters}
                onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                selectedIds={selectedIds}
                onSelectedIdsChange={setSelectedIds}
                onOpenWaybill={(w) => openWaybill(w, 'journey')}
                onOpenImport={() => setImportOpen(true)}
                onOpenBulkAssign={() => setBulkAssignOpen(true)}
                onBulkReconcile={handleBulkReconcile}
                systemState={systemState}
                onRetry={() => setSystemState('ready')}
                readOnly={readOnly}
              />
            </RevealRegion>
          </div>
        )}

        {activeTab === 'fleet_hubs' && (
          <div key="tab-fleet" className="view-panel-enter">
            <RevealRegion direction="from-right">
              <FleetHubsView
                hubs={HUBS}
                drivers={DRIVERS}
                waybills={waybills}
                onJumpToHub={(hubCode) => {
                  setFilters({ ...DEFAULT_FILTERS, hub: hubCode });
                  setActiveTab('waybills');
                }}
                onJumpToDriver={(driverId) => {
                  setFilters({ ...DEFAULT_FILTERS, driver: driverId });
                  setActiveTab('waybills');
                }}
              />
            </RevealRegion>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div key="tab-timeline" className="view-panel-enter">
            <RevealRegion direction="from-right">
              <TimelineSlotView
                waybills={waybills}
                drivers={DRIVERS}
                onSelectSlot={(hour) => {
                  setFilters({ ...DEFAULT_FILTERS, slotHour: hour });
                  setActiveTab('waybills');
                }}
                onOpenWaybill={(w) => openWaybill(w, 'journey')}
              />
            </RevealRegion>
          </div>
        )}
      </main>

      {/* Detail Inspector Drawer */}
      <WaybillDrawer
        waybill={activeWaybill}
        initialTab={drawerInitialTab}
        drivers={DRIVERS}
        driverMap={driverMap}
        onClose={() => setActiveWaybillId(null)}
        onUpdateWaybill={handleUpdateWaybill}
        onAddIncident={handleAddIncident}
        onToggleIncidentResolved={handleToggleIncidentResolved}
        readOnly={readOnly}
      />

      {/* Partner Excel Import Modal */}
      <ImportExcelModal
        open={importOpen}
        existingCodes={existingCodes}
        onClose={() => setImportOpen(false)}
        onImport={handleImportWaybills}
      />

      {/* Bulk Driver Assignment Modal */}
      <BulkAssignModal
        open={bulkAssignOpen}
        count={selectedIds.size}
        drivers={DRIVERS}
        onClose={() => setBulkAssignOpen(false)}
        onConfirm={handleBulkAssign}
      />

      {/* Quick Command Palette (Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        waybills={waybills}
        drivers={DRIVERS}
        hubs={HUBS}
        onOpenWaybill={(w) => openWaybill(w, 'journey')}
        onSelectTab={setActiveTab}
        onFilterUrgent={() => {
          setActiveTab('waybills');
          setFilters({ ...DEFAULT_FILTERS, status: 'urgent' });
        }}
        onExportXlsx={() => exportWaybillsXlsx(waybills, driverMap)}
        onOpenImport={() => setImportOpen(true)}
      />

      <ToastBar notice={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
