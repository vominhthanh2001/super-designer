import React, { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { CLINIC_ROOMS } from '../../data/patients';
import { PatientRecord } from '../../types/clinical';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { RevealItem, RevealRegion } from '../ui/RevealRegion';
import { StatusBadge, StatusTone } from '../ui/StatusBadge';
import { FlowCanvasChart } from './FlowCanvasChart';

interface ClinicScheduleViewProps {
  patients: PatientRecord[];
  onSelectPatient: (patient: PatientRecord) => void;
}

const ROOM_STATUS_TONE: Record<'active' | 'busy' | 'ready', { label: string; tone: StatusTone }> = {
  busy: { label: 'Quá tải nhẹ', tone: 'warn' },
  active: { label: 'Đang khám', tone: 'ok' },
  ready: { label: 'Sẵn sàng', tone: 'neutral' },
};

const START_HOUR = 7.5;
const END_HOUR = 12.0;
const SPAN_HOURS = END_HOUR - START_HOUR;
const HOUR_MARKS = [7.5, 8.5, 9.5, 10.5, 11.5];

function formatHour(h: number): string {
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export const ClinicScheduleView: React.FC<ClinicScheduleViewProps> = ({
  patients,
  onSelectPatient,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<string>('all');

  const roomOptions = useMemo<ComboboxOption<string>[]>(() => {
    return [
      { value: 'all', label: 'Tất cả phòng khám' },
      ...CLINIC_ROOMS.map((r) => ({
        value: r.roomCode,
        label: `${r.roomCode} · ${r.specialty}`,
      })),
    ];
  }, []);

  const visibleRooms = useMemo(
    () =>
      selectedRoom === 'all'
        ? CLINIC_ROOMS
        : CLINIC_ROOMS.filter((r) => r.roomCode === selectedRoom),
    [selectedRoom]
  );

  const patientById = useMemo(() => {
    const map = new Map<string, PatientRecord>();
    patients.forEach((p) => map.set(p.id, p));
    return map;
  }, [patients]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <RevealRegion direction="from-left" className="lg:col-span-8">
        <div className="rounded-[10px] border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-clinical" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-ink-primary">
                Biểu đồ phân bổ phòng khám (07:30–12:00)
              </h2>
            </div>
            <Combobox
              value={selectedRoom}
              options={roomOptions}
              onChange={setSelectedRoom}
              ariaLabel="Lọc theo phòng khám"
              menuAlign="right"
              className="w-full sm:w-[210px]"
            />
          </div>

          <div className="divide-y divide-line">
            {visibleRooms.map((room, idx) => {
              const roomTone = ROOM_STATUS_TONE[room.status];
              return (
                <RevealItem key={room.id} index={idx} direction="from-bottom">
                  <div className="px-4 py-3.5">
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
                            {room.bookedCount}/{room.capacity} lượt
                          </span>
                        </div>
                      </div>
                      <StatusBadge tone={roomTone.tone} label={roomTone.label} />
                    </div>

                    {/* Timeline track 07:30 -> 12:00 */}
                    <div className="relative rounded-[6px] border border-line bg-canvas px-2 pt-2 pb-6 overflow-x-auto">
                      <div className="relative min-w-[460px] h-10">
                        {HOUR_MARKS.map((mark) => {
                          const leftPct = ((mark - START_HOUR) / SPAN_HOURS) * 100;
                          return (
                            <div
                              key={mark}
                              style={{ left: `${leftPct}%` }}
                              className="pointer-events-none absolute top-0 bottom-[-20px] border-l border-line"
                            >
                              <span className="absolute bottom-0 left-1 tabular-mono text-[10px] text-ink-muted">
                                {formatHour(mark)}
                              </span>
                            </div>
                          );
                        })}

                        {room.blocks.map((block) => {
                          const leftPct = Math.max(
                            0,
                            ((block.startHour - START_HOUR) / SPAN_HOURS) * 100
                          );
                          const widthPct = Math.max(
                            11,
                            ((block.endHour - block.startHour) / SPAN_HOURS) * 100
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
                              className={`absolute top-1 h-8 rounded-[5px] border px-2 text-left text-xs font-medium leading-[1.35] truncate transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 ${blockStyle}`}
                              title={`${block.patientName} (${formatHour(block.startHour)}–${formatHour(block.endHour)})`}
                            >
                              {block.patientName}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </RevealItem>
              );
            })}
          </div>
        </div>
      </RevealRegion>

      <RevealRegion direction="from-right" className="lg:col-span-4 space-y-4">
        <FlowCanvasChart patients={patients} title="Dự báo tải ca sáng theo khung giờ" />

        <div className="rounded-[10px] border border-line bg-surface p-4">
          <h3 className="text-[13px] font-semibold text-ink-primary pb-2 border-b border-line">
            Trực chuyên khoa — Cơ sở Quận 3
          </h3>
          <div className="mt-2.5 ml-1 pl-3 border-l border-line divide-y divide-line">
            {CLINIC_ROOMS.map((room) => (
              <div
                key={room.id}
                className="flex items-center justify-between gap-2 py-2 first:pt-1 last:pb-0 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-ink-primary truncate">{room.doctor}</div>
                  <div className="text-ink-muted truncate">{room.specialty}</div>
                </div>
                <span className="tabular-mono text-clinical-ink font-medium shrink-0">
                  {room.roomCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      </RevealRegion>
    </div>
  );
};
