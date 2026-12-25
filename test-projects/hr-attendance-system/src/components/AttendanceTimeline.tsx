import React from 'react';
import { timeToMinutes } from '../data/fixtures';
import type { Employee } from '../types';

const DAY_START = 6 * 60; // 06:00
const DAY_END = 22 * 60;  // 22:00
const SPAN = DAY_END - DAY_START; // 960 mins
const DEFAULT_NOW_MIN = 18 * 60 + 45; // 18:45 baseline reference time

function formatHHMM(mins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(mins)));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

function pct(mins: number): number {
  return Math.max(0, Math.min(100, ((mins - DAY_START) / SPAN) * 100));
}

interface AttendanceTimelineProps {
  employee: Employee;
  showAxis?: boolean;
  heightClass?: string;
  referenceMinutes?: number;
}

export const AttendanceTimeline: React.FC<AttendanceTimelineProps> = ({
  employee,
  showAxis = false,
  heightClass = 'h-3',
  referenceMinutes = DEFAULT_NOW_MIN,
}) => {
  const schedStart = timeToMinutes(employee.shiftStart);
  const schedEnd = timeToMinutes(employee.shiftEnd);
  const schedLeft = pct(schedStart);
  const schedWidth = Math.max(2, pct(schedEnd) - schedLeft);

  const checkInMin = employee.checkIn ? timeToMinutes(employee.checkIn) : null;
  const checkOutMin = employee.checkOut
    ? timeToMinutes(employee.checkOut)
    : checkInMin !== null
    ? Math.min(referenceMinutes, schedEnd)
    : null;

  // Compute late segment (scheduled start -> actual check-in)
  const lateLeft =
    checkInMin !== null && checkInMin > schedStart ? pct(schedStart) : null;
  const lateWidth =
    checkInMin !== null && checkInMin > schedStart
      ? Math.max(0.8, pct(Math.min(checkInMin, schedEnd)) - pct(schedStart))
      : 0;

  // Compute regular worked segment (max(checkIn, schedStart) -> min(checkOut, schedEnd))
  const regStart = checkInMin !== null ? checkInMin : null;
  const regEnd = checkOutMin !== null ? Math.min(checkOutMin, schedEnd) : null;
  const workedLeft = regStart !== null ? pct(Math.min(regStart, schedEnd)) : null;
  const workedWidth =
    regStart !== null && regEnd !== null && regEnd > regStart
      ? Math.max(1, pct(regEnd) - pct(regStart))
      : 0;

  // Compute OT segment (> schedEnd)
  const otLeft =
    checkOutMin !== null && checkOutMin > schedEnd ? pct(schedEnd) : null;
  const otWidth =
    checkOutMin !== null && checkOutMin > schedEnd
      ? Math.max(1, pct(checkOutMin) - pct(schedEnd))
      : 0;

  const isUnfinished =
    checkInMin !== null && employee.checkOut === null && employee.status !== 'absent';

  const nowPos = pct(referenceMinutes);
  const nowLabel = formatHHMM(referenceMinutes);

  return (
    <div className="w-full select-none">
      <div
        className={`relative w-full rounded-[4px] bg-recessed ${heightClass}`}
        aria-label={`Biểu đồ ca ${employee.shiftStart} đến ${employee.shiftEnd}`}
      >
        {/* Scheduled window backdrop */}
        <div
          className="absolute inset-y-0 rounded-[4px] border border-line-strong bg-[#E5E7E2]"
          style={{ left: `${schedLeft}%`, width: `${schedWidth}%` }}
        />

        {/* Late gap */}
        {lateLeft !== null && lateWidth > 0 && (
          <div
            className="absolute inset-y-0 rounded-l-[4px] bg-warn-dot/80"
            style={{ left: `${lateLeft}%`, width: `${lateWidth}%` }}
            title={`Đi muộn ${employee.lateMinutes} phút`}
          />
        )}

        {/* Worked regular interval */}
        {workedLeft !== null && workedWidth > 0 && (
          <div
            className={`absolute inset-y-0 ${
              employee.status === 'missing_out' ? 'bg-bad-dot/70' : 'bg-[#2C4F4A]'
            } ${otWidth === 0 && !isUnfinished ? 'rounded-[3px]' : 'rounded-l-[3px]'}`}
            style={{ left: `${workedLeft}%`, width: `${workedWidth}%` }}
            title={`Vào ${employee.checkIn}${employee.checkOut ? ` → Ra ${employee.checkOut}` : ' → Đang làm'}`}
          />
        )}

        {/* Overtime extension (hatched forest-teal) */}
        {otLeft !== null && otWidth > 0 && (
          <div
            className="ot-hatch absolute inset-y-0 rounded-r-[3px]"
            style={{ left: `${otLeft}%`, width: `${otWidth}%` }}
            title={`Tăng ca +${employee.overtimeMinutes} phút`}
          />
        )}

        {/* Live reference current time hairline */}
        <div
          className="absolute -bottom-0.5 -top-0.5 w-[1.5px] bg-ink/45"
          style={{ left: `${nowPos}%` }}
          title={`Mốc hiện tại ${nowLabel}`}
        />
      </div>

      {showAxis && (
        <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-ink-muted tabular-nums">
          <span>06:00</span>
          <span>10:00</span>
          <span>14:00</span>
          <span>18:00</span>
          <span>22:00</span>
        </div>
      )}
    </div>
  );
};
