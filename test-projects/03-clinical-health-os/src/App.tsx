import React, { useCallback, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { CLINIC_ROOMS, INITIAL_PATIENTS } from './data/patients';
import {
  ActiveView,
  PatientRecord,
  SystemSimState,
  ToastItem,
  TriageStatus,
  UserRole,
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
import { TableImportModal } from './components/clinical/TableImportModal';
import { TelemetryStrip } from './components/clinical/TelemetryStrip';
import { TopBar } from './components/clinical/TopBar';
import { DataTable } from './components/ui/DataTable';
import { PageTransition } from './components/ui/PageTransition';
import { RevealRegion } from './components/ui/RevealRegion';
import { ToastHost } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const VIEW_TITLES: Record<ActiveView, string> = {
  queue: 'Điều phối Hàng đợi Khám',
  labs: 'Duyệt Kết quả Xét nghiệm',
  schedule: 'Lịch vận hành Phòng khám',
};

export const App: React.FC = () => {
  useSmoothScroll();

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [activeView, setActiveView] = useState<ActiveView>('queue');
  const [role, setRole] = useState<UserRole>('doctor');
  const [simState, setSimState] = useState<SystemSimState>('live');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TriageStatus>('all');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  // Local draft notes preserved even across simulated offline / error states
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const readOnly = role === 'receptionist';
  const isOffline = simState === 'offline';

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

  const effectivePatients = useMemo(
    () => (simState === 'empty' ? [] : patients),
    [patients, simState]
  );

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return effectivePatients.filter((p) => {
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
  }, [effectivePatients, search, statusFilter]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const pendingLabCount = useMemo(
    () =>
      effectivePatients.reduce(
        (acc, p) =>
          acc +
          p.labOrders.filter(
            (l) => l.status === 'pending_review' || l.status === 'critical_flag'
          ).length,
        0
      ),
    [effectivePatients]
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
          message: 'Chưa thể đồng bộ ghi chú do mất kết nối. Nháp cục bộ vẫn được giữ nguyên.',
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
      if (simState === 'empty') setSimState('live');
      pushToast({
        tone: 'neutral',
        message: `Đã nhập ${records.length} hồ sơ vào hàng đợi khám.`,
        undoLabel: 'Hoàn tác',
        onUndo: () => setPatients(snapshot),
      });
    },
    [patients, pushToast, readOnly, simState]
  );

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
    if (simState === 'empty') setSimState('live');
  }, [simState]);

  return (
    <div id="workspace-top" className="min-h-[100svh] bg-canvas text-ink-primary flex flex-col">
      <TopBar
        activeView={activeView}
        onViewChange={setActiveView}
        role={role}
        onRoleChange={setRole}
        simState={simState}
        onSimStateChange={setSimState}
        queueCount={effectivePatients.length}
        pendingLabCount={pendingLabCount}
        roomCount={CLINIC_ROOMS.length}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 py-4 sm:py-5 space-y-4">
        {/* Compact Scoped Workspace Header (max 2 tiers, optical display heading >= 24px) */}
        <RevealRegion direction="from-top">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display-optical text-[24px] sm:text-[26px] font-semibold text-ink-primary">
                {VIEW_TITLES[activeView]}
              </h1>
              <p className="mt-0.5 text-xs text-ink-muted leading-[1.45]">
                Phòng khám Đa khoa &amp; Xét nghiệm An Tâm · Cơ sở Quận 3, TP.HCM
              </p>
            </div>
            {readOnly && (
              <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-status-warnBorder bg-status-warnBg px-2.5 py-1 text-xs font-medium leading-[1.45] text-status-warnInk">
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Chế độ Chỉ xem (Lễ tân)</span>
              </div>
            )}
          </div>
        </RevealRegion>

        {isOffline && (
          <OfflineErrorBanner
            draftCount={Object.keys(draftNotes).length}
            onRetry={() => setSimState('live')}
          />
        )}

        {simState === 'loading' ? (
          <SkeletonWorkspace />
        ) : (
          <>
            <RevealRegion direction="fade" delayMs={40}>
              <TelemetryStrip
                patients={effectivePatients}
                activeStatusFilter={statusFilter}
                onQuickFilter={(next) => {
                  setStatusFilter(next);
                  if (activeView !== 'queue') setActiveView('queue');
                }}
              />
            </RevealRegion>

            <PageTransition stageKey={activeView}>
              {activeView === 'queue' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <RevealRegion direction="from-left" className="lg:col-span-8">
                    {filteredPatients.length === 0 ? (
                      <EmptyStatePanel onReset={handleResetFilters} />
                    ) : (
                      <DataTable
                        rows={filteredPatients}
                        search={search}
                        onSearchChange={setSearch}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                        selectedPatientId={selectedPatientId}
                        onSelectPatient={(p) => setSelectedPatientId(p.id)}
                        onOpenImport={() => setImportOpen(true)}
                        onBulkMarkStable={handleBulkMarkStable}
                        readOnly={readOnly || isOffline}
                      />
                    )}
                  </RevealRegion>

                  <RevealRegion direction="from-right" className="lg:col-span-4">
                    <ClinicalRightRail
                      patients={effectivePatients}
                      onSelectPatient={(p) => setSelectedPatientId(p.id)}
                    />
                  </RevealRegion>
                </div>
              )}

              {activeView === 'labs' &&
                (effectivePatients.length === 0 ? (
                  <EmptyStatePanel onReset={handleResetFilters} />
                ) : (
                  <LabResultsView
                    patients={effectivePatients}
                    readOnly={readOnly}
                    isOffline={isOffline}
                    onApproveLab={handleApproveLab}
                    onSelectPatient={(p) => setSelectedPatientId(p.id)}
                  />
                ))}

              {activeView === 'schedule' && (
                <ClinicScheduleView
                  patients={effectivePatients}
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
        onCallIntoRoom={handleCallIntoRoom}
        onApproveLab={handleApproveLab}
        onDischargeOrTransfer={handleDischargeOrTransfer}
      />

      <TableImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onCommit={handleImportCommit}
        disabled={readOnly || isOffline}
      />

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default App;
