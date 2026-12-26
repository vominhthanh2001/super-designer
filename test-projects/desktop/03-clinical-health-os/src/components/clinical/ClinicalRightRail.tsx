import React from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { ClinicRoomSlot, ClinicShift, PatientRecord } from '../../types/clinical';
import { Collapsible } from '../ui/Collapsible';
import { FlowCanvasChart } from './FlowCanvasChart';

interface ClinicalRightRailProps {
  patients: PatientRecord[];
  rooms: ClinicRoomSlot[];
  shift: ClinicShift;
  selectedHour: number | null;
  onSelectHour: (hour: number | null) => void;
  onSelectPatient: (patient: PatientRecord) => void;
}

export const ClinicalRightRail: React.FC<ClinicalRightRailProps> = ({
  patients,
  rooms,
  shift,
  selectedHour,
  onSelectHour,
  onSelectPatient,
}) => {
  const priorityQueue = patients.filter(
    (p) => p.status === 'critical' || p.labOrders.some((l) => l.status === 'critical_flag')
  );

  return (
    <aside className="space-y-4" aria-label="Clinical triage priority rail">
      {/* Decision-First Priority Triage Queue */}
      <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
          <div className="inline-flex items-center gap-1.5">
            <AlertTriangle
              className="h-4 w-4 text-status-badDot shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h3 className="text-[13px] font-semibold leading-[1.4] text-ink-primary">
              Immediate Attention
            </h3>
          </div>
          <span className="tabular-mono text-xs font-semibold text-status-badInk">
            {priorityQueue.length} {priorityQueue.length === 1 ? 'case' : 'cases'}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {priorityQueue.length === 0 ? (
            <p className="text-xs leading-[1.5] text-ink-muted py-1">
              No critical vitals or flagged lab results for this shift.
            </p>
          ) : (
            priorityQueue.map((item) => {
              const flaggedLab = item.labOrders.find((l) => l.status === 'critical_flag');
              const hasCriticalVitals = item.vitals.spo2 < 95 || item.vitals.bpSystolic >= 150;
              const secondaryLine = hasCriticalVitals
                ? `SpO2 ${item.vitals.spo2}% · BP ${item.vitals.bpSystolic}/${item.vitals.bpDiastolic}`
                : flaggedLab
                  ? `${flaggedLab.shortTestName ?? flaggedLab.testName} ${flaggedLab.resultValue} ${flaggedLab.unit}${
                      item.vitals.tempC >= 38.0 ? ` · Temp ${item.vitals.tempC.toFixed(1)}°C` : ''
                    }`
                  : `Temp ${item.vitals.tempC.toFixed(1)}°C · HR ${item.vitals.heartRate} bpm`;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPatient(item)}
                  className="flex min-h-[58px] w-full items-center justify-between gap-2.5 rounded-[7px] border border-line bg-canvas/60 px-3 py-2.5 text-left transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[13px] leading-[1.35] text-ink-primary">
                      <span className="font-semibold">{item.fullName}</span>
                      <span className="mx-1.5 text-ink-muted">·</span>
                      <span className="tabular-mono text-xs font-medium text-ink-secondary">
                        {item.room}
                      </span>
                    </div>
                    <div className="tabular-mono text-xs font-medium leading-[1.4] text-status-badInk">
                      {secondaryLine}
                    </div>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-ink-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Story-First Hourly Flow & SLA Chart (Click bar to cross-filter queue) */}
      <FlowCanvasChart
        patients={patients}
        shift={shift}
        selectedHour={selectedHour}
        onSelectHour={onSelectHour}
        filterContextLabel="queue"
      />

      {/* Shift Room Load Collapsible */}
      <div className="rounded-[10px] border border-line-card bg-surface shadow-card px-4 py-2">
        <Collapsible
          title="Active Exam Room Load"
          meta={`${rooms.length} rooms`}
          defaultOpen
          indent
        >
          <div className="divide-y divide-line">
            {rooms.slice(0, 4).map((room) => {
              const fillPct = Math.round((room.bookedCount / room.capacity) * 100);
              const isHigh = fillPct >= 85;
              return (
                <div key={room.id} className="py-2 first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink-primary">
                      <span className="tabular-mono text-clinical-ink mr-1.5">
                        {room.roomCode}
                      </span>
                      {room.specialty}
                    </span>
                    <span
                      className={`tabular-mono shrink-0 ${
                        isHigh ? 'text-status-warnInk font-semibold' : 'text-ink-secondary'
                      }`}
                    >
                      {room.bookedCount}/{room.capacity}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-band">
                    <div
                      className={`h-full rounded-full ${isHigh ? 'bg-status-warnDot' : 'bg-clinical'}`}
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
