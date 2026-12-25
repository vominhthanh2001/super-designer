import React, { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { SHIFT_CONFIG } from '../../data/patients';
import { ClinicRoomSlot, ClinicShift, PatientRecord } from '../../types/clinical';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';
import { FlowCanvasChart } from './FlowCanvasChart';

interface ClinicScheduleViewProps {
  patients: PatientRecord[];
  rooms: ClinicRoomSlot[];
  shift: ClinicShift;
  onSelectPatient: (patient: PatientRecord) => void;
}

const ROOM_STATUS_TONE: Record<'active' | 'busy' | 'ready', { label: string; tone: StatusTone }> = {
  busy: { label: 'Near Capacity', tone: 'warn' },
  active: { label: 'In Session', tone: 'ok' },
  ready: { label: 'Available', tone: 'neutral' },
};

function formatHour(h: number): string {
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export const ClinicScheduleView: React.FC<ClinicScheduleViewProps> = ({
  patients,
  rooms,
  shift,
  onSelectPatient,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const shiftCfg = SHIFT_CONFIG[shift];
  const spanHours = shiftCfg.endHour - shiftCfg.startHour;
  const nowPct = Math.min(
    98,
    Math.max(2, ((shiftCfg.nowHour - shiftCfg.startHour) / spanHours) * 100)
  );

  const roomOptions = useMemo<ComboboxOption<string>[]>(() => {
    return [
      { value: 'all', label: 'All Exam Rooms' },
      ...rooms.map((r) => ({
        value: r.roomCode,
        label: `${r.roomCode} · ${r.specialty}`,
      })),
    ];
  }, [rooms]);

  const visibleRooms = useMemo(
    () =>
      selectedRoom === 'all' ? rooms : rooms.filter((r) => r.roomCode === selectedRoom),
    [rooms, selectedRoom]
  );

  const patientById = useMemo(() => {
    const map = new Map<string, PatientRecord>();
    patients.forEach((p) => map.set(p.id, p));
    return map;
  }, [patients]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-8">
        <div className="rounded-[10px] border border-line-card bg-surface shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="flex items-center gap-2">
                <CalendarClock
                  className="h-4 w-4 text-clinical shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-ink-primary">
                  Exam Room Allocation ({shiftCfg.rangeLabel})
                </h2>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-[2px] border border-status-badBorder bg-status-badBg"
                    aria-hidden="true"
                  />
                  Priority
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-[2px] border border-status-warnBorder bg-status-warnBg"
                    aria-hidden="true"
                  />
                  Lab Review
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-[2px] border border-clinical-border bg-clinical-soft"
                    aria-hidden="true"
                  />
                  Scheduled
                </span>
              </div>
            </div>

            <Combobox
              value={selectedRoom}
              options={roomOptions}
              onChange={setSelectedRoom}
              ariaLabel="Filter by exam room"
              menuAlign="right"
              className="w-full sm:w-[206px]"
            />
          </div>

          <div className="divide-y divide-line">
            {visibleRooms.map((room) => {
              const roomTone = ROOM_STATUS_TONE[room.status];
              return (
                <div key={room.id} className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="tabular-mono text-xs font-semibold text-clinical-ink">
                          {room.roomCode}
                        </span>
                        <span className="text-sm font-semibold text-ink-primary">
                          {room.roomName}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-ink-muted">
                        {room.doctor} ·{' '}
                        <span className="tabular-mono">
                          {room.bookedCount}/{room.capacity} visits
                        </span>
                      </div>
                    </div>
                    <StatusBadge tone={roomTone.tone} label={roomTone.label} />
                  </div>

                  {/* Timeline track */}
                  <div className="relative rounded-[6px] border border-line bg-canvas px-2 pt-6 pb-7 overflow-x-auto">
                    <div className="relative min-w-[460px] h-12 sm:h-10">
                      {shiftCfg.hourMarks.map((mark) => {
                        const leftPct = ((mark - shiftCfg.startHour) / spanHours) * 100;
                        return (
                          <div
                            key={mark}
                            style={{ left: `${leftPct}%` }}
                            className="pointer-events-none absolute -top-2 bottom-[-22px] border-l border-line"
                          >
                            <span className="absolute bottom-0 left-1 tabular-mono text-[11px] leading-[1.3] text-ink-muted">
                              {formatHour(mark)}
                            </span>
                          </div>
                        );
                      })}

                      {/* Current shift time indicator (label cleanly above blocks, line behind) */}
                      <div
                        style={{ left: `${nowPct}%` }}
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-5 bottom-[-20px] z-0 border-l border-dashed border-clinical"
                      >
                        <span className="absolute top-0 left-1 rounded-[3px] bg-clinical-soft px-1 tabular-mono text-[10px] font-semibold leading-[1.35] text-clinical-ink">
                          {shiftCfg.nowLabel}
                        </span>
                      </div>

                      {room.blocks.map((block) => {
                        const leftPct = Math.max(
                          0,
                          ((block.startHour - shiftCfg.startHour) / spanHours) * 100
                        );
                        const widthPct = Math.max(
                          14,
                          ((block.endHour - block.startHour) / spanHours) * 100
                        );
                        const targetPatient = patientById.get(block.patientId);
                        const blockStyle =
                          block.type === 'priority'
                            ? 'border-status-badBorder bg-status-badBg text-status-badInk'
                            : block.type === 'lab_review'
                              ? 'border-status-warnBorder bg-status-warnBg text-status-warnInk'
                              : 'border-clinical-border bg-clinical-soft text-clinical-ink';

                        return (
                          <button
                            key={`${room.id}-${block.patientId}`}
                            type="button"
                            onClick={() => targetPatient && onSelectPatient(targetPatient)}
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            className={`absolute top-1 z-10 inline-flex h-11 sm:h-8 items-center rounded-[5px] border px-2 py-1 text-left text-xs font-medium leading-[1.4] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 ${blockStyle}`}
                            title={`${block.patientName} (${formatHour(block.startHour)}–${formatHour(block.endHour)})`}
                          >
                            <span className="truncate">{block.patientName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <FlowCanvasChart patients={patients} shift={shift} />

        <div className="rounded-[10px] border border-line-card bg-surface shadow-card p-4">
          <h3 className="text-[13px] font-semibold text-ink-primary pb-2 border-b border-line">
            On-Duty Physicians — {shiftCfg.shortLabel}
          </h3>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line divide-y divide-line">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="flex items-center justify-between gap-2 py-2 first:pt-1 last:pb-0 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-ink-primary">{room.doctor}</div>
                  <div className="text-ink-muted">{room.specialty}</div>
                </div>
                <span className="tabular-mono text-clinical-ink font-medium shrink-0">
                  {room.roomCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
