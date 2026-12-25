import { useState } from 'react';
import { Truck, X } from 'lucide-react';
import { DriverVehicle, WaybillStatus } from '../types';
import { STATUS_META } from '../utils/format';
import { Button } from './ui/Button';
import { Combobox } from './ui/Combobox';
import { OverlaySurface } from './ui/OverlaySurface';

interface BulkAssignModalProps {
  open: boolean;
  count: number;
  drivers: DriverVehicle[];
  onClose: () => void;
  onConfirm: (driverId: string, nextStatus: WaybillStatus | 'keep') => void;
}

export function BulkAssignModal({ open, count, drivers, onClose, onConfirm }: BulkAssignModalProps) {
  const [driverId, setDriverId] = useState(drivers[0]?.id ?? '');
  const [nextStatus, setNextStatus] = useState<string>('keep');

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      placement="modal-center"
      maxWidthClass="max-w-md"
      ariaLabel="Gán chuyến hàng loạt"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-accent" />
          <h2 className="text-[15px] font-semibold text-ink">
            Gán chuyến cho {count} vận đơn
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="h-11 w-11 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md border border-line hover:bg-subtle text-ink-2"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div>
          <label className="block text-[12px] font-semibold text-ink mb-1.5">
            Chọn tài xế &amp; xe phụ trách
          </label>
          <Combobox
            ariaLabel="Chọn tài xế gán chuyến"
            value={driverId}
            onChange={setDriverId}
            className="w-full"
            options={drivers.map((d) => ({
              value: d.id,
              label: `${d.name} · ${d.plate}`,
              meta: d.hubCode,
            }))}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-ink mb-1.5">
            Cập nhật trạng thái đồng thời
          </label>
          <Combobox
            ariaLabel="Cập nhật trạng thái hàng loạt"
            value={nextStatus}
            onChange={setNextStatus}
            className="w-full"
            options={[
              { value: 'keep', label: 'Giữ nguyên trạng thái hiện tại' },
              ...(Object.keys(STATUS_META) as WaybillStatus[]).map((k) => ({
                value: k,
                label: STATUS_META[k].label,
              })),
            ]}
          />
        </div>
      </div>

      <div className="px-4 sm:px-5 py-3 border-t border-line bg-surface safe-bottom flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Hủy
        </Button>
        <Button
          variant="primary"
          disabled={!driverId}
          onClick={() => {
            onConfirm(driverId, nextStatus as WaybillStatus | 'keep');
            onClose();
          }}
        >
          Xác nhận gán chuyến
        </Button>
      </div>
    </OverlaySurface>
  );
}
