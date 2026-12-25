import React from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { CLINIC_ROOMS } from '../../data/patients';
import { PatientRecord } from '../../types/clinical';
import { Collapsible } from '../ui/Collapsible';
import { FlowCanvasChart } from './FlowCanvasChart';

interface ClinicalRightRailProps {
  patients: PatientRecord[];
  onSelectPatient: (patient: PatientRecord) => void;
}

export const ClinicalRightRail: React.FC<ClinicalRightRailProps> = ({
  patients,
  onSelectPatient,
}) => {
  const priorityQueue = patients.filter(
    (p) => p.status === 'critical' || p.labOrders.some((l) => l.status === 'critical_flag')
  );

  return (
    <aside className="space-y-4" aria-label="Bảng điều phối phụ trợ">
      <FlowCanvasChart patients={patients} />

      <div className="rounded-[10px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
          <div className="inline-flex items-center gap-1.5">
            <AlertTriangle
              className="h-4 w-4 text-status-badDot shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">
              Ưu tiên phân luồng
            </h3>
          </div>
          <span className="tabular-mono text-xs font-semibold text-status-badInk">
            {priorityQueue.length} ca
          </span>
        </div>

        <div className="mt-2.5 ml-1 pl-3 border-l border-line space-y-2">
          {priorityQueue.length === 0 ? (
            <p className="text-xs leading-[1.5] text-ink-muted py-1">
              Không có ca cảnh báo sinh hiệu trong bộ lọc hiện tại.
            </p>
          ) : (
            priorityQueue.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPatient(item)}
                className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-[1.4] text-ink-primary truncate">
                    {item.fullName}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] tabular-mono text-ink-muted">
                    <span>{item.room}</span>
                    <span>·</span>
                    <span className="text-status-badInk font-medium">
                      SpO2 {item.vitals.spo2}% · HA {item.vitals.bpSystolic}/{item.vitals.bpDiastolic}
                    </span>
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

      <div className="rounded-[10px] border border-line bg-surface px-4 py-2">
        <Collapsible
          title="Tình trạng phòng khám đang mở"
          meta={`${CLINIC_ROOMS.length} phòng`}
          defaultOpen
          indent
        >
          <div className="divide-y divide-line">
            {CLINIC_ROOMS.slice(0, 4).map((room) => {
              const fillPct = Math.round((room.bookedCount / room.capacity) * 100);
              return (
                <div key={room.id} className="py-2 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink-primary truncate">
                      <span className="tabular-mono text-clinical-ink mr-1.5">
                        {room.roomCode}
                      </span>
                      {room.specialty}
                    </span>
                    <span className="tabular-mono text-ink-secondary shrink-0">
                      {room.bookedCount}/{room.capacity}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-band">
                    <div
                      className="h-full rounded-full bg-clinical"
                      style={{ width: `${Math.min(100, fillPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Collapsible>
      </div>
    </aside>
  );
};
