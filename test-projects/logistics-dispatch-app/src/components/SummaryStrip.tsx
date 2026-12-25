import { TransferHub, Waybill } from '../types';
import { formatVnd } from '../utils/format';

interface SummaryStripProps {
  waybills: Waybill[];
  hubs: TransferHub[];
  activeQuickFilter: string;
  onQuickFilter: (key: 'all' | 'in_transit' | 'delivered' | 'urgent' | 'cod_pending' | 'hubs') => void;
}

export function SummaryStrip({
  waybills,
  hubs,
  activeQuickFilter,
  onQuickFilter,
}: SummaryStripProps) {
  const total = waybills.length;
  const inTransitCount = waybills.filter((w) => w.status === 'in_transit' || w.status === 'at_hub').length;
  const deliveredCount = waybills.filter((w) => w.status === 'delivered').length;
  const deliveredPct = total > 0 ? Math.round((deliveredCount / total) * 100) : 0;
  const incidentCount = waybills.filter((w) => w.status === 'incident').length;
  const delayedCount = waybills.filter((w) => w.status === 'delayed').length;
  const urgentCount = incidentCount + delayedCount;
  const unreconciledCod = waybills
    .filter((w) => w.codAmount > 0 && !w.codReconciled)
    .reduce((sum, w) => sum + w.codAmount, 0);

  const avgHubLoad =
    hubs.length > 0
      ? Math.round(
          (hubs.reduce((s, h) => s + h.occupiedPallets, 0) /
            Math.max(1, hubs.reduce((s, h) => s + h.capacityPallets, 0))) *
            100,
        )
      : 0;
  const busiestHub = [...hubs].sort(
    (a, b) => b.occupiedPallets / b.capacityPallets - a.occupiedPallets / a.capacityPallets,
  )[0];
  const busiestPct = busiestHub
    ? Math.round((busiestHub.occupiedPallets / busiestHub.capacityPallets) * 100)
    : 0;

  const items: Array<{
    key: 'in_transit' | 'delivered' | 'urgent' | 'cod_pending' | 'hubs';
    label: string;
    value: string;
    sub: string;
    tone: 'neutral' | 'ok' | 'urgent' | 'warn';
  }> = [
    {
      key: 'in_transit',
      label: 'Đang trên đường',
      value: `${inTransitCount}`,
      sub: `trên ${total} vận đơn`,
      tone: 'neutral',
    },
    {
      key: 'delivered',
      label: 'Giao thành công',
      value: `${deliveredCount}`,
      sub: `${deliveredPct}% hoàn tất`,
      tone: 'ok',
    },
    {
      key: 'urgent',
      label: 'Trễ hẹn / Sự cố gấp',
      value: `${urgentCount}`,
      sub: `${incidentCount} sự cố · ${delayedCount} trễ`,
      tone: urgentCount > 0 ? 'urgent' : 'neutral',
    },
    {
      key: 'cod_pending',
      label: 'COD chờ đối soát',
      value: formatVnd(unreconciledCod),
      sub: `${waybills.filter((w) => w.codAmount > 0 && !w.codReconciled).length} đơn chưa chốt`,
      tone: 'neutral',
    },
    {
      key: 'hubs',
      label: 'Tải kho trung chuyển',
      value: `${avgHubLoad}%`,
      sub: busiestHub ? `${busiestHub.shortName} ${busiestPct}%` : 'Ổn định',
      tone: busiestPct >= 90 ? 'warn' : 'neutral',
    },
  ];

  return (
    <section
      aria-label="Tổng hợp vận hành trong ngày"
      className="bg-surface border-b border-line"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-line">
          {items.map((item) => {
            const isActive = activeQuickFilter === item.key;
            const valueColor =
              item.tone === 'urgent'
                ? 'text-bad-ink'
                : item.tone === 'ok'
                  ? 'text-ok-ink'
                  : item.tone === 'warn'
                    ? 'text-warn-ink'
                    : 'text-ink';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onQuickFilter(isActive ? 'all' : item.key)}
                className={[
                  'text-left px-3 py-2.5 sm:py-3 transition-colors flex flex-col justify-center min-h-[60px] sm:min-h-[64px]',
                  'hover:bg-subtle/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40',
                  isActive ? 'bg-accent-soft/80 shadow-[inset_0_-2px_0_0_#B93815]' : '',
                  item.key === 'hubs' ? 'col-span-2 sm:col-span-1' : '',
                ].join(' ')}
              >
                <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-ink-3 leading-[1.4]">
                  {item.label}
                </span>
                <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
                  <span className={`font-semibold tabular-nums text-[17px] sm:text-[18px] leading-[1.25] ${valueColor}`}>
                    {item.value}
                  </span>
                  <span className="text-[12px] text-ink-3 tabular-nums leading-[1.4] whitespace-nowrap">
                    {item.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
