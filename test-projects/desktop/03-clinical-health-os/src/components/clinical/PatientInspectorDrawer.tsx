import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  FileCheck2,
  Lock,
  Save,
  Send,
} from 'lucide-react';
import { assessVitals } from '../../data/patients';
import { LabOrder, PatientRecord, UserRole, VitalSigns } from '../../types/clinical';
import { Button, useActionMorph } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';
import { CopyableValue } from '../ui/CopyableValue';
import { Input } from '../ui/Input';
import { OverlaySurface, useRetainedValue } from '../ui/OverlaySurface';
import { SegmentedTabs, TabOption } from '../ui/SegmentedTabs';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';
import { STATUS_META } from '../ui/DataTable';

type DrawerTab = 'vitals' | 'labs' | 'history';

interface PatientInspectorDrawerProps {
  patient: PatientRecord | null;
  onClose: () => void;
  role: UserRole;
  isOffline: boolean;
  draftNotes: Record<string, string>;
  onDraftNoteChange: (patientId: string, note: string) => void;
  onSaveNote: (patientId: string, note: string) => boolean;
  onUpdateVitals: (patientId: string, vitals: VitalSigns) => boolean;
  onCallIntoRoom: (patientId: string) => boolean;
  onApproveLab: (patientId: string, labId: string) => boolean;
  onDischargeOrTransfer: (patient: PatientRecord) => void;
}

const LAB_STATUS_TONE: Record<LabOrder['status'], { label: string; tone: StatusTone }> = {
  critical_flag: { label: 'Vượt ngưỡng', tone: 'critical' },
  pending_review: { label: 'Chờ duyệt', tone: 'warn' },
  processing: { label: 'Đang chạy', tone: 'neutral' },
  approved: { label: 'Đã duyệt', tone: 'ok' },
};

const LabApproveAction: React.FC<{
  lab: LabOrder;
  disabled: boolean;
  onApprove: () => boolean;
}> = ({ lab, disabled, onApprove }) => {
  const morph = useActionMorph();
  if (lab.status === 'approved') {
    return (
      <span className="tabular-mono text-[11px] font-medium text-status-okInk">Đã ký duyệt</span>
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

export const PatientInspectorDrawer: React.FC<PatientInspectorDrawerProps> = ({
  patient,
  onClose,
  role,
  isOffline,
  draftNotes,
  onDraftNoteChange,
  onSaveNote,
  onUpdateVitals,
  onCallIntoRoom,
  onApproveLab,
  onDischargeOrTransfer,
}) => {
  const displayPatient = useRetainedValue(patient);
  const [activeTab, setActiveTab] = useState<DrawerTab>('vitals');

  // Local vital update form state
  const [editSpo2, setEditSpo2] = useState('98');
  const [editSys, setEditSys] = useState('120');
  const [editDia, setEditDia] = useState('76');
  const [editHr, setEditHr] = useState('78');
  const [editTemp, setEditTemp] = useState('36.6');
  const [vitalErr, setVitalErr] = useState<string | null>(null);

  const callMorph = useActionMorph();
  const saveMorph = useActionMorph();
  const vitalMorph = useActionMorph();
  const readOnly = role === 'receptionist';

  useEffect(() => {
    if (!patient) return;
    setEditSpo2(String(patient.vitals.spo2));
    setEditSys(String(patient.vitals.bpSystolic));
    setEditDia(String(patient.vitals.bpDiastolic));
    setEditHr(String(patient.vitals.heartRate));
    setEditTemp(patient.vitals.tempC.toFixed(1));
    setVitalErr(null);
  }, [patient]);

  if (!displayPatient) return null;

  const statusMeta = STATUS_META[displayPatient.status];
  const currentNote = draftNotes[displayPatient.id] ?? displayPatient.triageNote;
  const assessment = assessVitals(displayPatient.vitals);

  const pendingLabs = displayPatient.labOrders.filter(
    (l) => l.status === 'pending_review' || l.status === 'critical_flag'
  ).length;

  const drawerTabs: TabOption<DrawerTab>[] = [
    { value: 'vitals', label: 'Sinh hiệu & Khám' },
    { value: 'labs', label: 'Xét nghiệm', count: pendingLabs || displayPatient.labOrders.length },
    { value: 'history', label: 'Tiền sử & BHYT' },
  ];

  const handleCommitVitals = (): boolean => {
    const spo2 = Number(editSpo2);
    const bpSystolic = Number(editSys);
    const bpDiastolic = Number(editDia);
    const heartRate = Number(editHr);
    const tempC = Number(editTemp);

    if (
      !Number.isFinite(spo2) ||
      spo2 < 70 ||
      spo2 > 100 ||
      !Number.isFinite(bpSystolic) ||
      !Number.isFinite(bpDiastolic) ||
      bpSystolic <= bpDiastolic ||
      !Number.isFinite(heartRate) ||
      heartRate < 35 ||
      heartRate > 220 ||
      !Number.isFinite(tempC) ||
      tempC < 34 ||
      tempC > 42
    ) {
      setVitalErr('Giá trị sinh hiệu ngoài ngưỡng hợp lệ hoặc HA tâm thu ≤ tâm trương.');
      return false;
    }

    setVitalErr(null);
    return onUpdateVitals(displayPatient.id, {
      spo2: Math.round(spo2),
      bpSystolic: Math.round(bpSystolic),
      bpDiastolic: Math.round(bpDiastolic),
      heartRate: Math.round(heartRate),
      tempC: Number(tempC.toFixed(1)),
    });
  };

  const assessmentStyle =
    assessment.severity === 'critical'
      ? 'border-status-badBorder bg-status-badBg text-status-badInk'
      : assessment.severity === 'warn'
        ? 'border-status-warnBorder bg-status-warnBg text-status-warnInk'
        : 'border-status-okBorder bg-status-okBg text-status-okInk';

  return (
    <OverlaySurface
      open={Boolean(patient)}
      onClose={onClose}
      placement="drawer-right"
      title={displayPatient.fullName}
      subtitle={
        <div className="flex flex-wrap items-center gap-2">
          <CopyableValue
            value={displayPatient.id}
            label={`Chép mã ${displayPatient.id}`}
            className="text-xs font-medium text-ink-secondary"
          />
          <span>·</span>
          <span>
            {displayPatient.age} tuổi · {displayPatient.gender} · {displayPatient.department}
          </span>
        </div>
      }
      headerActions={<StatusBadge tone={statusMeta.tone} label={statusMeta.label} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="secondary"
            disabled={readOnly}
            actionState={callMorph.state}
            onClick={() => callMorph.trigger(() => onCallIntoRoom(displayPatient.id), 300)}
            icon={
              readOnly ? (
                <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <BellRing className="h-4 w-4" strokeWidth={1.5} />
              )
            }
          >
            Gọi vào {displayPatient.room}
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              disabled={readOnly}
              actionState={saveMorph.state}
              onClick={() =>
                saveMorph.trigger(() => onSaveNote(displayPatient.id, currentNote), 300)
              }
              icon={
                readOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <Save className="h-4 w-4" strokeWidth={1.5} />
                )
              }
            >
              Lưu ghi chú
            </Button>
            <Button
              variant="primary"
              disabled={readOnly || isOffline}
              onClick={() => onDischargeOrTransfer(displayPatient)}
              icon={
                readOnly ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.5} />
                )
              }
            >
              Hoàn tất khám
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {readOnly && (
          <div
            role="note"
            className="flex items-start gap-2 rounded-[8px] border border-status-warnBorder bg-status-warnBg px-3 py-2.5 text-xs leading-[1.5] text-status-warnInk"
          >
            <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              Vai trò <strong>Lễ tân — Chỉ xem</strong> không thể ký duyệt xét nghiệm, cập nhật
              sinh hiệu hoặc thay đổi trạng thái phân luồng.
            </span>
          </div>
        )}

        <div className="overflow-x-auto no-scrollbar">
          <SegmentedTabs
            value={activeTab}
            options={drawerTabs}
            onChange={setActiveTab}
            ariaLabel="Chuyển mục hồ sơ bệnh nhân"
            className="w-max"
          />
        </div>

        {activeTab === 'vitals' && (
          <div className="space-y-5">
            {/* Verdict-First Clinical Vitals Summary */}
            <section aria-label="Đánh giá sinh hiệu">
              <div
                className={`mb-2.5 flex items-start gap-2 rounded-[8px] border px-3 py-2 text-xs font-medium leading-[1.45] ${assessmentStyle}`}
              >
                {assessment.severity === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{assessment.headline}</span>
              </div>

              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted mb-2">
                Sinh hiệu ghi nhận lúc {displayPatient.arrivalTime}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line rounded-[8px] border border-line bg-canvas">
                <div className="px-3 py-2.5">
                  <div className="text-[11px] text-ink-muted">SpO2 (≥ 95%)</div>
                  <div
                    className={`mt-0.5 tabular-mono text-base font-semibold ${
                      displayPatient.vitals.spo2 < 95 ? 'text-status-badInk' : 'text-ink-primary'
                    }`}
                  >
                    {displayPatient.vitals.spo2}%
                  </div>
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[11px] text-ink-muted">Huyết áp (&lt;140/90)</div>
                  <div
                    className={`mt-0.5 tabular-mono text-base font-semibold ${
                      displayPatient.vitals.bpSystolic >= 150
                        ? 'text-status-badInk'
                        : 'text-ink-primary'
                    }`}
                  >
                    {displayPatient.vitals.bpSystolic}/{displayPatient.vitals.bpDiastolic}
                  </div>
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[11px] text-ink-muted">Nhịp tim (60–100)</div>
                  <div
                    className={`mt-0.5 tabular-mono text-base font-semibold ${
                      displayPatient.vitals.heartRate > 105
                        ? 'text-status-warnInk'
                        : 'text-ink-primary'
                    }`}
                  >
                    {displayPatient.vitals.heartRate}{' '}
                    <span className="text-xs font-normal">l/p</span>
                  </div>
                </div>
                <div className="px-3 py-2.5">
                  <div className="text-[11px] text-ink-muted">Thân nhiệt</div>
                  <div
                    className={`mt-0.5 tabular-mono text-base font-semibold ${
                      displayPatient.vitals.tempC >= 38.0
                        ? 'text-status-warnInk'
                        : 'text-ink-primary'
                    }`}
                  >
                    {displayPatient.vitals.tempC.toFixed(1)}°C
                  </div>
                </div>
              </div>

              {!readOnly && (
                <div className="mt-2">
                  <Collapsible title="Cập nhật đo sinh hiệu mới" meta="Điều dưỡng / Bác sĩ" indent>
                    <div className="space-y-2.5">
                      {vitalErr && (
                        <p className="text-xs font-medium text-status-badInk">{vitalErr}</p>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        <div>
                          <label htmlFor="v-spo2" className="block text-[11px] text-ink-muted mb-1">
                            SpO2 (%)
                          </label>
                          <Input
                            id="v-spo2"
                            type="number"
                            value={editSpo2}
                            onChange={(e) => setEditSpo2(e.target.value)}
                          />
                        </div>
                        <div>
                          <label htmlFor="v-sys" className="block text-[11px] text-ink-muted mb-1">
                            HA thu
                          </label>
                          <Input
                            id="v-sys"
                            type="number"
                            value={editSys}
                            onChange={(e) => setEditSys(e.target.value)}
                          />
                        </div>
                        <div>
                          <label htmlFor="v-dia" className="block text-[11px] text-ink-muted mb-1">
                            HA trương
                          </label>
                          <Input
                            id="v-dia"
                            type="number"
                            value={editDia}
                            onChange={(e) => setEditDia(e.target.value)}
                          />
                        </div>
                        <div>
                          <label htmlFor="v-hr" className="block text-[11px] text-ink-muted mb-1">
                            Mạch
                          </label>
                          <Input
                            id="v-hr"
                            type="number"
                            value={editHr}
                            onChange={(e) => setEditHr(e.target.value)}
                          />
                        </div>
                        <div>
                          <label htmlFor="v-temp" className="block text-[11px] text-ink-muted mb-1">
                            Nhiệt °C
                          </label>
                          <Input
                            id="v-temp"
                            type="number"
                            step="0.1"
                            value={editTemp}
                            onChange={(e) => setEditTemp(e.target.value)}
                          />
                        </div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isOffline}
                        actionState={vitalMorph.state}
                        onClick={() => vitalMorph.trigger(handleCommitVitals, 280)}
                        icon={<Activity className="h-3.5 w-3.5" strokeWidth={1.5} />}
                      >
                        Lưu chỉ số mới
                      </Button>
                    </div>
                  </Collapsible>
                </div>
              )}
            </section>

            {/* Left-indented Clinical Assessment */}
            <section aria-label="Đánh giá lâm sàng">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted mb-2">
                Phân luồng &amp; Chẩn đoán sơ bộ
              </h3>
              <div className="ml-1 pl-3 border-l border-line space-y-2.5">
                <div>
                  <div className="text-xs text-ink-muted">Lý do đến khám</div>
                  <p className="text-sm font-medium leading-[1.5] text-ink-primary">
                    {displayPatient.chiefComplaint}
                  </p>
                </div>
                <div>
                  <div className="text-xs text-ink-muted">Đánh giá ban đầu</div>
                  <p className="text-sm leading-[1.5] text-ink-secondary">
                    {displayPatient.preliminaryDiagnosis}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="triage-note-field"
                    className="block text-xs text-ink-muted mb-1"
                  >
                    Ghi chú điều phối · lưu nháp cục bộ
                  </label>
                  <textarea
                    id="triage-note-field"
                    rows={3}
                    disabled={readOnly}
                    value={currentNote}
                    onChange={(e) => onDraftNoteChange(displayPatient.id, e.target.value)}
                    className="w-full rounded-[6px] border border-line bg-canvas p-2.5 text-base sm:text-sm leading-[1.5] text-ink-primary placeholder:text-ink-muted disabled:opacity-65 focus:border-clinical focus:outline-none focus:ring-2 focus:ring-clinical/20"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'labs' && (
          <section aria-label="Chỉ định xét nghiệm">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Chỉ định cận lâm sàng ({displayPatient.labOrders.length})
              </h3>
              {pendingLabs > 0 && (
                <span className="tabular-mono text-xs font-semibold text-status-warnInk">
                  {pendingLabs} mẫu chờ duyệt
                </span>
              )}
            </div>
            <div className="ml-1 pl-3 border-l border-line space-y-3">
              {displayPatient.labOrders.length === 0 ? (
                <p className="text-xs leading-[1.5] text-ink-muted py-2">
                  Chưa có chỉ định xét nghiệm cho hồ sơ này trong ca trực.
                </p>
              ) : (
                displayPatient.labOrders.map((lab) => {
                  const labTone = LAB_STATUS_TONE[lab.status];
                  return (
                    <div
                      key={lab.id}
                      className="flex flex-wrap items-start justify-between gap-2.5 border-b border-line pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold leading-[1.4] text-ink-primary">
                          {lab.testName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                          <span className="tabular-mono font-medium text-ink-secondary">
                            {lab.id}
                          </span>
                          <span>·</span>
                          <span
                            className={`tabular-mono font-semibold ${
                              lab.status === 'critical_flag'
                                ? 'text-status-badInk'
                                : 'text-ink-primary'
                            }`}
                          >
                            {lab.resultValue} {lab.unit}
                          </span>
                        </div>
                        <div className="mt-0.5 tabular-mono text-[11px] text-ink-muted">
                          Ngưỡng chuẩn: {lab.referenceRange} · {lab.technician}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge tone={labTone.tone} label={labTone.label} />
                        <LabApproveAction
                          lab={lab}
                          disabled={readOnly || isOffline}
                          onApprove={() => onApproveLab(displayPatient.id, lab.id)}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <Collapsible
              title="Tiền sử bệnh lý & Dị ứng"
              meta={`${displayPatient.history.length} lần khám`}
              defaultOpen
              indent
            >
              <div className="space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-ink-muted">Dị ứng ghi nhận:</span>
                  {displayPatient.allergies.length === 0 ? (
                    <span className="font-medium text-status-okInk inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Chưa ghi nhận dị ứng
                    </span>
                  ) : (
                    <span className="font-semibold text-status-badInk">
                      {displayPatient.allergies.join(', ')}
                    </span>
                  )}
                </div>

                {displayPatient.history.length === 0 ? (
                  <p className="text-ink-muted">Khám lần đầu tại Phòng khám An Tâm Q3.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {displayPatient.history.map((h, i) => (
                      <li key={`${h.date}-${i}`} className="leading-[1.5]">
                        <span className="tabular-mono font-medium text-ink-primary mr-2">
                          {h.date}
                        </span>
                        <span className="text-ink-muted mr-1.5">({h.facility})</span>
                        <span className="text-ink-secondary">{h.summary}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Collapsible>

            <Collapsible
              title="Thông tin hành chính & Quỹ BHYT"
              meta={displayPatient.bloodType}
              defaultOpen
              indent
            >
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                <div>
                  <dt className="text-ink-muted">Số thẻ BHYT</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    <CopyableValue value={displayPatient.bhytCode} label="Chép mã thẻ BHYT" />
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Số điện thoại</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    <CopyableValue value={displayPatient.phone} label="Chép số điện thoại" />
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Bác sĩ phụ trách</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">{displayPatient.doctor}</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Nhóm máu</dt>
                  <dd className="mt-0.5 tabular-mono font-medium text-ink-primary">
                    {displayPatient.bloodType}
                  </dd>
                </div>
              </dl>
            </Collapsible>
          </div>
        )}
      </div>
    </OverlaySurface>
  );
};
