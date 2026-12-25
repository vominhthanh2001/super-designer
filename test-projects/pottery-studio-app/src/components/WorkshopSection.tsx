import { useMemo, useState } from 'react';
import { Clock, Users, CalendarDays, Trash2 } from 'lucide-react';
import { STUDIO_MEDIA, type WorkshopSession, type WorkshopType } from '../data/studioData';
import { formatVnd } from '../lib/format';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { RevealItem, RevealRegion } from './ui/RevealRegion';
import { SegmentedTabs, type TabOption } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

export interface WorkshopBookingRecord {
  bookingCode: string;
  sessionId: string;
  sessionTitle: string;
  dateLabel: string;
  timeRange: string;
  guestName: string;
  phone: string;
  seats: number;
  glazeChoice: string;
  totalFee: number;
  isWaitlist?: boolean;
}

interface WorkshopSectionProps {
  sessions: WorkshopSession[];
  bookings: WorkshopBookingRecord[];
  onOpenBooking: (session: WorkshopSession) => void;
  onCancelBooking: (bookingCode: string) => void;
}

const TYPE_TABS: TabOption<WorkshopType>[] = [
  { value: 'all', label: 'Tất cả buổi' },
  { value: 'hand-build', label: 'Nặn tay' },
  { value: 'wheel', label: 'Bàn xoay' },
  { value: 'glaze-paint', label: 'Vẽ men' },
];

export function WorkshopSection({
  sessions,
  bookings,
  onOpenBooking,
  onCancelBooking,
}: WorkshopSectionProps) {
  const [typeFilter, setTypeFilter] = useState<WorkshopType>('all');

  const tabsWithCounts = useMemo(
    () =>
      TYPE_TABS.map((t) => ({
        ...t,
        count:
          t.value === 'all'
            ? sessions.length
            : sessions.filter((s) => s.type === t.value).length,
      })),
    [sessions],
  );

  const filtered = useMemo(
    () =>
      typeFilter === 'all' ? sessions : sessions.filter((s) => s.type === typeFilter),
    [sessions, typeFilter],
  );

  const openSeatsTotal = useMemo(
    () => sessions.reduce((sum, s) => sum + s.remaining, 0),
    [sessions],
  );

  return (
    <section id="workshop" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10">
          <RevealRegion direction="from-left" className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.015em] leading-[1.28] text-ink">
              Workshop cuối tuần tại xưởng
            </h2>
            <p className="max-w-[54ch] text-sm sm:text-[15px] leading-[1.65] text-ink-secondary">
              Mỗi buổi giới hạn 6–10 người để thợ gốm kèm sát từng thao tác. Học phí đã gồm đất sét,
              dụng cụ, trà nóng Đà Lạt và nung hoàn thiện sau 10 ngày.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <SegmentedTabs
                value={typeFilter}
                onChange={setTypeFilter}
                options={tabsWithCounts}
                ariaLabel="Lọc theo hình thức workshop"
              />
              <span className="text-xs text-ink-muted tabular-nums">
                Còn tổng {openSeatsTotal} chỗ trống cuối tuần
              </span>
            </div>
          </RevealRegion>

          <RevealRegion direction="from-right" className="lg:col-span-5">
            <figure className="overflow-hidden rounded-card border border-line bg-band">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={STUDIO_MEDIA.workshop}
                  alt="Bàn workshop nặn tay sáng cuối tuần tại xưởng Mộc Sương Đà Lạt"
                  className="h-full w-full object-cover"
                />
              </div>
            </figure>
          </RevealRegion>
        </div>

        {/* Workshop schedule cards with theme-harmonized tones & tactile seat-dot strip */}
        <div key={typeFilter} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((session, idx) => {
            const isFull = session.remaining <= 0;
            const isLow = session.remaining > 0 && session.remaining <= 2;
            const bookedCount = session.capacity - session.remaining;

            return (
              <RevealItem key={session.id} index={idx}>
                <article
                  className={`flex h-full flex-col justify-between rounded-card border p-5 transition-colors duration-200 ${
                    isFull
                      ? 'border-line bg-band/40'
                      : 'border-line bg-canvas hover:border-kiln/45'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted">
                        {session.typeLabel} · {session.code}
                      </span>
                      {isFull ? (
                        <StatusBadge tone="muted">Đã đủ chỗ · 0/{session.capacity}</StatusBadge>
                      ) : isLow ? (
                        <StatusBadge tone="accent">
                          Còn ít · {session.remaining}/{session.capacity} chỗ
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">
                          Còn {session.remaining}/{session.capacity} chỗ
                        </StatusBadge>
                      )}
                    </div>

                    <h3
                      className={`mt-3 font-display text-xl font-medium leading-[1.32] ${
                        isFull ? 'text-ink-secondary' : 'text-ink'
                      }`}
                    >
                      {session.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-secondary tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                        {session.dayLabel}, {session.dateLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                        {session.timeRange} ({session.duration})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                        {session.instructor}
                      </span>
                    </div>

                    {/* Structural left indentation for inclusions */}
                    <p className="mt-3.5 pl-3.5 border-l border-line-strong text-xs leading-[1.58] text-ink-muted">
                      {session.includes}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-line/80 space-y-3.5">
                    {/* Tactile table-seat dot strip matching handmade pottery table vibe */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted tabular-nums">
                      <div
                        className="inline-flex items-center gap-1.5"
                        aria-label={`Đã giữ ${bookedCount} trên ${session.capacity} ghế`}
                      >
                        {Array.from({ length: session.capacity }).map((_, i) => {
                          const taken = i < bookedCount;
                          return (
                            <span
                              key={i}
                              aria-hidden="true"
                              className={`h-2.5 w-2.5 rounded-full border transition-colors ${
                                taken
                                  ? isFull
                                    ? 'border-ink-muted/70 bg-ink-muted/65'
                                    : isLow
                                      ? 'border-kiln bg-kiln'
                                      : 'border-ink-secondary/80 bg-ink-secondary/75'
                                  : 'border-line-strong bg-surface'
                              }`}
                            />
                          );
                        })}
                        <span className="ml-1.5">
                          {bookedCount}/{session.capacity} ghế đã giữ
                        </span>
                      </div>
                      <span>{session.level}</span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="font-mono text-base font-semibold text-ink tabular-nums">
                          {formatVnd(session.fee)}
                        </span>
                        <span className="text-xs text-ink-muted"> / người</span>
                      </div>
                      <Button
                        variant={isFull ? 'secondary' : 'primary'}
                        onClick={() => onOpenBooking(session)}
                      >
                        {isFull ? 'Danh sách chờ' : 'Giữ chỗ ngay'}
                      </Button>
                    </div>
                  </div>
                </article>
              </RevealItem>
            );
          })}
        </div>

        {/* User's saved bookings (Collapsible inline summary) */}
        {bookings.length > 0 && (
          <div className="mt-8 rounded-card border border-line-strong bg-canvas px-5">
            <Collapsible
              defaultOpen
              title={`Phiếu giữ chỗ của bạn (${bookings.length})`}
              meta={formatVnd(
                bookings
                  .filter((b) => !b.isWaitlist)
                  .reduce((sum, b) => sum + b.totalFee, 0),
              )}
              className="border-b-0"
            >
              <ul className="divide-y divide-line">
                {bookings.map((b) => (
                  <li
                    key={b.bookingCode}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-medium text-ink">
                        {b.sessionTitle}
                        {b.isWaitlist && (
                          <span className="ml-2 text-xs font-normal text-kiln">
                            (Danh sách chờ)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-muted tabular-nums">
                        {b.dateLabel} · {b.timeRange} · {b.guestName} · {b.seats} chỗ · Men:{' '}
                        {b.glazeChoice}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs font-medium text-ink tabular-nums">
                        {b.bookingCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.bookingCode)}
                        aria-label={`Hủy giữ chỗ ${b.bookingCode}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:text-bad hover:bg-bad-bg/60 transition-colors touch-manipulation"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </Collapsible>
          </div>
        )}
      </div>
    </section>
  );
}
