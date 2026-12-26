import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, RefreshCw } from 'lucide-react';
import {
  CLINIC_ROOMS,
  INITIAL_PATIENTS,
  LAB_TAT_SLA_MINUTES,
  SHIFT_CONFIG,
  WAIT_SLA_MINUTES,
} from './data/patients';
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
import { TabPulseState, TopBar } from './components/clinical/TopBar';
import { Button } from './components/ui/Button';
import { DataTable } from './components/ui/DataTable';
import { PageTransition } from './components/ui/PageTransition';
import { ToastHost } from './components/ui/ToastHost';
import { useSmoothScroll } from './components/ui/useSmoothScroll';

const VIEW_TITLES: Record<ActiveView, string> = {
  queue: 'Patient Queue',
  labs: 'Lab Results',
  schedule: 'Exam Rooms',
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
  const [role, setRole] = useState<UserRole>('physician');

  // Authentic browser online/offline connectivity listener
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => SHIFT_CONFIG.morning.nowLabel);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TriageStatus>('all');
  const [hourFilter, setHourFilter] = useState<number | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeMode, setIntakeMode] = useState<IntakeModalMode>('single');

  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Spatial causality states: tab badge springs + one-shot row arrival highlights
  const [tabPulses, setTabPulses] = useState<Record<ActiveView, TabPulseState>>({
    queue: { key: 0, active: false },
    labs: { key: 0, active: false },
    schedule: { key: 0, active: false },
  });
  const [telemetryPulse, setTelemetryPulse] = useState<{
    key: number;
    target: 'queue' | 'labs' | null;
  }>({ key: 0, target: null });
  const [highlightedPatientIds, setHighlightedPatientIds] = useState<Set<string>>(new Set());
  const [highlightedLabIds, setHighlightedLabIds] = useState<Set<string>>(new Set());

  const refreshTimerRef = useRef<number | null>(null);
  const pulseTimersRef = useRef<Record<string, number>>({});
  const highlightTimersRef = useRef<number[]>([]);
  const queueSearchRef = useRef<HTMLInputElement>(null);
  const labSearchRef = useRef<HTMLInputElement>(null);

  const triageReadOnly = role === 'lab_director';
  const labSignOffReadOnly = role === 'nurse';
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
      Object.values(pulseTimersRef.current).forEach((id) => window.clearTimeout(id));
      highlightTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const pulseTab = useCallback((view: ActiveView, delta?: string) => {
    setTabPulses((prev) => ({
      ...prev,
      [view]: { key: prev[view].key + 1, active: true, delta },
    }));
    if (view === 'queue' || view === 'labs') {
      setTelemetryPulse((prev) => ({ key: prev.key + 1, target: view }));
    }
    if (pulseTimersRef.current[view]) {
      window.clearTimeout(pulseTimersRef.current[view]);
    }
    pulseTimersRef.current[view] = window.setTimeout(() => {
      setTabPulses((prev) => ({
        ...prev,
        [view]: { ...prev[view], active: false, delta: undefined },
      }));
    }, 1500);
  }, []);

  const flashPatients = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setHighlightedPatientIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    const timer = window.setTimeout(() => {
      setHighlightedPatientIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    }, 1700);
    highlightTimersRef.current.push(timer);
  }, []);

  const flashLab = useCallback((labId: string) => {
    setHighlightedLabIds((prev) => {
      const next = new Set(prev);
      next.add(labId);
      return next;
    });
    const timer = window.setTimeout(() => {
      setHighlightedLabIds((prev) => {
        const next = new Set(prev);
        next.delete(labId);
        return next;
      });
    }, 1700);
    highlightTimersRef.current.push(timer);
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
        setHourFilter(null);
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
      if (hourFilter !== null && p.arrivalHour !== hourFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.chiefComplaint.toLowerCase().includes(q) ||
        p.doctor.toLowerCase().includes(q)
      );
    });
  }, [shiftPatients, search, statusFilter, hourFilter]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  );

  const criticalCount = useMemo(
    () => shiftPatients.filter((p) => p.status === 'critical').length,
    [shiftPatients]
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

  const criticalLabCount = useMemo(
    () =>
      shiftPatients.reduce(
        (acc, p) => acc + p.labOrders.filter((l) => l.status === 'critical_flag').length,
        0
      ),
    [shiftPatients]
  );

  const handleDraftChange = useCallback((patientId: string, note: string) => {
    setDraftNotes((prev) => ({ ...prev, [patientId]: note }));
  }, []);

  const handleSaveNote = useCallback(
    (patientId: string, note: string): boolean => {
      if (triageReadOnly) return false;
      if (isOffline) {
        pushToast({
          tone: 'error',
          message: 'Unable to sync note while offline. Local draft remains preserved.',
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
      flashPatients([patientId]);
      return true;
    },
    [flashPatients, isOffline, pushToast, triageReadOnly]
  );

  const handleUpdateVitals = useCallback(
    (patientId: string, vitals: VitalSigns): boolean => {
      if (triageReadOnly || isOffline) return false;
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
      flashPatients([patientId]);
      pulseTab('queue');
      return true;
    },
    [flashPatients, isOffline, pulseTab, triageReadOnly]
  );

  const handleCallIntoRoom = useCallback(
    (patientId: string): boolean => {
      if (triageReadOnly || isOffline) return false;
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId ? { ...p, status: 'in_exam', waitMinutes: 0 } : p
        )
      );
      flashPatients([patientId]);
      pulseTab('queue');
      return true;
    },
    [flashPatients, isOffline, pulseTab, triageReadOnly]
  );

  const handleApproveLab = useCallback(
    (patientId: string, labId: string): boolean => {
      if (labSignOffReadOnly || isOffline) return false;
      const target = patients.find((p) => p.id === patientId);
      const willTransitionQueue = Boolean(
        target &&
          target.status === 'waiting_lab' &&
          !target.labOrders.some(
            (l) =>
              l.id !== labId &&
              (l.status === 'pending_review' || l.status === 'critical_flag')
          )
      );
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
      flashLab(labId);
      flashPatients([patientId]);
      pulseTab('labs', '-1');
      if (willTransitionQueue) {
        pulseTab('queue', '✓');
      }
      return true;
    },
    [flashLab, flashPatients, isOffline, labSignOffReadOnly, patients, pulseTab]
  );

  const handleDischargeOrTransfer = useCallback(
    (target: PatientRecord) => {
      if (triageReadOnly || isOffline) return;
      const snapshot = patients;
      setPatients((prev) =>
        prev.map((p) =>
          p.id === target.id ? { ...p, status: 'stable', waitMinutes: 0 } : p
        )
      );
      setSelectedPatientId(null);
      flashPatients([target.id]);
      pulseTab('queue');
      pushToast({
        tone: 'neutral',
        message: `Completed visit for ${target.id} (${target.fullName}).`,
        undoLabel: 'Undo',
        onUndo: () => setPatients(snapshot),
      });
    },
    [flashPatients, isOffline, patients, pulseTab, pushToast, triageReadOnly]
  );

  const handleBulkMarkStable = useCallback(
    (ids: string[]) => {
      if (triageReadOnly || isOffline || ids.length === 0) return;
      const idSet = new Set(ids);
      const snapshot = patients;
      setPatients((prev) =>
        prev.map((p) => (idSet.has(p.id) ? { ...p, status: 'stable', waitMinutes: 0 } : p))
      );
      flashPatients(ids);
      pulseTab('queue');
      pushToast({
        tone: 'neutral',
        message: `Marked ${ids.length} ${ids.length === 1 ? 'record' : 'records'} as Stable.`,
        undoLabel: 'Undo',
        onUndo: () => setPatients(snapshot),
      });
    },
    [flashPatients, isOffline, patients, pulseTab, pushToast, triageReadOnly]
  );

  const handleImportCommit = useCallback(
    (records: PatientRecord[]) => {
      if (triageReadOnly || records.length === 0) return;
      const snapshot = patients;
      setPatients((prev) => [...records, ...prev]);
      setStatusFilter('all');
      setHourFilter(null);
      flashPatients(records.map((r) => r.id));
      pulseTab('queue', `+${records.length}`);
      pushToast({
        tone: 'neutral',
        message:
          records.length === 1
            ? `Admitted ${records[0].id} (${records[0].fullName}) to the queue.`
            : `Imported ${records.length} records to the patient queue.`,
        undoLabel: 'Undo',
        onUndo: () => setPatients(snapshot),
      });
    },
    [flashPatients, patients, pulseTab, pushToast, triageReadOnly]
  );

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
    setHourFilter(null);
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
        criticalCount={criticalCount}
        pendingLabCount={pendingLabCount}
        criticalLabCount={criticalLabCount}
        roomCount={shiftRooms.length}
        tabPulses={tabPulses}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 pt-4 sm:pt-5 pb-16 space-y-4">
        {/* Compact Scoped Workspace Header (max 2 tiers, optical display heading >= 24px) */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display-optical text-[24px] sm:text-[26px] font-semibold text-ink-primary">
              {VIEW_TITLES[activeView]}
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted leading-[1.45]">
              Outpatient Queue &amp; Lab Triage · Suite 3B · {SHIFT_CONFIG[shift].label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {role === 'lab_director' && (
              <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-status-warnBorder bg-status-warnBg px-2.5 py-1 text-xs font-medium leading-[1.45] text-status-warnInk">
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Lab Sign-Off Scope · Read-Only Triage</span>
              </div>
            )}
            <span className="tabular-mono text-xs text-ink-muted">
              Synced {lastSyncedAt}
            </span>
            <Button
              variant="secondary"
              size="sm"
              actionState={isRefreshing ? 'loading' : 'idle'}
              onClick={() => triggerShiftRefresh()}
              icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />}
            >
              Refresh
            </Button>
          </div>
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
              activeView={activeView}
              activeStatusFilter={statusFilter}
              pulseKey={telemetryPulse.key}
              pulseTarget={telemetryPulse.target}
              onQuickFilter={(next) => {
                setStatusFilter(next);
                if (activeView !== 'queue') setActiveView('queue');
              }}
              onJumpToLabs={() => setActiveView('labs')}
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
                        hourFilter={hourFilter}
                        onClearHourFilter={() => setHourFilter(null)}
                        highlightedRowIds={highlightedPatientIds}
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
                        readOnly={triageReadOnly || isOffline}
                      />
                    )}
                  </div>

                  <div className="lg:col-span-4">
                    <ClinicalRightRail
                      patients={shiftPatients}
                      rooms={shiftRooms}
                      shift={shift}
                      selectedHour={hourFilter}
                      onSelectHour={setHourFilter}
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
                    readOnly={labSignOffReadOnly}
                    isOffline={isOffline}
                    searchInputRef={labSearchRef}
                    highlightedLabIds={highlightedLabIds}
                    onApproveLab={handleApproveLab}
                    onSelectPatient={(p) => setSelectedPatientId(p.id)}
                  />
                ))}

              {activeView === 'schedule' && (
                <ClinicScheduleView
                  patients={shiftPatients}
                  rooms={shiftRooms}
                  shift={shift}
                  selectedHour={hourFilter}
                  onSelectHour={setHourFilter}
                  onSelectPatient={(p) => setSelectedPatientId(p.id)}
                />
              )}
            </PageTransition>
          </>
        )}
      </main>

      <footer className="border-t border-line bg-surface/75">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3 text-xs text-ink-muted">
          <span>Alder Clinical · Outpatient Triage Desk · Suite 3B</span>
          <span className="tabular-mono">
            Wait SLA {WAIT_SLA_MINUTES}m · Lab TAT SLA {LAB_TAT_SLA_MINUTES}m
          </span>
        </div>
      </footer>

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
        disabled={triageReadOnly || isOffline}
      />

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default App;
