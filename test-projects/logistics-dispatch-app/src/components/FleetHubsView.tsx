import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, PhoneCall, Truck, Warehouse } from 'lucide-react';
import { DriverVehicle, TransferHub, Waybill } from '../types';
import { formatKg, formatPhone } from '../utils/format';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { RevealItem } from './ui/RevealRegion';

interface FleetHubsViewProps {
  hubs: TransferHub[];
  drivers: DriverVehicle[];
  waybills: Waybill[];
  onJumpToHub: (hubCode: string) => void;
  onJumpToDriver: (driverId: string) => void;
}

const DRIVER_STATUS_META: Record<
  DriverVehicle['status'],
  { label: string; className: string; dot: string }
> = {
  running: {
    label: 'Đang chạy',
    className: 'bg-transit-bg text-transit-ink border-transit-line',
    dot: '#1D4ED8',
  },
  loading: {
    label: 'Đang bốc xếp',
    className: 'bg-hub-bg text-hub-ink border-hub-line',
    dot: '#0F766E',
  },
  available: {
    label: 'Sẵn sàng',
    className: 'bg-ok-bg text-ok-ink border-ok-line',
    dot: '#15803D',
  },
  maintenance: {
    label: 'Bảo trì',
    className: 'bg-bad-bg text-bad-ink border-bad-line',
    dot: '#B91C1C',
  },
};

export function FleetHubsView({
  hubs,
  drivers,
  waybills,
  onJumpToHub,
  onJumpToDriver,
}: FleetHubsViewProps) {
  const [hubFilter, setHubFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const hubStats = useMemo(() => {
    const map = new Map<string, { total: number; urgent: number; atHub: number }>();
    hubs.forEach((h) => map.set(h.code, { total: 0, urgent: 0, atHub: 0 }));
    waybills.forEach((w) => {
      const s = map.get(w.hubCode);
      if (!s) return;
      s.total += 1;
      if (w.status === 'incident' || w.status === 'delayed') s.urgent += 1;
      if (w.status === 'at_hub' || w.status === 'pending_pickup') s.atHub += 1;
    });
    return map;
  }, [hubs, waybills]);

  const driverCargo = useMemo(() => {
    const map = new Map<string, { count: number; urgent: number; kg: number }>();
    drivers.forEach((d) => map.set(d.id, { count: 0, urgent: 0, kg: 0 }));
    waybills.forEach((w) => {
      if (!w.driverId) return;
      const entry = map.get(w.driverId);
      if (!entry) return;
      if (w.status !== 'delivered') {
        entry.count += 1;
        entry.kg += w.weightKg;
      }
      if (w.status === 'incident' || w.status === 'delayed') entry.urgent += 1;
    });
    return map;
  }, [drivers, waybills]);

  const filteredDrivers = useMemo(
    () =>
      drivers.filter(
        (d) =>
          (hubFilter === 'all' || d.hubCode === hubFilter) &&
          (statusFilter === 'all' || d.status === statusFilter),
      ),
    [drivers, hubFilter, statusFilter],
  );

  return (
    <div className="space-y-5">
      {/* Transfer Warehouses */}
      <section aria-label="Kho trung chuyển đang hoạt động" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Warehouse className="w-4 h-4 text-ink-2 shrink-0" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-ink leading-[1.35] whitespace-nowrap">
              Kho trung chuyển ({hubs.length})
            </h2>
          </div>
          <span className="hidden sm:inline text-[12px] text-ink-3 tabular-nums whitespace-nowrap">
            Nhấn từng kho để lọc vận đơn
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {hubs.map((hub, idx) => {
            const pct = Math.round((hub.occupiedPallets / hub.capacityPallets) * 100);
            const barColor =
              pct >= 90 ? 'bg-bad-ink' : pct >= 78 ? 'bg-warn-ink' : 'bg-hub-ink';
            const statusText =
              pct >= 90 ? 'Quá tải' : pct >= 78 ? 'Tải cao' : 'Ổn định';
            const statusClass =
              pct >= 90
                ? 'bg-bad-bg text-bad-ink border-bad-line'
                : pct >= 78
                  ? 'bg-warn-bg text-warn-ink border-warn-line'
                  : 'bg-ok-bg text-ok-ink border-ok-line';
            const st = hubStats.get(hub.code) ?? { total: 0, urgent: 0, atHub: 0 };

            return (
              <RevealItem key={hub.code} index={idx}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onJumpToHub(hub.code)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onJumpToHub(hub.code);
                    }
                  }}
                  className="bg-surface border border-line hover:border-line-strong rounded-lg p-4 cursor-pointer transition-colors flex flex-col h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-ink-2 bg-subtle px-1.5 py-0.5 rounded leading-[1.35]">
                          {hub.code}
                        </span>
                        <span className="text-[12px] text-ink-3 truncate">{hub.city}</span>
                      </div>
                      <h3 className="text-[14px] font-semibold text-ink mt-1.5 leading-[1.35] truncate">
                        {hub.name}
                      </h3>
                    </div>
                    <span
                      data-badge="true"
                      className={`inline-flex items-center px-2 py-1 rounded-full border text-[11px] font-medium leading-[1.4] whitespace-nowrap shrink-0 ${statusClass}`}
                    >
                      {statusText}
                    </span>
                  </div>

                  {/* Capacity Bar */}
                  <div className="mt-3.5">
                    <div className="flex items-baseline justify-between text-[12px] tabular-nums mb-1.5">
                      <span className="text-ink-2">Công suất pallet</span>
                      <span className="font-semibold text-ink">
                        {hub.occupiedPallets} / {hub.capacityPallets} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-subtle overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Indented Metrics */}
                  <div className="mt-3 pt-3 border-t border-line flex items-center justify-between text-[12px] tabular-nums gap-2">
                    <div className="flex items-center gap-3 text-ink-2">
                      <span>
                        Cửa dock <strong className="text-ink">{hub.activeDocks}/{hub.totalDocks}</strong>
                      </span>
                      <span>
                        Chờ xuất <strong className="text-ink">{st.atHub}</strong>
                      </span>
                      {st.urgent > 0 && (
                        <span className="text-bad-ink font-semibold">{st.urgent} gấp</span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-accent font-medium shrink-0">
                      {st.total} đơn <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div
                    className="mt-2 pt-2 border-t border-line/60 flex items-center justify-between gap-2 text-[12px] text-ink-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="truncate">QL: {hub.managerName}</span>
                    <CopyableValue value={hub.hotline} label="hotline kho" mono className="text-[12px] text-ink-2">
                      {formatPhone(hub.hotline)}
                    </CopyableValue>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </div>
      </section>

      {/* Active Fleet Table */}
      <section aria-label="Đội xe hoạt động" className="bg-surface border border-line rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-line flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-ink-2" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-ink leading-[1.35]">
              Đội xe hoạt động ({filteredDrivers.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Combobox
              ariaLabel="Lọc đội xe theo kho"
              value={hubFilter}
              onChange={setHubFilter}
              options={[
                { value: 'all', label: 'Tất cả kho' },
                ...hubs.map((h) => ({ value: h.code, label: h.shortName })),
              ]}
              className="min-w-[140px]"
            />
            <Combobox
              ariaLabel="Lọc đội xe theo trạng thái"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'Tất cả trạng thái' },
                { value: 'running', label: 'Đang chạy' },
                { value: 'loading', label: 'Đang bốc xếp' },
                { value: 'available', label: 'Sẵn sàng' },
                { value: 'maintenance', label: 'Bảo trì' },
              ]}
              className="min-w-[145px]"
            />
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto data-table-scroll">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead className="bg-subtle border-b border-line text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-2">
              <tr>
                <th className="px-4 py-2.5">Biển số &amp; Loại xe</th>
                <th className="px-4 py-2.5">Tài xế phụ trách</th>
                <th className="px-4 py-2.5">Tuyến &amp; Vị trí hiện tại</th>
                <th className="px-4 py-2.5 text-right">Tải đang chở</th>
                <th className="px-4 py-2.5 text-right">Đơn đang giữ</th>
                <th className="px-4 py-2.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              {filteredDrivers.map((d) => {
                const cargo = driverCargo.get(d.id) ?? { count: 0, urgent: 0, kg: 0 };
                const loadPct = Math.min(100, Math.round((cargo.kg / d.capacityKg) * 100));
                const sm = DRIVER_STATUS_META[d.status];
                return (
                  <tr
                    key={d.id}
                    onClick={() => onJumpToDriver(d.id)}
                    className="hover:bg-subtle/60 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono font-semibold text-ink tabular-nums leading-[1.4]">
                        {d.plate}
                      </div>
                      <div className="text-[12px] text-ink-3 leading-[1.4]">{d.vehicleType}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="font-medium text-ink leading-[1.4]">{d.name}</div>
                      <div className="text-[12px] text-ink-3 flex items-center gap-2 leading-[1.4]">
                        <CopyableValue value={d.phone} label="SĐT tài xế" mono>
                          {formatPhone(d.phone)}
                        </CopyableValue>
                        <a href={`tel:${d.phone}`} className="text-accent hover:underline inline-flex items-center gap-0.5">
                          <PhoneCall className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-[260px]">
                      <div className="font-medium text-ink truncate leading-[1.4]">
                        {d.activeRoute} · <span className="font-mono text-[11px] text-ink-3">{d.hubCode}</span>
                      </div>
                      <div className="text-[12px] text-ink-3 flex items-center gap-1 truncate leading-[1.4]">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{d.currentLocation}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <div className="font-medium text-ink leading-[1.4]">
                        {formatKg(cargo.kg)} / {formatKg(d.capacityKg)}
                      </div>
                      <div className="w-28 ml-auto h-1.5 bg-subtle rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${Math.max(loadPct, cargo.kg > 0 ? 5 : 0)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-ink leading-[1.4]">{cargo.count} đơn</div>
                      {cargo.urgent > 0 && (
                        <div className="text-[12px] font-medium text-bad-ink leading-[1.4]">
                          {cargo.urgent} cần xử lý
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        data-badge="true"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[12px] font-medium leading-[1.45] ${sm.className}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sm.dot }} />
                        {sm.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Fleet Cards */}
        <div className="md:hidden divide-y divide-line">
          {filteredDrivers.map((d) => {
            const cargo = driverCargo.get(d.id) ?? { count: 0, urgent: 0, kg: 0 };
            const sm = DRIVER_STATUS_META[d.status];
            return (
              <div
                key={d.id}
                onClick={() => onJumpToDriver(d.id)}
                className="p-3.5 space-y-2 cursor-pointer active:bg-subtle"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono font-semibold text-ink text-[14px]">{d.plate}</div>
                    <div className="text-[12px] text-ink-3">{d.name} · {d.vehicleType}</div>
                  </div>
                  <span
                    data-badge="true"
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border text-[11px] font-medium leading-[1.4] ${sm.className}`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sm.dot }} />
                    {sm.label}
                  </span>
                </div>
                <div className="text-[12px] text-ink-2 flex items-center justify-between tabular-nums">
                  <span className="truncate">{d.currentLocation}</span>
                  <span className="font-semibold text-ink shrink-0">{cargo.count} đơn</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
