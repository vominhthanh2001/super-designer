import { useState } from 'react';
import { AlertTriangle, ChevronDown, PhoneCall } from 'lucide-react';
import { DriverVehicle, Waybill } from '../types';
import { formatDelay, formatPhone } from '../utils/format';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { Button } from './ui/Button';

interface UrgentQueueStripProps {
  urgentWaybills: Waybill[];
  driverMap: Map<string, DriverVehicle>;
  onOpenWaybill: (w: Waybill, initialTab: 'contacts') => void;
  onFilterUrgent: () => void;
}

export function UrgentQueueStrip({
  urgentWaybills,
  driverMap,
  onOpenWaybill,
  onFilterUrgent,
}: UrgentQueueStripProps) {
  const [expanded, setExpanded] = useState(true);

  if (urgentWaybills.length === 0) return null;

  const topItems = urgentWaybills.slice(0, 4);

  return (
    <section
      aria-label="Hàng đợi xử lý gấp"
      className="bg-surface border border-bad-line/80 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-bad-bg/60 border-b border-bad-line/60">
        <div className="flex items-center gap-2 min-w-0">
          <AlertTriangle className="w-4 h-4 text-bad-ink shrink-0" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-bad-ink leading-[1.4] whitespace-nowrap">
            <span className="sm:hidden">Xử lý gấp ({urgentWaybills.length})</span>
            <span className="hidden sm:inline">Cần gọi xử lý gấp ({urgentWaybills.length})</span>
          </span>
          <span className="hidden md:inline text-[12px] text-ink-2 leading-[1.4]">
            Sự cố và đơn trễ hẹn ưu tiên
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button size="sm" variant="secondary" onClick={onFilterUrgent}>
            <span className="sm:hidden">Lọc</span>
            <span className="hidden sm:inline">Lọc danh sách</span>
          </Button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Thu gọn hàng đợi gấp' : 'Mở rộng hàng đợi gấp'}
            className="h-11 w-11 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md border border-line bg-surface text-ink-2 hover:text-ink hover:bg-subtle transition-colors"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <Collapsible open={expanded}>
        <div className="py-2 px-3.5 bg-surface">
          <div className="ml-2 pl-3 border-l-2 border-bad-line divide-y divide-line">
            {topItems.map((w) => {
              const driver = w.driverId ? driverMap.get(w.driverId) : undefined;
              const inc = w.incidents.find((i) => !i.resolved);
              return (
                <div
                  key={w.id}
                  className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CopyableValue value={w.code} label="mã vận đơn" mono className="text-[13px] font-semibold text-ink" />
                      <span className="text-[12px] font-mono tabular-nums text-bad-ink font-medium">
                        {formatDelay(w.delayMinutes)}
                      </span>
                      <span className="text-[12px] text-ink-3 truncate">{w.routeLabel}</span>
                    </div>
                    <p className="text-[12px] text-ink-2 truncate mt-0.5 leading-[1.45]">
                      {inc ? `${inc.category}: ${inc.summary}` : w.dispatchNote || w.receiverName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${driver?.phone ?? w.receiverPhone}`}
                      className="inline-flex items-center gap-1.5 h-11 sm:h-8 px-2.5 rounded-md border border-line bg-surface hover:bg-subtle text-[12px] font-medium text-ink leading-[1.45] transition-colors whitespace-nowrap"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-ink-2 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">
                        {driver ? formatPhone(driver.phone) : formatPhone(w.receiverPhone)}
                      </span>
                    </a>
                    <Button size="sm" variant="primary" onClick={() => onOpenWaybill(w, 'contacts')}>
                      Xử lý
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Collapsible>
    </section>
  );
}
