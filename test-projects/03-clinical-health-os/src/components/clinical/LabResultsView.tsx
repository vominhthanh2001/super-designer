import React, { useMemo, useState } from 'react';
import { FileCheck2, FlaskConical, Lock, Search } from 'lucide-react';
import { LabOrder, PatientRecord } from '../../types/clinical';
import { Button, useActionMorph } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { CopyableValue } from '../ui/CopyableValue';
import { Input } from '../ui/Input';
import { RevealItem, RevealRegion } from '../ui/RevealRegion';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';

interface LabResultsViewProps {
  patients: PatientRecord[];
  readOnly: boolean;
  isOffline: boolean;
  onApproveLab: (patientId: string, labId: string) => boolean;
  onSelectPatient: (patient: PatientRecord) => void;
}

type PanelFilter = 'all' | LabOrder['panel'];

const PANEL_OPTIONS: ComboboxOption<PanelFilter>[] = [
  { value: 'all', label: 'Tất cả nhóm XN' },
  { value: 'Miễn dịch', label: 'Miễn dịch' },
  { value: 'Sinh hóa', label: 'Sinh hóa' },
  { value: 'Huyết học', label: 'Huyết học' },
  { value: 'Chẩn đoán hình ảnh', label: 'Chẩn đoán hình ảnh' },
];

const LAB_TONES: Record<LabOrder['status'], { label: string; tone: StatusTone }> = {
  critical_flag: { label: 'Cảnh báo ngưỡng', tone: 'critical' },
  pending_review: { label: 'Chờ bác sĩ duyệt', tone: 'warn' },
  processing: { label: 'Đang phân tích', tone: 'neutral' },
  approved: { label: 'Đã ký duyệt', tone: 'ok' },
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
  onApproveLab,
  onSelectPatient,
}) => {
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState<PanelFilter>('all');

  const allLabs = useMemo(() => {
    const list: { lab: LabOrder; patient: PatientRecord }[] = [];
    patients.forEach((p) => {
      p.labOrders.forEach((lab) => list.push({ lab, patient: p }));
    });
    return list;
  }, [patients]);

  const filteredLabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLabs.filter(({ lab }) => {
      if (panel !== 'all' && lab.panel !== panel) return false;
      if (!q) return true;
      return (
        lab.id.toLowerCase().includes(q) ||
        lab.testName.toLowerCase().includes(q) ||
        lab.patientName.toLowerCase().includes(q)
      );
    });
  }, [allLabs, panel, search]);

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

  const criticalLabs = useMemo(
    () => allLabs.filter((x) => x.lab.status === 'critical_flag'),
    [allLabs]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <RevealRegion direction="from-left" className="lg:col-span-8">
        <div className="rounded-[10px] border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <div className="flex flex-1 min-w-[220px] flex-wrap items-center gap-2">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã mẫu XN, tên xét nghiệm, bệnh nhân..."
                aria-label="Tìm kết quả xét nghiệm"
                wrapperClassName="w-full sm:w-[270px]"
                leadingIcon={<Search className="h-4 w-4" strokeWidth={1.5} />}
              />
              <Combobox
                value={panel}
                options={PANEL_OPTIONS}
                onChange={setPanel}
                ariaLabel="Lọc theo nhóm xét nghiệm"
                className="w-full sm:w-[190px]"
              />
            </div>
            <span className="tabular-mono text-xs text-ink-muted">
              {filteredLabs.length} mẫu xét nghiệm
            </span>
          </div>

          {filteredLabs.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink-primary">
                Không có mẫu xét nghiệm phù hợp bộ lọc.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setSearch('');
                  setPanel('all');
                }}
              >
                Đặt lại bộ lọc
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filteredLabs.map(({ lab, patient }, idx) => {
                const toneMeta = LAB_TONES[lab.status];
                return (
                  <RevealItem key={lab.id} index={idx} direction="from-bottom">
                    <div className="px-4 py-3 transition-colors hover:bg-subtle/60">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <CopyableValue
                              value={lab.id}
                              label={`Chép mã mẫu ${lab.id}`}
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
                          <button
                            type="button"
                            onClick={() => onSelectPatient(patient)}
                            className="mt-0.5 text-xs font-medium text-clinical-ink hover:underline text-left"
                          >
                            {patient.fullName} ({patient.room})
                          </button>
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

                      <div className="mt-1.5">
                        <Collapsible
                          title="Khoảng tham chiếu & Kỹ thuật viên"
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
                  </RevealItem>
                );
              })}
            </div>
          )}
        </div>
      </RevealRegion>

      <RevealRegion direction="from-right" className="lg:col-span-4 space-y-4">
        <div className="rounded-[10px] border border-line bg-surface p-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-line">
            <FlaskConical className="h-4 w-4 text-clinical" strokeWidth={1.5} aria-hidden="true" />
            <h3 className="text-[13px] font-semibold text-ink-primary">
              Hiệu suất trả mẫu theo nhóm
            </h3>
          </div>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line divide-y divide-line">
            {panelStats.map((st) => (
              <div
                key={st.name}
                className="flex items-center justify-between gap-2 py-2 first:pt-1 last:pb-0 text-xs"
              >
                <div>
                  <div className="font-medium text-ink-primary">{st.name}</div>
                  <div className="tabular-mono text-[11px] text-ink-muted">
                    {st.total} mẫu · Chờ duyệt: {st.pending}
                  </div>
                </div>
                <span className="tabular-mono font-semibold text-clinical-ink">
                  TB {st.avgTat} phút
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[10px] border border-line bg-surface p-4">
          <h3 className="text-[13px] font-semibold text-ink-primary pb-2 border-b border-line">
            Giá trị vượt ngưỡng cần ký duyệt ({criticalLabs.length})
          </h3>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line space-y-2">
            {criticalLabs.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Tất cả mẫu bất thường đã được bác sĩ trực xác nhận.
              </p>
            ) : (
              criticalLabs.map(({ lab, patient }) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onSelectPatient(patient)}
                  className="block w-full rounded-[6px] px-2.5 py-2 text-left transition-colors hover:bg-subtle"
                >
                  <div className="text-xs font-semibold text-status-badInk">
                    {lab.testName}: <span className="tabular-mono">{lab.resultValue}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink-secondary truncate">
                    {patient.fullName} · {patient.room}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </RevealRegion>
    </div>
  );
};
