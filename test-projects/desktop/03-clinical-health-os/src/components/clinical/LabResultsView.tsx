import React, { useMemo, useState } from 'react';
import { AlertTriangle, FileCheck2, FlaskConical, Lock, Search } from 'lucide-react';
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
  onApproveLab: (patientId: string, labId: string) => boolean;
  onSelectPatient: (patient: PatientRecord) => void;
}

type PanelFilter = 'all' | LabOrder['panel'];
type LabStatusFilter = 'all' | 'needs_action' | LabApprovalStatus;

const PANEL_OPTIONS: ComboboxOption<PanelFilter>[] = [
  { value: 'all', label: 'Tất cả nhóm XN' },
  { value: 'Miễn dịch', label: 'Miễn dịch' },
  { value: 'Sinh hóa', label: 'Sinh hóa' },
  { value: 'Huyết học', label: 'Huyết học' },
  { value: 'Chẩn đoán hình ảnh', label: 'Chẩn đoán hình ảnh' },
];

const STATUS_OPTIONS: ComboboxOption<LabStatusFilter>[] = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'needs_action', label: 'Cần ký duyệt' },
  { value: 'critical_flag', label: 'Vượt ngưỡng' },
  { value: 'processing', label: 'Đang phân tích' },
  { value: 'approved', label: 'Đã ký duyệt' },
];

const LAB_TONES: Record<LabOrder['status'], { label: string; tone: StatusTone }> = {
  critical_flag: { label: 'Vượt ngưỡng', tone: 'critical' },
  pending_review: { label: 'Chờ bác sĩ duyệt', tone: 'warn' },
  processing: { label: 'Đang phân tích', tone: 'neutral' },
  approved: { label: 'Đã ký duyệt', tone: 'ok' },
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
      <span className="tabular-mono text-xs font-medium text-status-okInk px-2">Đã duyệt</span>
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
      Duyệt KQ
    </Button>
  );
};

export const LabResultsView: React.FC<LabResultsViewProps> = ({
  patients,
  readOnly,
  isOffline,
  searchInputRef,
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
    const panels: LabOrder['panel'][] = ['Miễn dịch', 'Sinh hóa', 'Huyết học', 'Chẩn đoán hình ảnh'];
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
    if (active.length === 0) return 'Chưa có mẫu xét nghiệm trong ca trực';
    const onTime = active.filter((p) => p.avgTat <= LAB_TAT_SLA_MINUTES).length;
    const slowest = active.reduce((best, cur) => (cur.avgTat > best.avgTat ? cur : best), active[0]);
    if (onTime === active.length) {
      return `Tất cả ${active.length} nhóm đạt chuẩn trả mẫu ≤ ${LAB_TAT_SLA_MINUTES} phút`;
    }
    return `${onTime}/${active.length} nhóm đạt mốc ${LAB_TAT_SLA_MINUTES}p — ${slowest.name} chậm TB ${slowest.avgTat}p`;
  }, [panelStats]);

  const criticalLabs = useMemo(
    () => allLabs.filter((x) => x.lab.status === 'critical_flag'),
    [allLabs]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-8">
        <div className="rounded-[10px] border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
            <div className="flex flex-1 min-w-0 flex-wrap sm:flex-nowrap items-center gap-2">
              <Input
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã XN, xét nghiệm..."
                aria-label="Tìm kết quả xét nghiệm"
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
              <Combobox
                value={statusFilter}
                options={STATUS_OPTIONS}
                onChange={setStatusFilter}
                ariaLabel="Lọc theo trạng thái duyệt"
                className="w-full sm:w-[162px] shrink-0"
              />
              <Combobox
                value={panel}
                options={PANEL_OPTIONS}
                onChange={setPanel}
                ariaLabel="Lọc theo nhóm xét nghiệm"
                menuAlign="right"
                className="w-full sm:w-[180px] shrink-0"
              />
            </div>
            <span className="tabular-mono text-xs text-ink-muted shrink-0">
              {filteredLabs.length} mẫu
            </span>
          </div>

          {filteredLabs.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink-primary">
                Không có mẫu xét nghiệm phù hợp bộ lọc hiện tại.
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
                Đặt lại bộ lọc
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredLabs.map(({ lab, patient }) => {
                const toneMeta = LAB_TONES[lab.status];
                const isAbnormal =
                  lab.status === 'critical_flag' || lab.status === 'pending_review';
                return (
                  <div
                    key={lab.id}
                    className="group px-4 py-3 transition-colors hover:bg-subtle/60"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CopyableValue
                            value={lab.id}
                            label={`Chép mã mẫu ${lab.id}`}
                            revealOnGroupHover
                            className="text-xs font-semibold text-clinical-ink"
                          />
                          <span className="text-xs text-ink-muted">·</span>
                          <span className="text-xs font-medium text-ink-secondary">
                            {lab.panel}
                          </span>
                          <span className="text-xs text-ink-muted">·</span>
                          <span className="tabular-mono text-xs text-ink-muted">
                            Chỉ định {lab.orderedAt} · TAT {lab.turnaroundMin}p
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-semibold leading-[1.4] text-ink-primary">
                          {lab.testName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <button
                            type="button"
                            onClick={() => onSelectPatient(patient)}
                            className="inline-flex min-h-[28px] items-center py-1 text-xs font-medium leading-[1.45] text-clinical-ink hover:underline text-left"
                          >
                            {patient.fullName} ({patient.room})
                          </button>
                          {isAbnormal && (
                            <span className="tabular-mono text-[11px] text-ink-muted">
                              Ngưỡng chuẩn: {lab.referenceRange}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="text-right tabular-mono">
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
                        <StatusBadge tone={toneMeta.tone} label={toneMeta.label} />
                        <LabRowApproveButton
                          lab={lab}
                          disabled={readOnly || isOffline}
                          onApprove={() => onApproveLab(patient.id, lab.id)}
                        />
                      </div>
                    </div>

                    <div className="mt-1">
                      <Collapsible
                        title="Ngưỡng tham chiếu & Kỹ thuật viên"
                        meta={lab.technician}
                        indent
                      >
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-secondary">
                          <span>
                            Ngưỡng tham chiếu:{' '}
                            <strong className="tabular-mono text-ink-primary">
                              {lab.referenceRange}
                            </strong>
                          </span>
                          <span>
                            Bác sĩ chỉ định:{' '}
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

      {/* Decision-First Right Rail: Critical Flags FIRST, then SLA Turnaround Story */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-[10px] border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
            <div className="inline-flex items-center gap-1.5">
              <AlertTriangle
                className="h-4 w-4 text-status-badDot shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h3 className="text-[13px] font-semibold text-ink-primary">
                Vượt ngưỡng cần ký duyệt
              </h3>
            </div>
            <span className="tabular-mono text-xs font-semibold text-status-badInk">
              {criticalLabs.length} mẫu
            </span>
          </div>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line space-y-1.5">
            {criticalLabs.length === 0 ? (
              <p className="text-xs leading-[1.5] text-ink-muted py-1">
                Tất cả mẫu vượt ngưỡng đã được bác sĩ trực ký xác nhận.
              </p>
            ) : (
              criticalLabs.map(({ lab, patient }) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onSelectPatient(patient)}
                  className="block w-full rounded-[6px] px-2.5 py-2 text-left transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
                >
                  <div className="text-xs font-semibold leading-[1.4] text-status-badInk">
                    {lab.testName}: <span className="tabular-mono">{lab.resultValue}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] leading-[1.4] text-ink-secondary truncate">
                    {patient.fullName} · {patient.room}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[10px] border border-line bg-surface p-4">
          <div className="flex items-start gap-2 pb-2.5 border-b border-line">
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
                Thời gian trả mẫu TB · Mốc chuẩn {LAB_TAT_SLA_MINUTES} phút
              </p>
            </div>
          </div>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line space-y-3">
            {panelStats.map((st) => {
              const barPct = Math.min(100, Math.round((st.avgTat / 30) * 100));
              const slaPct = Math.round((LAB_TAT_SLA_MINUTES / 30) * 100);
              const overSla = st.avgTat > LAB_TAT_SLA_MINUTES;
              return (
                <div key={st.name} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-ink-primary">{st.name}</span>
                    <span
                      className={`tabular-mono font-semibold ${
                        st.total === 0
                          ? 'text-ink-muted'
                          : overSla
                            ? 'text-status-warnInk'
                            : 'text-clinical-ink'
                      }`}
                    >
                      {st.total === 0 ? '—' : `${st.avgTat} phút`}
                    </span>
                  </div>
                  <div className="mt-1 relative h-1.5 w-full rounded-full bg-band">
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
                  <div className="mt-0.5 tabular-mono text-[11px] text-ink-muted">
                    {st.total} mẫu · Chờ duyệt: {st.pending}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
