import { useMemo } from 'react';
import { Clock } from 'lucide-react';
import { DriverVehicle, Waybill } from '../types';
import { STATUS_META, formatDelay } from '../utils/format';

interface TimelineSlotViewProps {
  waybills: Waybill[];
  drivers: DriverVehicle[];
  onSelectSlot: (slotHour: number) => void;
  onOpenWaybill: (w: Waybill) => void;
}

const SLOTS = [6, 8, 10, 12, 14, 16, 18, 20];

export function TimelineSlotView({
  waybills,
  drivers,
  onSelectSlot,
  onOpenWaybill,
}: TimelineSlotViewProps) {
  const slotData = useMemo(() => {
    return SLOTS.map((hour) => {
      const items = waybills.filter((w) => w.slotHour === hour);
      const delivered = items.filter((w) => w.status === 'delivered').length;
      const inTransit = items.filter((w) => w.status === 'in_transit').length;
      const waiting = items.filter((w) => w.status === 'at_hub' || w.status === 'pending_pickup').length;
      const urgent = items.filter((w) => w.status === 'delayed' || w.status === 'incident').length;
      return { hour, total: items.length, delivered, inTransit, waiting, urgent, items };
    });
  }, [waybills]);

  const maxSlotCount = Math.max(1, ...slotData.map((s) => s.total));

  const timeToPct = (hhmm: string): number => {
    const [h, m] = hhmm.split(':').map(Number);
    const totalMin = (h || 6) * 60 + (m || 0);
    const clamped = Math.max(6 * 60, Math.min(22 * 60, totalMin));
    return ((clamped - 6 * 60) / (16 * 60)) * 100;
  };

  return (
    <div className="space-y-5">
      {/* Aggregate Time-Slot Progress Bars */}
      <section aria-label="Tiến độ giao hàng theo khung giờ" className="bg-surface border border-line rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-ink-2" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
              Tiến độ giao hàng theo khung giờ (06:00–22:00)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-ok-ink" /> Đã giao
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-transit-ink" /> Đang giao
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-hub-ink" /> Tại kho / Chờ lấy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-bad-ink" /> Trễ / Sự cố
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {slotData.map((slot) => {
            const label = `${String(slot.hour).padStart(2, '0')}:00–${String(slot.hour + 2).padStart(2, '0')}:00`;
            const pctWidth = (slot.total / maxSlotCount) * 100;
            return (
              <button
                key={slot.hour}
                type="button"
                onClick={() => onSelectSlot(slot.hour)}
                disabled={slot.total === 0}
                className="w-full grid grid-cols-[100px_1fr_84px] sm:grid-cols-[118px_1fr_140px] items-center gap-3 py-1.5 px-2 -mx-2 rounded-md hover:bg-subtle/80 disabled:opacity-60 disabled:cursor-default transition-colors text-left"
              >
                <span className="font-mono text-[12px] font-medium tabular-nums text-ink whitespace-nowrap">
                  {label}
                </span>
                <div className="h-6 bg-subtle rounded overflow-hidden flex items-stretch">
                  {slot.total > 0 && (
                    <div
                      className="h-full flex items-stretch overflow-hidden rounded"
                      style={{ width: `${Math.max(10, pctWidth)}%` }}
                    >
                      {slot.delivered > 0 && (
                        <div
                          className="bg-ok-ink"
                          style={{ flex: slot.delivered }}
                          title={`Đã giao: ${slot.delivered}`}
                        />
                      )}
                      {slot.inTransit > 0 && (
                        <div
                          className="bg-transit-ink"
                          style={{ flex: slot.inTransit }}
                          title={`Đang giao: ${slot.inTransit}`}
                        />
                      )}
                      {slot.waiting > 0 && (
                        <div
                          className="bg-hub-ink"
                          style={{ flex: slot.waiting }}
                          title={`Tại kho / Chờ lấy: ${slot.waiting}`}
                        />
                      )}
                      {slot.urgent > 0 && (
                        <div
                          className="bg-bad-ink"
                          style={{ flex: slot.urgent }}
                          title={`Trễ / Sự cố: ${slot.urgent}`}
                        />
                      )}
                    </div>
                  )}
                </div>
                <div className="text-right text-[12px] tabular-nums whitespace-nowrap">
                  <span className="font-semibold text-ink">{slot.total} đơn</span>
                  {slot.urgent > 0 && (
                    <span className="hidden sm:inline text-bad-ink font-medium ml-1.5">
                      ({slot.urgent} gấp)
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Per-Driver Daily Gantt Timeline */}
      <section aria-label="Lịch trình giao theo tài xế" className="bg-surface border border-line rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
            Dải tiến độ theo tài xế (06:00–22:00)
          </h2>
          <span className="text-[12px] text-ink-3 hidden sm:inline">Nhấn từng mốc để mở vận đơn</span>
        </div>

        <div className="overflow-x-auto data-table-scroll">
          <div className="min-w-[780px] p-4 space-y-3">
            {/* Hour ruler */}
            <div className="grid grid-cols-[185px_1fr] gap-3 items-end pb-1 border-b border-line">
              <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-3">
                Tài xế / Biển số
              </div>
              <div className="relative h-5 flex justify-between font-mono text-[11px] tabular-nums text-ink-3">
                {['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>

            {drivers.map((d) => {
              const items = waybills.filter((w) => w.driverId === d.id);
              const shiftLeft = timeToPct(d.shiftStart);
              const shiftWidth = Math.max(8, timeToPct(d.shiftEnd) - shiftLeft);
              return (
                <div key={d.id} className="grid grid-cols-[185px_1fr] gap-3 items-center py-1">
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-ink truncate leading-[1.4]">{d.name}</div>
                    <div className="font-mono text-[11px] text-ink-3 tabular-nums leading-[1.4]">
                      {d.plate} · {items.length} đơn
                    </div>
                  </div>
                  <div className="relative h-9 bg-subtle/60 rounded border border-line/70">
                    {/* Active shift band */}
                    <div
                      className="absolute top-2 bottom-2 bg-line/70 rounded-sm"
                      style={{ left: `${shiftLeft}%`, width: `${shiftWidth}%` }}
                      aria-hidden="true"
                    />
                    {/* Waybill markers */}
                    {items.map((w) => {
                      const leftPct = Math.min(93, Math.max(1, timeToPct(w.etaTime) - 2));
                      const meta = STATUS_META[w.status];
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onOpenWaybill(w)}
                          title={`${w.code} · ${w.etaTime} · ${meta.label}${w.delayMinutes > 0 ? ` (${formatDelay(w.delayMinutes)})` : ''}`}
                          style={{
                            left: `${leftPct}%`,
                            backgroundColor: meta.dotColor,
                          }}
                          className="absolute top-1.5 bottom-1.5 min-w-[26px] px-1 rounded text-[10px] font-mono font-semibold text-white flex items-center justify-center hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {w.code.slice(-3)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
