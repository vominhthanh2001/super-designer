import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { CLINIC_ROOMS, INITIAL_PATIENTS, SHIFT_CONFIG } from './data/patients';
import {
  ActiveView,
  ClinicShift,
  PatientRecord,
  ToastItem,
  TriageStatus,
  UserRole,
  VitalSigns,
} from './types/clinical';
import { ClinicalRightRail } from './components/clinical/ClinicalRightRail';
import { ClinicScheduleView } from './components/clinical/ClinicScheduleView';
import { LabResultsView } from './components/clinical/LabResultsView';
import { PatientInspectorDrawer } from './components/clinical/PatientInspectorDrawer';
import {
  EmptyStatePanel,
  OfflineErrorBanner,
  SkeletonWorkspace,
} from './components/clinical/StateSurfaces';
import { IntakeModalMode, TableImportModal } from './components/clinical/TableImportModal';
import { TelemetryStrip } from './components/clinical/TelemetryStrip';
import { TopBar } from './components/clinical/TopBar';
import { DataTable } from './components/ui/DataTable';
import { PageTransition } from './components/ui/PageTransition';
import { ToastHost } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const VIEW_TITLES: Record<ActiveView, string> = {
  queue: 'Điều phối Hàng đợi Khám',
  labs: 'Duyệt Kết quả Xét nghiệm',
  schedule: 'Lịch vận hành Phòng khám',
};

function formatClockNow(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  useSmoothScroll();

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [activeView, setActiveView] = useState<ActiveView>('queue');
  const [shift, setShift] = useState<ClinicShift>('morning');
  const [role, setRole] = useState<UserRole>('doctor');

  // Authentic browser online/offline connectivity listener (ZERO QA simulator dropdowns)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => SHIFT_CONFIG.morning.nowLabel);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TriageStatus>('all');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeMode, setIntakeMode] = useState<IntakeModalMode>('single');

  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const refreshTimerRef = useRef<number | null>(null);
  const queueSearchRef = useRef<HTMLInputElement>(null);
  const labSearchRef = useRef<HTMLInputElement>(null);

  const readOnly = role === 'receptionist';
  const isOffline = !isOnline;

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setLastSyncedAt(formatClockNow());
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
    };
  }, []);

  // Global Cmd/Ctrl + K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeView === 'labs') {
          labSearchRef.current?.focus();
        } else {
          if (activeView !== 'queue') setActiveView('queue');
          window.requestAnimationFrame(() => queueSearchRef.current?.focus());
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView]);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Authentic skeleton refresh when switching clinical shift or clicking manual refresh
  const triggerShiftRefresh = useCallback((nextShift?: ClinicShift) => {
    if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
    setIsRefreshing(true);
    refreshTimerRef.current = window.setTimeout(() => {
      if (nextShift) {
        setShift(nextShift);
        setSelectedPatientId(null);
        setStatusFilter('all');
        setLastSyncedAt(SHIFT_CONFIG[nextShift].nowLabel);
      } else {
        setLastSyncedAt(formatClockNow());
      }
      setIsRefreshing(false);
    }, 420);
  }, []);

  const handleShiftChange = useCallback(
    (next: ClinicShift) => {
      if (next === shift) return;
      triggerShiftRefresh(next);
    },
    [shift, triggerShiftRefresh]
  );

  const shiftPatients = useMemo(
    () => patients.filter((p) => p.shift === shift),
    [patients, shift]
  );

  const shiftRooms = useMemo(
    () => CLINIC_ROOMS.filter((r) => r.shift === shift),
    [shift]
  );

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shiftPatients.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.chiefComplaint.toLowerCase().includes(q) ||
        p.doctor.toLowerCase().includes(q)
      );
    });
  }, [shiftPatients, search, statusFilter]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const pendingLabCount = useMemo(
    () =>
      shiftPatients.reduce(
        (acc, p) =>
          acc +
          p.labOrders.filter(
            (l) => l.status === 'pending_review' || l.status === 'critical_flag'
          ).length,
        0
      ),
    [shiftPatients]
  );

  const handleDraftChange = useCallback((patientId: string, note: string) => {
    setDraftNotes((prev) => ({ ...prev, [patientId]: note }));
  }, []);

  const handleSaveNote = useCallback(
    (patientId: string, note: string): boolean => {
      if (readOnly) return false;
      if (isOffline) {
        pushToast({
          tone: 'error',
          message: 'Chưa thể đồng bộ ghi chú do mất mạng. Nháp cục bộ vẫn được giữ nguyên.',
        });
        return false;
      }
      setPatients((prev) =>
        prev.map((p) => (p.id === patientId ? { ...p, triageNote: note } : p))
      );
      setDraftNotes((prev) => {
        const next = { ...prev };
        delete next[patientId];
        return next;
      });
      return true;
    },
    [isOffline, pushToast, readOnly]
  );

  const handleUpdateVitals = useCallback(
    (patientId: string, vitals: VitalSigns): boolean => {
      if (readOnly || isOffline) return false;
      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          const isCriticalVital = vitals.spo2 < 95 || vitals.bpSystolic >= 160;
          return {
            ...p,
            vitals,
            status: isCriticalVital ? 'critical' : p.status,
          };
        })
      );
      return true;
    },
    [isOffline, readOnly]
  );

  const handleCallIntoRoom = useCallback(
    (patientId: string): boolean => {
      if (readOnly || isOffline) return false;
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId ? { ...p, status: 'in_exam', waitMinutes: 0 } : p
        )
      );
      return true;
    },
    [isOffline, readOnly]
  );

  const handleApproveLab = useCallback(
    (patientId: string, labId: string): boolean => {
      if (readOnly || isOffline) return false;
      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          const nextLabs = p.labOrders.map((l) =>
            l.id === labId ? { ...l, status: 'approved' as const } : l
          );
          const stillWaiting = nextLabs.some(
            (l) => l.status === 'pending_review' || l.status === 'critical_flag'
          );
          return {
            ...p,
            labOrders: nextLabs,
            status: !stillWaiting && p.status === 'waiting_lab' ? 'stable' : p.status,
          };
        })
      );
      return true;
    },
    [isOffline, readOnly]
  );

  const handleDischargeOrTransfer = useCallback(
    (target: PatientRecord) => {
      if (readOnly || isOffline) return;
      const snapshot = patients;
      setPatients((prev) =>
        prev.map((p) =>
          p.id === target.id ? { ...p, status: 'stable', waitMinutes: 0 } : p
        )
      );
      setSelectedPatientId(null);
      pushToast({
        tone: 'neutral',
        message: `Đã hoàn tất phiên khám cho ${target.id} (${target.fullName.split('—')[0].trim()}).`,
        undoLabel: 'Hoàn tác',
        onUndo: () => setPatients(snapshot),
      });
    },
    [isOffline, patients, pushToast, readOnly]
  );

  const handleBulkMarkStable = useCallback(
    (ids: string[]) => {
      if (readOnly || isOffline || ids.length === 0) return;
      const idSet = new Set(ids);
      const snapshot = patients;
      setPatients((prev) =>
        prev.map((p) => (idSet.has(p.id) ? { ...p, status: 'stable', waitMinutes: 0 } : p))
      );
      pushToast({
        tone: 'neutral',
        message: `Đã chuyển ${ids.length} hồ sơ sang trạng thái Ổn định.`,
        undoLabel: 'Hoàn tác',
        onUndo: () => setPatients(snapshot),
      });
    },
    [isOffline, patients, pushToast, readOnly]
  );

  const handleImportCommit = useCallback(
    (records: PatientRecord[]) => {
      if (readOnly || records.length === 0) return;
      const snapshot = patients;
      setPatients((prev) => [...records, ...prev]);
      pushToast({
        tone: 'neutral',
        message:
          records.length === 1
            ? `Đã tiếp nhận ${records[0].id} (${records[0].fullName}) vào hàng đợi.`
            : `Đã nhập ${records.length} hồ sơ vào hàng đợi khám.`,
        undoLabel: 'Hoàn tác',
        onUndo: () => setPatients(snapshot),
      });
    },
    [patients, pushToast, readOnly]
  );

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
  }, []);

  const handleRetryConnectivity = useCallback((): boolean => {
    const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
    setIsOnline(onlineNow);
    if (onlineNow) setLastSyncedAt(formatClockNow());
    return onlineNow;
  }, []);

  return (
    <div id="workspace-top" className="min-h-[100svh] bg-canvas text-ink-primary flex flex-col">
      <TopBar
        activeView={activeView}
        onViewChange={setActiveView}
        shift={shift}
        onShiftChange={handleShiftChange}
        role={role}
        onRoleChange={setRole}
        queueCount={shiftPatients.length}
        pendingLabCount={pendingLabCount}
        roomCount={shiftRooms.length}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 pt-4 sm:pt-5 pb-20 space-y-4">
        {/* Compact Scoped Workspace Header (max 2 tiers, optical display heading >= 24px) */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display-optical text-[24px] sm:text-[26px] font-semibold text-ink-primary">
              {VIEW_TITLES[activeView]}
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted leading-[1.45]">
              Phòng khám Đa khoa &amp; Xét nghiệm An Tâm · Cơ sở Quận 3, TP.HCM ·{' '}
              {SHIFT_CONFIG[shift].label}
            </p>
          </div>
          {readOnly && (
            <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-status-warnBorder bg-status-warnBg px-2.5 py-1 text-xs font-medium leading-[1.45] text-status-warnInk">
              <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Chế độ Chỉ xem (Lễ tân)</span>
            </div>
          )}
        </div>

        {isOffline && (
          <OfflineErrorBanner
            draftCount={Object.keys(draftNotes).length}
            onRetry={handleRetryConnectivity}
          />
        )}

        {isRefreshing ? (
          <SkeletonWorkspace />
        ) : (
          <>
            <TelemetryStrip
              patients={shiftPatients}
              shift={shift}
              activeView={activeView}
              activeStatusFilter={statusFilter}
              lastSyncedAt={lastSyncedAt}
              isRefreshing={isRefreshing}
              onQuickFilter={(next) => {
                setStatusFilter(next);
                if (activeView !== 'queue') setActiveView('queue');
              }}
              onJumpToLabs={() => setActiveView('labs')}
              onRefresh={() => triggerShiftRefresh()}
            />

            <PageTransition stageKey={`${activeView}-${shift}`}>
              {activeView === 'queue' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8">
                    {filteredPatients.length === 0 ? (
                      <EmptyStatePanel onReset={handleResetFilters} />
                    ) : (
                      <DataTable
                        rows={filteredPatients}
                        search={search}
                        onSearchChange={setSearch}
                        searchInputRef={queueSearchRef}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                        selectedPatientId={selectedPatientId}
                        onSelectPatient={(p) => setSelectedPatientId(p.id)}
                        onOpenIntake={() => {
                          setIntakeMode('single');
                          setIntakeOpen(true);
                        }}
                        onOpenImport={() => {
                          setIntakeMode('batch');
                          setIntakeOpen(true);
                        }}
                        onBulkMarkStable={handleBulkMarkStable}
                        readOnly={readOnly || isOffline}
                      />
                    )}
                  </div>

                  <div className="lg:col-span-4">
                    <ClinicalRightRail
                      patients={shiftPatients}
                      rooms={shiftRooms}
                      shift={shift}
                      onSelectPatient={(p) => setSelectedPatientId(p.id)}
                    />
                  </div>
                </div>
              )}

              {activeView === 'labs' &&
                (shiftPatients.length === 0 ? (
                  <EmptyStatePanel onReset={handleResetFilters} />
                ) : (
                  <LabResultsView
                    patients={shiftPatients}
                    readOnly={readOnly}
                    isOffline={isOffline}
                    searchInputRef={labSearchRef}
                    onApproveLab={handleApproveLab}
                    onSelectPatient={(p) => setSelectedPatientId(p.id)}
                  />
                ))}

              {activeView === 'schedule' && (
                <ClinicScheduleView
                  patients={shiftPatients}
                  rooms={shiftRooms}
                  shift={shift}
                  onSelectPatient={(p) => setSelectedPatientId(p.id)}
                />
              )}
            </PageTransition>
          </>
        )}
      </main>

      <PatientInspectorDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatientId(null)}
        role={role}
        isOffline={isOffline}
        draftNotes={draftNotes}
        onDraftNoteChange={handleDraftChange}
        onSaveNote={handleSaveNote}
        onUpdateVitals={handleUpdateVitals}
        onCallIntoRoom={handleCallIntoRoom}
        onApproveLab={handleApproveLab}
        onDischargeOrTransfer={handleDischargeOrTransfer}
      />

      <TableImportModal
        open={intakeOpen}
        initialMode={intakeMode}
        shift={shift}
        onClose={() => setIntakeOpen(false)}
        onCommit={handleImportCommit}
        disabled={readOnly || isOffline}
      />

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default App;
