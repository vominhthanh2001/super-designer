import React from 'react';
import {
  BellRing,
  CheckCircle2,
  FileCheck2,
  Lock,
  Save,
  Send,
} from 'lucide-react';
import { LabOrder, PatientRecord, UserRole } from '../../types/clinical';
import { Button, useActionMorph } from '../ui/Button';
import { Collapsible } from '../ui/Collapsible';
import { CopyableValue } from '../ui/CopyableValue';
import { OverlaySurface, useRetainedValue } from '../ui/OverlaySurface';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';
import { STATUS_META } from '../ui/DataTable';

interface PatientInspectorDrawerProps {
  patient: PatientRecord | null;
  onClose: () => void;
  role: UserRole;
  isOffline: boolean;
  draftNotes: Record<string, string>;
  onDraftNoteChange: (patientId: string, note: string) => void;
  onSaveNote: (patientId: string, note: string) => boolean;
  onCallIntoRoom: (patientId: string) => boolean;
  onApproveLab: (patientId: string, labId: string) => boolean;
  onDischargeOrTransfer: (patient: PatientRecord) => void;
}

const LAB_STATUS_TONE: Record<LabOrder['status'], { label: string; tone: StatusTone }> = {
  critical_flag: { label: 'Bất thường', tone: 'critical' },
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
      <span className="tabular-mono text-[11px] font-medium text-status-okInk">
        Đã ký duyệt
      </span>
    );
  }
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={disabled || lab.status === 'processing'}
      actionState={morph.state}
      onClick={() => morph.trigger(onApprove, 320)}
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
  onCallIntoRoom,
  onApproveLab,
  onDischargeOrTransfer,
}) => {
  const displayPatient = useRetainedValue(patient);
  const callMorph = useActionMorph();
  const saveMorph = useActionMorph();
  const readOnly = role === 'receptionist';

  if (!displayPatient) return null;

  const statusMeta = STATUS_META[displayPatient.status];
  const currentNote = draftNotes[displayPatient.id] ?? displayPatient.triageNote;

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
            onClick={() => callMorph.trigger(() => onCallIntoRoom(displayPatient.id), 320)}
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
                saveMorph.trigger(() => onSaveNote(displayPatient.id, currentNote), 320)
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
      <div className="space-y-5">
        {readOnly && (
          <div
            role="note"
            className="flex items-start gap-2 rounded-[8px] border border-status-warnBorder bg-status-warnBg px-3 py-2.5 text-xs leading-[1.5] text-status-warnInk"
          >
            <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              Vai trò <strong>Lễ tân — Chỉ xem</strong> không thể ký duyệt xét nghiệm hoặc thay đổi
              trạng thái phân luồng.
            </span>
          </div>
        )}

        {/* Vitals Telemetry Grid */}
        <section aria-label="Chỉ số sinh hiệu">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted mb-2">
            Sinh hiệu đo lúc {displayPatient.arrivalTime}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line rounded-[8px] border border-line bg-canvas">
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-ink-muted">SpO2</div>
              <div
                className={`mt-0.5 tabular-mono text-base font-semibold ${
                  displayPatient.vitals.spo2 < 95 ? 'text-status-badInk' : 'text-ink-primary'
                }`}
              >
                {displayPatient.vitals.spo2}%
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-ink-muted">Huyết áp</div>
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
              <div className="text-[11px] text-ink-muted">Nhịp tim</div>
              <div className="mt-0.5 tabular-mono text-base font-semibold text-ink-primary">
                {displayPatient.vitals.heartRate} <span className="text-xs font-normal">l/p</span>
              </div>
            </div>
            <div className="px-3 py-2.5">
              <div className="text-[11px] text-ink-muted">Thân nhiệt</div>
              <div className="mt-0.5 tabular-mono text-base font-semibold text-ink-primary">
                {displayPatient.vitals.tempC.toFixed(1)}°C
              </div>
            </div>
          </div>
        </section>

        {/* Left-indented Clinical Assessment Sub-group */}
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
                Ghi chú điều phối (tự lưu nháp cục bộ)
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

        {/* Lab Orders Sub-group */}
        <section aria-label="Chỉ định xét nghiệm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Chỉ định cận lâm sàng ({displayPatient.labOrders.length})
            </h3>
          </div>
          <div className="ml-1 pl-3 border-l border-line space-y-2.5">
            {displayPatient.labOrders.length === 0 ? (
              <p className="text-xs text-ink-muted py-1">Chưa có chỉ định xét nghiệm mới.</p>
            ) : (
              displayPatient.labOrders.map((lab) => {
                const labTone = LAB_STATUS_TONE[lab.status];
                return (
                  <div
                    key={lab.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink-primary">
                          {lab.testName}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="tabular-mono font-medium text-ink-secondary">
                          {lab.id}
                        </span>
                        <span>·</span>
                        <span className="tabular-mono font-semibold text-ink-primary">
                          {lab.resultValue} {lab.unit}
                        </span>
                        <span className="tabular-mono text-[11px]">
                          (Tham chiếu: {lab.referenceRange})
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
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

        {/* Collapsible Medical History & Allergies */}
        <div className="border-t border-line pt-2 space-y-1">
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

          <Collapsible title="Thông tin hành chính & Quỹ BHYT" meta={displayPatient.bloodType} indent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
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
      </div>
    </OverlaySurface>
  );
};
