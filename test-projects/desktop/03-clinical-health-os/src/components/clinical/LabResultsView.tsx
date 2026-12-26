import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronRight, FileCheck2, FlaskConical, Lock, Search } from 'lucide-react';
import { LAB_TAT_SLA_MINUTES } from '../../data/patients';
import { LabApprovalStatus, LabOrder, PatientRecord } from '../../types/clinical';
import { Button, useActionMorph } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { CopyableValue } from '../ui/CopyableValue';
import { Input } from '../ui/Input';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';

interface LabResultsViewProps {
  patients: PatientRecord[];
  readOnly: boolean;
  isOffline: boolean;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  highlightedLabIds?: Set<string>;
  onApproveLab: (patientId: string, labId: string) => boolean;
  onSelectPatient: (patient: PatientRecord) => void;
}

type PanelFilter = 'all' | LabOrder['panel'];
type LabStatusFilter = 'all' | 'needs_action' | LabApprovalStatus;

const PANEL_OPTIONS: ComboboxOption<PanelFilter>[] = [
  { value: 'all', label: 'All Panels' },
  { value: 'Immunology', label: 'Immunology' },
  { value: 'Chemistry', label: 'Chemistry' },
  { value: 'Hematology', label: 'Hematology' },
  { value: 'Imaging', label: 'Imaging' },
];

const STATUS_OPTIONS: ComboboxOption<LabStatusFilter>[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'needs_action', label: 'Needs Sign-Off', dotClass: 'bg-status-warnDot' },
  { value: 'critical_flag', label: 'Critical Flag', dotClass: 'bg-status-badDot' },
  { value: 'processing', label: 'Processing', dotClass: 'bg-status-neutralDot' },
  { value: 'approved', label: 'Signed Off', dotClass: 'bg-status-okDot' },
];

const LAB_TONES: Record<LabOrder['status'], { label: string; tone: StatusTone }> = {
  critical_flag: { label: 'Critical Flag', tone: 'critical' },
  pending_review: { label: 'Pending Review', tone: 'warn' },
  processing: { label: 'Processing', tone: 'neutral' },
  approved: { label: 'Signed Off', tone: 'ok' },
};

const LAB_PRIORITY: Record<LabOrder['status'], number> = {
  critical_flag: 0,
  pending_review: 1,
  processing: 2,
  approved: 3,
};

const LabRowApproveButton: React.FC<{
  lab: LabOrder;
  disabled: boolean;
  onApprove: () => boolean;
}> = ({ lab, disabled, onApprove }) => {
  const morph = useActionMorph();
  if (lab.status === 'approved') {
    return (
      <span className="tabular-mono text-xs font-medium text-status-okInk px-2">Signed Off</span>
    );
  }
  return (
    <Button
      variant={lab.status === 'critical_flag' ? 'primary' : 'secondary'}
      size="sm"
      disabled={disabled || lab.status === 'processing'}
      actionState={morph.state}
      onClick={() => morph.trigger(onApprove, 300)}
      icon={
        disabled ? (
          <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
        ) : (
          <FileCheck2 className="h-3.5 w-3.5" strokeWidth={1.5} />
        )
      }
    >
      Sign Off
    </Button>
  );
};

export const LabResultsView: React.FC<LabResultsViewProps> = ({
  patients,
  readOnly,
  isOffline,
  searchInputRef,
  highlightedLabIds,
  onApproveLab,
  onSelectPatient,
}) => {
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState<PanelFilter>('all');
  const [statusFilter, setStatusFilter] = useState<LabStatusFilter>('all');

  const allLabs = useMemo(() => {
    const list: { lab: LabOrder; patient: PatientRecord }[] = [];
    patients.forEach((p) => {
      p.labOrders.forEach((lab) => list.push({ lab, patient: p }));
    });
    return list.sort((a, b) => LAB_PRIORITY[a.lab.status] - LAB_PRIORITY[b.lab.status]);
  }, [patients]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLabs.filter(({ lab }) => {
      if (panel !== 'all' && lab.panel !== panel) return false;
      if (statusFilter === 'needs_action') {
        if (lab.status !== 'critical_flag' && lab.status !== 'pending_review') return false;
      } else if (statusFilter !== 'all' && lab.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lab.id.toLowerCase().includes(q) ||
        lab.testName.toLowerCase().includes(q) ||
        lab.patientName.toLowerCase().includes(q)
      );
    });
  }, [allLabs, panel, search, statusFilter]);

  const panelStats = useMemo(() => {
    const panels: LabOrder['panel'][] = ['Immunology', 'Chemistry', 'Hematology', 'Imaging'];
    return panels.map((name) => {
      const items = allLabs.filter((x) => x.lab.panel === name);
      const pending = items.filter(
        (x) => x.lab.status === 'pending_review' || x.lab.status === 'critical_flag'
      ).length;
      const avgTat =
        items.length === 0
          ? 0
          : Math.round(items.reduce((s, x) => s + x.lab.turnaroundMin, 0) / items.length);
      return { name, total: items.length, pending, avgTat };
    });
  }, [allLabs]);

  const tatTakeaway = useMemo(() => {
    const active = panelStats.filter((p) => p.total > 0);
    if (active.length === 0) return 'No lab specimens logged in this shift';
    const onTime = active.filter((p) => p.avgTat <= LAB_TAT_SLA_MINUTES).length;
    const slowest = active.reduce((best, cur) => (cur.avgTat > best.avgTat ? cur : best), active[0]);
    if (onTime === active.length) {
      return `All ${active.length} panels within ${LAB_TAT_SLA_MINUTES}m turnaround SLA`;
    }
    return `${onTime}/${active.length} panels on SLA — ${slowest.name} averaging ${slowest.avgTat}m`;
  }, [panelStats]);

  const criticalLabs = useMemo(
    () => allLabs.filter((x) => x.lab.status === 'critical_flag'),
    [allLabs]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-8">
        <div className="rounded-[10px] border border-line-card bg-surface shadow-card">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 border-b border-line px-3.5 py-2.5">
            <div className="flex w-full sm:w-auto sm:flex-1 min-w-0 flex-wrap sm:flex-nowrap items-center gap-2">
              <Input
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search lab ID, test, patient..."
                aria-label="Search lab results"
                wrapperClassName="w-full sm:min-w-[224px] sm:flex-1 sm:max-w-[290px]"
                leadingIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
                trailingHint={
                  !search ? (
                    <kbd className="hidden sm:inline-block rounded-[4px] border border-line bg-canvas px-1.5 py-0.5 tabular-mono text-[10px] text-ink-muted">
                      Ctrl K
                    </kbd>
                  ) : undefined
                }
              />
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                <Combobox
                  value={statusFilter}
                  options={STATUS_OPTIONS}
                  onChange={setStatusFilter}
                  ariaLabel="Filter by sign-off status"
                  className="w-full sm:w-[168px] shrink-0"
                />
                <Combobox
                  value={panel}
                  options={PANEL_OPTIONS}
                  onChange={setPanel}
                  ariaLabel="Filter by lab panel"
                  menuAlign="right"
                  className="w-full sm:w-[160px] shrink-0"
                />
              </div>
            </div>
            <span className="tabular-mono text-xs text-ink-muted shrink-0">
              {filteredLabs.length} {filteredLabs.length === 1 ? 'panel' : 'panels'}
            </span>
          </div>

          {filteredLabs.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink-primary">
                No lab results match the current filter.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setSearch('');
                  setPanel('all');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredLabs.map(({ lab, patient }) => {
                const toneMeta = LAB_TONES[lab.status];
                const isAbnormal =
                  lab.status === 'critical_flag' || lab.status === 'pending_review';
                const isArrived = highlightedLabIds?.has(lab.id) ?? false;

                return (
                  <div
                    key={lab.id}
                    className="group relative px-3.5 sm:px-4 py-3 transition-colors hover:bg-subtle/60"
                  >
                    {isArrived && (
                      <span
                        aria-hidden="true"
                        className="row-arrival-flash pointer-events-none absolute inset-0 border-l-2 border-clinical bg-clinical-soft/75"
                      />
                    )}

                    <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <CopyableValue
                            value={lab.id}
                            label={`Copy lab ID ${lab.id}`}
                            revealOnGroupHover
                            className="text-xs font-semibold text-clinical-ink"
                          />
                          <span className="text-xs text-ink-muted">·</span>
                          <span className="text-xs font-medium text-ink-secondary">
                            {lab.panel}
                          </span>
                          <span className="text-xs text-ink-muted">·</span>
                          <span className="tabular-mono text-xs text-ink-muted">
                            Ordered {lab.orderedAt} · TAT {lab.turnaroundMin}m
                          </span>
                        </div>

                        <div className="mt-1 text-sm font-semibold leading-[1.4] text-ink-primary">
                          {lab.testName}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <button
                            type="button"
                            onClick={() => onSelectPatient(patient)}
                            className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[28px] sm:min-w-0 max-w-full items-center gap-1 rounded-[5px] px-1.5 -ml-1.5 text-xs font-medium leading-[1.45] text-clinical-ink transition-colors hover:bg-clinical-soft/60 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 text-left"
                          >
                            <span className="truncate">
                              {patient.fullName} ({patient.room})
                            </span>
                            <ChevronRight
                              className="h-3.5 w-3.5 shrink-0 opacity-70"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </button>
                          {isAbnormal && (
                            <span className="tabular-mono text-[11px] text-ink-muted">
                              Ref: {lab.referenceRange}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 pt-1 sm:pt-0">
                        <div className="text-left sm:text-right tabular-mono">
                          <div
                            className={`text-sm font-semibold ${
                              lab.status === 'critical_flag'
                                ? 'text-status-badInk'
                                : 'text-ink-primary'
                            }`}
                          >
                            {lab.resultValue}
                          </div>
                          <div className="text-[11px] text-ink-muted">{lab.unit}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge tone={toneMeta.tone} label={toneMeta.label} />
                          <LabRowApproveButton
                            lab={lab}
                            disabled={readOnly || isOffline}
                            onApprove={() => onApproveLab(patient.id, lab.id)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="relative mt-1">
                      <Collapsible
                        title="Reference Range & Technician"
                        meta={lab.technician}
                        indent
                      >
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-secondary">
                          <span>
                            Reference Range:{' '}
                            <strong className="tabular-mono text-ink-primary">
                              {lab.referenceRange}
                            </strong>
                          </span>
                          <span>
                            Ordering Physician:{' '}
                            <strong className="text-ink-primary">{patient.doctor}</strong>
                          </span>
                        </div>
                      </Collapsible>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Decision-First Right Rail: Critical Flags FIRST, then interactive SLA Turnaround cross-filter */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
            <div className="inline-flex items-center gap-1.5">
              <AlertTriangle
                className="h-4 w-4 text-status-badDot shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h3 className="text-[13px] font-semibold text-ink-primary">
                Critical Values Pending Sign-Off
              </h3>
            </div>
            <span className="tabular-mono text-xs font-semibold text-status-badInk">
              {criticalLabs.length} {criticalLabs.length === 1 ? 'panel' : 'panels'}
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {criticalLabs.length === 0 ? (
              <p className="text-xs leading-[1.5] text-ink-muted py-1">
                All critical lab flags have been reviewed and signed off.
              </p>
            ) : (
              criticalLabs.map(({ lab, patient }) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onSelectPatient(patient)}
                  className="flex min-h-[54px] w-full items-center justify-between gap-2 rounded-[7px] border border-line bg-canvas/60 px-3 py-2.5 text-left transition-colors hover:border-line-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] leading-[1.35] text-ink-primary">
                      <span className="font-semibold">{patient.fullName}</span>
                      <span className="mx-1.5 text-ink-muted">·</span>
                      <span className="tabular-mono text-xs font-medium text-ink-secondary">
                        {patient.room}
                      </span>
                    </div>
                    <div className="mt-0.5 tabular-mono text-xs font-medium leading-[1.4] text-status-badInk">
                      {lab.shortTestName ?? lab.testName}: {lab.resultValue} {lab.unit}
                    </div>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-ink-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4">
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-line">
            <div className="flex items-start gap-2 min-w-0">
              <FlaskConical
                className="mt-0.5 h-4 w-4 text-clinical shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">
                  {tatTakeaway}
                </h3>
                <p className="text-[11px] text-ink-muted">
                  Avg turnaround · {LAB_TAT_SLA_MINUTES}m SLA · Click panel to filter
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {panelStats.map((st) => {
              const barPct = Math.min(100, Math.round((st.avgTat / 30) * 100));
              const slaPct = Math.round((LAB_TAT_SLA_MINUTES / 30) * 100);
              const overSla = st.avgTat > LAB_TAT_SLA_MINUTES;
              const isSelected = panel === st.name;

              return (
                <button
                  key={st.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setPanel((cur) => (cur === st.name ? 'all' : st.name))}
                  className={`block min-h-[56px] w-full rounded-[7px] border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${
                    isSelected
                      ? 'border-clinical bg-clinical-soft/55 ring-1 ring-clinical/20'
                      : 'border-transparent hover:border-line hover:bg-subtle/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          st.total === 0
                            ? 'bg-status-neutralDot'
                            : overSla
                              ? 'bg-status-warnDot'
                              : 'bg-status-okDot'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{st.name}</span>
                    </span>
                    <span
                      className={`tabular-mono font-semibold ${
                        st.total === 0
                          ? 'text-ink-muted'
                          : overSla
                            ? 'text-status-warnInk'
                            : 'text-clinical-ink'
                      }`}
                    >
                      {st.total === 0 ? '—' : `${st.avgTat} min`}
                    </span>
                  </div>
                  <div className="mt-1.5 relative h-1.5 w-full rounded-full bg-band">
                    <div
                      className={`h-full rounded-full ${
                        overSla ? 'bg-status-warnDot' : 'bg-clinical'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                    <span
                      style={{ left: `${slaPct}%` }}
                      aria-hidden="true"
                      className="absolute -top-0.5 h-2.5 w-0.5 bg-ink-secondary/60"
                    />
                  </div>
                  <div className="mt-1 tabular-mono text-[11px] text-ink-muted">
                    {st.total} {st.total === 1 ? 'panel' : 'panels'} · Pending: {st.pending}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
