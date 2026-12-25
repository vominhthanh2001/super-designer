import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  FileSpreadsheet,
  Search,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { DriverVehicle, TransferHub, Waybill, WorkspaceTab } from '../types';
import { STATUS_META } from '../utils/format';
import { OverlaySurface } from './ui/OverlaySurface';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  waybills: Waybill[];
  drivers: DriverVehicle[];
  hubs: TransferHub[];
  onOpenWaybill: (w: Waybill) => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onFilterUrgent: () => void;
  onExportXlsx: () => void;
  onOpenImport: () => void;
}

export function CommandPalette({
  open,
  onClose,
  waybills,
  drivers,
  hubs,
  onOpenWaybill,
  onSelectTab,
  onFilterUrgent,
  onExportXlsx,
  onOpenImport,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const matchingWaybills = useMemo(() => {
    if (!q) return waybills.slice(0, 5);
    return waybills
      .filter(
        (w) =>
          w.code.toLowerCase().includes(q) ||
          w.receiverName.toLowerCase().includes(q) ||
          w.receiverPhone.includes(q) ||
          w.routeLabel.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [waybills, q]);

  const matchingDrivers = useMemo(() => {
    if (!q) return [];
    return drivers
      .filter((d) => d.name.toLowerCase().includes(q) || d.plate.toLowerCase().includes(q))
      .slice(0, 3);
  }, [drivers, q]);

  const matchingHubs = useMemo(() => {
    if (!q) return [];
    return hubs
      .filter((h) => h.name.toLowerCase().includes(q) || h.code.toLowerCase().includes(q))
      .slice(0, 3);
  }, [hubs, q]);

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      maxWidthClass="max-w-xl"
      ariaLabel="Tìm kiếm nhanh và lệnh điều phối"
    >
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-line">
        <Search className="w-4 h-4 text-ink-3 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm mã vận đơn, người nhận, biển số, kho..."
          className="flex-1 bg-transparent text-ink placeholder:text-ink-3 focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng tìm kiếm nhanh"
          className="p-1 rounded hover:bg-subtle text-ink-3 hover:text-ink"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
        <div>
          <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-3">
            Thao tác nhanh
          </div>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                onFilterUrgent();
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center gap-2.5 text-[13px] text-ink"
            >
              <AlertTriangle className="w-4 h-4 text-bad-ink" />
              Lọc đơn trễ hẹn và sự cố gấp
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenImport();
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center gap-2.5 text-[13px] text-ink"
            >
              <Upload className="w-4 h-4 text-accent" />
              Nhập bảng vận đơn từ Excel
            </button>
            <button
              type="button"
              onClick={() => {
                onExportXlsx();
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center gap-2.5 text-[13px] text-ink"
            >
              <FileSpreadsheet className="w-4 h-4 text-ok-ink" />
              Xuất toàn bộ ra Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectTab('fleet_hubs');
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center gap-2.5 text-[13px] text-ink"
            >
              <Truck className="w-4 h-4 text-ink-2" />
              Mở Đội xe &amp; Kho trung chuyển
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectTab('timeline');
                onClose();
              }}
              className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center gap-2.5 text-[13px] text-ink"
            >
              <Clock className="w-4 h-4 text-ink-2" />
              Mở Tiến độ theo khung giờ
            </button>
          </div>
        </div>

        <div>
          <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-3">
            Vận đơn ({matchingWaybills.length})
          </div>
          {matchingWaybills.length === 0 ? (
            <p className="px-2.5 py-2 text-[13px] text-ink-3">Không có vận đơn khớp từ khóa.</p>
          ) : (
            <div className="space-y-0.5">
              {matchingWaybills.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    onOpenWaybill(w);
                    onClose();
                  }}
                  className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center justify-between gap-2 text-[13px]"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-ink mr-2">{w.code}</span>
                    <span className="text-ink-2 truncate">{w.receiverName}</span>
                  </div>
                  <span className="text-[11px] font-medium text-ink-3 shrink-0">
                    {STATUS_META[w.status].label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {(matchingDrivers.length > 0 || matchingHubs.length > 0) && (
          <div>
            <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-ink-3">
              Tài xế &amp; Kho
            </div>
            {matchingDrivers.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onSelectTab('fleet_hubs');
                  onClose();
                }}
                className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center justify-between text-[13px]"
              >
                <span className="text-ink">{d.name}</span>
                <span className="font-mono text-[12px] text-ink-3">{d.plate}</span>
              </button>
            ))}
            {matchingHubs.map((h) => (
              <button
                key={h.code}
                type="button"
                onClick={() => {
                  onSelectTab('fleet_hubs');
                  onClose();
                }}
                className="w-full px-2.5 py-2 rounded-md hover:bg-subtle text-left flex items-center justify-between text-[13px]"
              >
                <span className="text-ink">{h.name}</span>
                <span className="font-mono text-[12px] text-ink-3">{h.code}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </OverlaySurface>
  );
}
