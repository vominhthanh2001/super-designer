import React, { useState } from 'react';
import { Plus, Ticket } from 'lucide-react';
import { Button, ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { TransitPass } from '../data/transitData';

interface AddBookingSheetProps {
  open: boolean;
  onClose: () => void;
  portalContainer: HTMLElement | null;
  onAddPass: (newPass: TransitPass) => void;
  onRestoreDefaults: () => void;
  showRestoreOption: boolean;
}

export const AddBookingSheet: React.FC<AddBookingSheetProps> = ({
  open,
  onClose,
  portalContainer,
  onAddPass,
  onRestoreDefaults,
  showRestoreOption,
}) => {
  const [pnrInput, setPnrInput] = useState('');
  const [routeInput, setRouteInput] = useState('VJ152 · SGN → DAD');
  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pnrInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      setErrorMsg('Nhập mã đặt chỗ tối thiểu 4 ký tự.');
      return;
    }
    setErrorMsg('');
    setSubmitState('loading');

    window.setTimeout(() => {
      const code = routeInput.split('·')[0].trim() || 'VJ152';
      const created: TransitPass = {
        id: `custom-${Date.now()}`,
        selectorLabel: `SGN → DAD · ${code}`,
        mode: 'flight',
        operator: 'Vietjet Air',
        vehicleLabel: 'Airbus A321neo',
        routeCode: code,
        originCode: 'SGN',
        originName: 'Tân Sơn Nhất',
        originTerminal: 'Nhà ga T1 · Sảnh A',
        destCode: 'DAD',
        destName: 'Đà Nẵng',
        destTerminal: 'Nhà ga T1 · Cửa đến 2',
        durationLabel: '01g 20p',
        dateLabel: 'T7, 28/12',
        gateLabel: '09A',
        gateTitle: 'Cửa ra tàu',
        seatLabel: '08F',
        seatTitle: 'Ghế ngồi',
        boardingTime: '08:15',
        boardingTitle: 'Lên tàu',
        departureTime: '08:50',
        arrivalTime: '10:10',
        pnr: cleaned,
        passengerName: 'NGUYỄN HOÀNG MINH KHUÊ',
        cabinClass: 'Eco · Đã làm thủ tục trực tuyến',
        statusText: 'Đúng giờ · Cửa 09A',
        statusTone: 'ok',
        cachedAt: 'Vừa đồng bộ vào máy',
        qrPayload: `LOTRINH|FLIGHT|${code}|${cleaned}|SGN-DAD|GATE09A|SEAT08F`,
        milestones: [
          {
            id: 'cm1',
            time: '07:40',
            title: 'Soi chiếu an ninh T1',
            detail: 'Lối kiểm tra sảnh A · Ưu tiên hành lý xách tay',
            status: 'done',
            tag: 'Sẵn sàng',
          },
          {
            id: 'cm2',
            time: '08:15',
            title: 'Mở cửa 09A',
            detail: 'Cổng lên máy bay tầng trệt, xe buýt ra sân đỗ',
            status: 'active',
            tag: 'Sắp mở',
          },
          {
            id: 'cm3',
            time: '08:50',
            title: 'Cất cánh Tân Sơn Nhất',
            detail: 'Chuyến bay đúng lịch trình',
            status: 'upcoming',
            tag: 'Đúng giờ',
          },
          {
            id: 'cm4',
            time: '10:10',
            title: 'Hạ cánh Đà Nẵng T1',
            detail: 'Băng chuyền hành lý số 02',
            status: 'upcoming',
            tag: 'Dự kiến',
          },
        ],
        tipGroups: [
          {
            id: 'custom-bag',
            title: 'Lưu ý hành lý xách tay',
            summary: '7 kg xách tay tiêu chuẩn',
            items: [
              { label: 'Xách tay', value: '01 kiện tối đa 7 kg, kích thước 56 × 36 × 23 cm' },
              { label: 'Cửa đóng', value: 'Cửa 09A đóng 15 phút trước giờ khởi hành (08:35)' },
            ],
          },
        ],
      };
      onAddPass(created);
      setSubmitState('success');
      window.setTimeout(() => {
        setSubmitState('idle');
        setPnrInput('');
        onClose();
      }, 650);
    }, 450);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Thêm mã đặt chỗ"
      subtitle="Đồng bộ vé máy bay, Metro hoặc Đường sắt"
      placement="bottom-sheet"
      portalContainer={portalContainer}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="pnr-code-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Mã đặt chỗ (PNR / Số vé)
          </label>
          <input
            id="pnr-code-input"
            type="text"
            value={pnrInput}
            onChange={(e) => {
              setPnrInput(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Ví dụ: VJ94K2"
            maxLength={10}
            className="w-full h-11 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-canvas border border-line-strong text-base font-mono font-semibold uppercase tracking-[0.06em] text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {errorMsg && (
            <p className="mt-1.5 text-[12.5px] font-medium text-status-bad leading-[1.4]">
              {errorMsg}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="route-code-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Chặng dự kiến
          </label>
          <input
            id="route-code-input"
            type="text"
            value={routeInput}
            onChange={(e) => setRouteInput(e.target.value)}
            className="w-full h-11 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-canvas border border-line-strong text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="pt-1 space-y-2.5">
          <Button
            type="submit"
            variant="accent"
            fullWidth
            icon={<Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
            actionState={submitState}
            loadingLabel="Đang tải thẻ..."
            successLabel="Đã thêm vào ví"
          >
            Lưu vào ví hành trình
          </Button>

          {showRestoreOption && (
            <Button
              type="button"
              variant="secondary"
              fullWidth
              icon={<Ticket className="w-4 h-4" strokeWidth={1.45} aria-hidden="true" />}
              onClick={() => {
                onRestoreDefaults();
                onClose();
              }}
            >
              Khôi phục 3 vé mẫu (VN245 · M1 · SE2)
            </Button>
          )}
        </div>
      </form>
    </OverlaySurface>
  );
};
