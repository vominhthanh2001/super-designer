import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  PhoneCall,
  Plus,
  Truck,
  X,
} from 'lucide-react';
import { DriverVehicle, IncidentSeverity, Waybill, WaybillStatus } from '../types';
import { STATUS_META, formatDelay, formatKg, formatPhone, formatVnd } from '../utils/format';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface, useRetainedValue } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { StatusBadge } from './ui/StatusBadge';

export type DrawerTab = 'journey' | 'contacts' | 'update';

interface WaybillDrawerProps {
  waybill: Waybill | null;
  initialTab?: DrawerTab;
  drivers: DriverVehicle[];
  driverMap: Map<string, DriverVehicle>;
  onClose: () => void;
  onUpdateWaybill: (
    id: string,
    patch: {
      status: WaybillStatus;
      driverId: string | null;
      etaTime: string;
      codReconciled: boolean;
      dispatchNote: string;
    },
  ) => void;
  onAddIncident: (
    id: string,
    payload: { category: string; severity: IncidentSeverity; summary: string },
  ) => void;
  onToggleIncidentResolved: (waybillId: string, incidentId: string) => void;
  readOnly: boolean;
}

export function WaybillDrawer({
  waybill,
  initialTab = 'journey',
  drivers,
  driverMap,
  onClose,
  onUpdateWaybill,
  onAddIncident,
  onToggleIncidentResolved,
  readOnly,
}: WaybillDrawerProps) {
  const display = useRetainedValue(waybill);
  const [tab, setTab] = useState<DrawerTab>(initialTab);
  const [status, setStatus] = useState<WaybillStatus>('in_transit');
  const [driverId, setDriverId] = useState<string>('unassigned');
  const [etaTime, setEtaTime] = useState('17:00');
  const [codReconciled, setCodReconciled] = useState(false);
  const [dispatchNote, setDispatchNote] = useState('');
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');

  const [incCategory, setIncCategory] = useState('Khách không nghe máy');
  const [incSeverity, setIncSeverity] = useState<IncidentSeverity>('medium');
  const [incSummary, setIncSummary] = useState('');
  const [incError, setIncError] = useState('');

  useEffect(() => {
    if (waybill) {
      setTab(initialTab);
      setStatus(waybill.status);
      setDriverId(waybill.driverId ?? 'unassigned');
      setEtaTime(waybill.etaTime);
      setCodReconciled(waybill.codReconciled);
      setDispatchNote(waybill.dispatchNote);
      setSaveState('idle');
      setIncError('');
    }
  }, [waybill, initialTab]);

  if (!display) return null;

  const assignedDriver = display.driverId ? driverMap.get(display.driverId) : undefined;
  const openIncidents = display.incidents.filter((i) => !i.resolved).length;

  const handleSave = () => {
    if (readOnly) return;
    setSaveState('loading');
    window.setTimeout(() => {
      onUpdateWaybill(display.id, {
        status,
        driverId: driverId === 'unassigned' ? null : driverId,
        etaTime,
        codReconciled,
        dispatchNote: dispatchNote.trim(),
      });
      setSaveState('success');
      window.setTimeout(() => setSaveState('idle'), 1200);
    }, 320);
  };

  const handleSubmitIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    if (incSummary.trim().length < 6) {
      setIncError('Vui lòng mô tả sự cố tối thiểu 6 ký tự.');
      return;
    }
    setIncError('');
    onAddIncident(display.id, {
      category: incCategory,
      severity: incSeverity,
      summary: incSummary.trim(),
    });
    setIncSummary('');
  };

  return (
    <OverlaySurface
      open={Boolean(waybill)}
      onClose={onClose}
      placement="drawer-right"
      maxWidthClass="max-w-[540px]"
      ariaLabel={`Chi tiết vận đơn ${display.code}`}
    >
      {/* Header */}
      <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-line bg-surface shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <CopyableValue
                value={display.code}
                label="mã vận đơn"
                mono
                className="text-[16px] font-bold text-ink"
              />
              <StatusBadge status={display.status} />
            </div>
            <p className="text-[13px] text-ink-2 mt-1 leading-[1.45]">
              {display.routeLabel} · <span className="font-mono text-[12px]">{display.hubCode}</span> ·{' '}
              <span className="tabular-nums">
                {formatKg(display.weightKg)} ({display.packages} kiện)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết vận đơn"
            className="h-11 w-11 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md border border-line bg-surface hover:bg-subtle text-ink-2 hover:text-ink shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3">
          <SegmentedTabs<DrawerTab>
            ariaLabel="Mục thông tin vận đơn"
            value={tab}
            onChange={setTab}
            className="w-full"
            options={[
              { value: 'journey', label: 'Hành trình', count: display.trackingHistory.length },
              { value: 'contacts', label: 'Liên hệ & Sự cố', count: openIncidents > 0 ? openIncidents : undefined },
              { value: 'update', label: 'Cập nhật' },
            ]}
          />
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
        {tab === 'journey' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-line text-[13px]">
              <div>
                <div className="text-[11px] uppercase tracking-[0.04em] text-ink-3 font-medium">
                  Hạn giao dự kiến
                </div>
                <div className="mt-0.5 font-semibold tabular-nums text-ink">
                  {display.etaTime} · {display.etaDate}
                </div>
                {display.delayMinutes > 0 && (
                  <div className="text-[12px] text-bad-ink font-medium tabular-nums">
                    {formatDelay(display.delayMinutes)}
                  </div>
                )}
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.04em] text-ink-3 font-medium">
                  Tài xế phụ trách
                </div>
                {assignedDriver ? (
                  <>
                    <div className="mt-0.5 font-semibold text-ink">{assignedDriver.name}</div>
                    <div className="text-[12px] font-mono tabular-nums text-ink-3">
                      {assignedDriver.plate} · {assignedDriver.vehicleType}
                    </div>
                  </>
                ) : (
                  <div className="mt-0.5 font-semibold text-accent">Chưa gán tài xế</div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-ink-2 mb-3">
                Lịch sử hành trình từng chặng
              </h3>
              <ol className="relative ml-2 border-l border-line-strong space-y-4 pl-5">
                {[...display.trackingHistory].reverse().map((leg, i) => {
                  const dotColor =
                    leg.kind === 'incident'
                      ? 'bg-bad-ink'
                      : leg.kind === 'delay'
                        ? 'bg-warn-ink'
                        : leg.kind === 'deliver'
                          ? 'bg-ok-ink'
                          : i === 0
                            ? 'bg-accent'
                            : 'bg-ink-3';
                  return (
                    <li key={leg.id} className="relative">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${dotColor} ring-4 ring-surface absolute -left-[25px] top-1.5`}
                        aria-hidden="true"
                      />
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[13px] font-semibold text-ink leading-[1.4]">
                          {leg.location}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-ink-3 shrink-0">
                          {leg.timestamp}
                        </span>
                      </div>
                      <p className="text-[13px] text-ink-2 mt-0.5 leading-[1.45]">{leg.note}</p>
                      <p className="text-[12px] text-ink-3 mt-0.5 leading-[1.4]">
                        {leg.hubCode} · {leg.actor}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}

        {tab === 'contacts' && (
          <div className="space-y-5">
            {/* Receiver & Sender */}
            <div className="space-y-3 pb-4 border-b border-line">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-ink-3">
                  Người nhận
                </div>
                <div className="text-[14px] font-semibold text-ink mt-0.5">{display.receiverName}</div>
                <div className="flex items-center gap-3 mt-1 text-[13px] text-ink-2">
                  <CopyableValue
                    value={display.receiverPhone}
                    label="SĐT người nhận"
                    mono
                  >
                    {formatPhone(display.receiverPhone)}
                  </CopyableValue>
                  <a
                    href={`tel:${display.receiverPhone}`}
                    className="inline-flex items-center gap-1 text-accent font-medium text-[12px] hover:underline"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Gọi ngay
                  </a>
                </div>
                <div className="flex items-start gap-1.5 mt-1 text-[13px] text-ink-2 leading-[1.45]">
                  <MapPin className="w-3.5 h-3.5 text-ink-3 shrink-0 mt-1" />
                  <CopyableValue value={display.receiverAddress} label="địa chỉ nhận" />
                </div>
              </div>

              <div className="pt-3 border-t border-line/70">
                <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-ink-3">
                  Người gửi
                </div>
                <div className="text-[13px] font-medium text-ink mt-0.5">{display.senderName}</div>
                <div className="text-[12px] text-ink-2 mt-0.5">
                  <CopyableValue value={display.senderPhone} label="SĐT người gửi" mono>
                    {formatPhone(display.senderPhone)}
                  </CopyableValue>{' '}
                  · {display.senderAddress}
                </div>
              </div>
            </div>

            {/* Fee & COD Breakdown */}
            <div className="pb-4 border-b border-line">
              <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-ink-3 mb-2">
                Cước vận chuyển &amp; Thu hộ COD
              </div>
              <dl className="space-y-1.5 text-[13px] tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-ink-2">Cước vận chuyển chính</dt>
                  <dd className="font-medium text-ink">{formatVnd(display.shippingFee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-2">Phụ phí nâng hạ / bảo ôn</dt>
                  <dd className="font-medium text-ink">{formatVnd(display.extraFee)}</dd>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-line/70">
                  <dt className="font-medium text-ink">Tiền thu hộ COD</dt>
                  <dd className="font-semibold text-ink">
                    {formatVnd(display.codAmount)}{' '}
                    <span className="text-[12px] font-normal text-ink-3">
                      ({display.codAmount === 0 ? 'Trả trước' : display.codReconciled ? 'Đã đối soát' : 'Chờ đối soát'})
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Incident Reports */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-ink-2">
                  Biên bản sự cố ({display.incidents.length})
                </h3>
              </div>

              {display.incidents.length === 0 ? (
                <p className="text-[13px] text-ink-3 pb-3">Chưa có biên bản sự cố nào cho vận đơn này.</p>
              ) : (
                <div className="space-y-2.5 mb-4">
                  {display.incidents.map((inc) => (
                    <div
                      key={inc.id}
                      className={`p-3 rounded-md border ${
                        inc.resolved ? 'border-line bg-subtle/50' : 'border-bad-line bg-bad-bg/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <AlertTriangle
                            className={`w-3.5 h-3.5 shrink-0 ${inc.resolved ? 'text-ok-ink' : 'text-bad-ink'}`}
                          />
                          <span className="font-mono text-[11px] font-semibold text-ink">{inc.code}</span>
                          <span className="text-[12px] font-semibold text-ink truncate">{inc.category}</span>
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-ink-3 shrink-0">
                          {inc.reportedAt}
                        </span>
                      </div>
                      <p className="text-[13px] text-ink-2 mt-1.5 leading-[1.45]">{inc.summary}</p>
                      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-line/60">
                        <span className="text-[12px] text-ink-3">Lập bởi: {inc.reporter}</span>
                        <button
                          type="button"
                          disabled={readOnly}
                          onClick={() => onToggleIncidentResolved(display.id, inc.id)}
                          className="text-[12px] font-semibold text-accent hover:underline disabled:opacity-50 inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {inc.resolved ? 'Mở lại sự cố' : 'Đánh dấu đã xử lý'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!readOnly && (
                <form onSubmit={handleSubmitIncident} className="space-y-2.5 pt-3 border-t border-line">
                  <div className="text-[12px] font-semibold text-ink">Lập biên bản sự cố mới</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Combobox
                      ariaLabel="Phân loại sự cố"
                      value={incCategory}
                      onChange={setIncCategory}
                      options={[
                        { value: 'Khách không nghe máy', label: 'Khách không nghe máy' },
                        { value: 'Hư hại bao bì', label: 'Hư hại bao bì' },
                        { value: 'Ùn tắc tuyến chính', label: 'Ùn tắc tuyến chính' },
                        { value: 'Sai địa chỉ', label: 'Sai địa chỉ' },
                        { value: 'Trễ tiến độ', label: 'Trễ tiến độ' },
                      ]}
                      className="w-full"
                    />
                    <Combobox
                      ariaLabel="Mức độ sự cố"
                      value={incSeverity}
                      onChange={(v) => setIncSeverity(v as IncidentSeverity)}
                      options={[
                        { value: 'high', label: 'Nghiêm trọng (Cao)' },
                        { value: 'medium', label: 'Trung bình' },
                        { value: 'low', label: 'Nhẹ' },
                      ]}
                      className="w-full"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={incSummary}
                    onChange={(e) => setIncSummary(e.target.value)}
                    placeholder="Ghi rõ hiện trạng, số kiện ảnh hưởng và hướng xử lý..."
                    className="w-full rounded-md border border-line bg-surface px-3 py-2 text-ink placeholder:text-ink-3 leading-[1.45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                  />
                  {incError && <p className="text-[12px] text-bad-ink">{incError}</p>}
                  <Button type="submit" variant="secondary" icon={<Plus className="w-3.5 h-3.5" />}>
                    Thêm biên bản
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}

        {tab === 'update' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-ink mb-1.5">
                Trạng thái vận đơn
              </label>
              <Combobox
                ariaLabel="Cập nhật trạng thái vận đơn"
                value={status}
                disabled={readOnly}
                onChange={(v) => setStatus(v as WaybillStatus)}
                options={(Object.keys(STATUS_META) as WaybillStatus[]).map((k) => ({
                  value: k,
                  label: STATUS_META[k].label,
                }))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-ink mb-1.5">
                Điều chuyển tài xế &amp; xe
              </label>
              <Combobox
                ariaLabel="Điều chuyển tài xế"
                value={driverId}
                disabled={readOnly}
                onChange={setDriverId}
                options={[
                  { value: 'unassigned', label: 'Chưa gán tài xế' },
                  ...drivers.map((d) => ({
                    value: d.id,
                    label: `${d.name} · ${d.plate}`,
                    meta: d.hubCode,
                  })),
                ]}
                className="w-full"
              />
            </div>

            <div>
              <label
                htmlFor="drawer-eta-input"
                className="block text-[12px] font-semibold text-ink mb-1.5"
              >
                Hạn giao dự kiến (HH:mm)
              </label>
              <input
                id="drawer-eta-input"
                type="time"
                disabled={readOnly}
                value={etaTime}
                onChange={(e) => setEtaTime(e.target.value)}
                className="w-full h-11 sm:h-9 px-3 rounded-md border border-line bg-surface text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:bg-subtle"
              />
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer py-1">
              <input
                type="checkbox"
                disabled={readOnly || display.codAmount === 0}
                checked={codReconciled}
                onChange={(e) => setCodReconciled(e.target.checked)}
                className="w-4 h-4 accent-[#B93815] rounded"
              />
              <span className="text-[13px] text-ink font-medium">
                Đã đối soát tiền thu hộ COD ({formatVnd(display.codAmount)})
              </span>
            </label>

            <div>
              <label
                htmlFor="drawer-note-input"
                className="block text-[12px] font-semibold text-ink mb-1.5"
              >
                Ghi chú điều phối
              </label>
              <textarea
                id="drawer-note-input"
                rows={3}
                disabled={readOnly}
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
                className="w-full rounded-md border border-line bg-surface px-3 py-2 text-ink leading-[1.45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:bg-subtle"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 sm:px-5 py-3 border-t border-line bg-surface safe-bottom flex items-center justify-between gap-2 shrink-0">
        {assignedDriver ? (
          <a
            href={`tel:${assignedDriver.phone}`}
            className="inline-flex items-center gap-1.5 h-11 sm:h-9 px-3 rounded-md border border-line bg-surface hover:bg-subtle text-[13px] font-medium text-ink leading-[1.45] transition-colors whitespace-nowrap"
          >
            <Truck className="w-3.5 h-3.5 text-ink-2" />
            Gọi tài xế
          </a>
        ) : (
          <span className="text-[12px] text-ink-3">Chưa có tài xế nhận chuyến</span>
        )}
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
          {tab === 'update' ? (
            <Button
              variant="primary"
              disabled={readOnly}
              actionState={saveState}
              onClick={handleSave}
            >
              Lưu thay đổi
            </Button>
          ) : (
            <Button variant="primary" disabled={readOnly} onClick={() => setTab('update')}>
              Cập nhật đơn
            </Button>
          )}
        </div>
      </div>
    </OverlaySurface>
  );
}
