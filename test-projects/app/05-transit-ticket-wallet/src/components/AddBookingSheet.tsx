import React, { useState } from 'react';
import { Plus, Ticket } from 'lucide-react';
import { TransitMode, TransitPass } from '../data/transitData';
import { Button, ButtonActionState } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { SegmentedTabs } from './ui/SegmentedTabs';

interface AddBookingSheetProps {
  open: boolean;
  onClose: () => void;
  portalContainer: HTMLElement | null;
  onAddPass: (newPass: TransitPass) => void;
  onRestoreDefaults: () => void;
  showRestoreOption: boolean;
}

const DEFAULT_ROUTE_BY_MODE: Record<TransitMode, string> = {
  metro: 'Bến Thành → Khu Công nghệ cao',
  flight: 'TP.HCM → Đà Nẵng · VJ152',
  rail: 'Ga Sài Gòn → Nha Trang · SNT2',
};

export const AddBookingSheet: React.FC<AddBookingSheetProps> = ({
  open,
  onClose,
  portalContainer,
  onAddPass,
  onRestoreDefaults,
  showRestoreOption,
}) => {
  const [mode, setMode] = useState<TransitMode>('metro');
  const [codeInput, setCodeInput] = useState('');
  const [routeInput, setRouteInput] = useState(DEFAULT_ROUTE_BY_MODE.metro);
  const [submitState, setSubmitState] = useState<ButtonActionState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleModeChange = (nextMode: TransitMode) => {
    setMode(nextMode);
    setRouteInput(DEFAULT_ROUTE_BY_MODE[nextMode]);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (cleaned.length < 4) {
      setErrorMsg('Nhập mã đặt chỗ hoặc số vé từ 4 ký tự.');
      return;
    }
    setErrorMsg('');
    setSubmitState('loading');

    window.setTimeout(() => {
      const id = `custom-${Date.now()}`;
      let created: TransitPass;

      if (mode === 'metro') {
        created = {
          id,
          shortChipLabel: 'Metro mới',
          humanTitle: routeInput.trim() || 'Metro Tuyến 1 · Bến Thành → Khu CNC',
          verdictHeadline: 'Sẵn sàng quét cổng Metro Tuyến 1',
          verdictSubline: 'Tàu đến mỗi 8 phút · Hiệu lực 90 phút khi qua cổng',
          mode: 'metro',
          operator: 'Metro Tuyến 1 TP.HCM',
          vehicleLabel: 'Đoàn tàu Tuyến 1',
          routeCode: 'Tuyến 1',
          originCode: 'Bến Thành',
          originName: 'Tầng ngầm B1 · Cổng C1',
          originTerminal: 'Ga Bến Thành',
          destCode: 'Khu CNC',
          destName: 'Cổng chính Khu CNC',
          destTerminal: 'Ga Khu Công nghệ cao',
          durationLabel: '25 phút',
          dateLabel: 'Hôm nay',
          gateLabel: 'Ke 02',
          gateTitle: 'Đón tàu tại',
          seatLabel: '11 trạm',
          seatTitle: 'Hành trình',
          boardingTime: '14:40',
          boardingTitle: 'Tàu đến',
          departureTime: '14:40',
          arrivalTime: '15:05',
          pnr: cleaned,
          passengerName: 'Vé lượt điện tử · 18.000₫',
          cabinClass: 'Một chiều · Quét mã vào và ra',
          statusText: 'Sẵn sàng',
          statusTone: 'ok',
          cachedAt: 'Vừa lưu vào máy',
          qrPayload: `LOTRINH|METRO|M1|${cleaned}|BT-CNC|18000`,
          milestones: [
            {
              id: 'cm-m1',
              time: '14:35',
              title: 'Quét mã tại cổng vào Ga Bến Thành',
              detail: 'Mở mã QR trước khi tới cổng soát vé tự động',
              status: 'active',
              tag: 'Tiếp theo',
            },
            {
              id: 'cm-m2',
              time: '15:05',
              title: 'Xuống ga Khu Công nghệ cao',
              detail: 'Đi cầu bộ hành sang thẳng cổng chính',
              status: 'upcoming',
              tag: 'Đích đến',
            },
          ],
          tipGroups: [
            {
              id: 'cm-mtip',
              title: 'Lưu ý qua cổng Metro',
              summary: 'Quét mã cả hai đầu',
              items: [
                { label: 'Cổng ra', value: 'Giữ lại mã QR để quét khi rời ga đích' },
              ],
            },
          ],
        };
      } else if (mode === 'rail') {
        created = {
          id,
          shortChipLabel: 'Tàu Nha Trang',
          humanTitle: 'Tàu SNT2 đi Nha Trang',
          verdictHeadline: 'Lên Toa 4 lúc 20:00 · Đường số 2',
          verdictSubline: 'Có mặt tại Ga Sài Gòn trước 19:30 · Đúng lịch',
          mode: 'rail',
          operator: 'Đường sắt Việt Nam',
          vehicleLabel: 'Tàu SNT2',
          routeCode: 'SNT2',
          originCode: 'Sài Gòn',
          originName: 'Ga Sài Gòn · Quận 3',
          originTerminal: 'Đường tàu số 2 · Cổng 1',
          destCode: 'Nha Trang',
          destName: 'Ga Nha Trang',
          destTerminal: 'Đường tàu số 1',
          durationLabel: '7 giờ 50 phút',
          dateLabel: 'T7, 28/12',
          gateLabel: 'Số 02',
          gateTitle: 'Đường tàu',
          seatLabel: 'T4 · G10',
          seatTitle: 'Toa · Giường',
          boardingTime: '20:00',
          boardingTitle: 'Lên tàu',
          departureTime: '20:20',
          arrivalTime: '04:10',
          pnr: cleaned,
          passengerName: 'Nguyễn Hoàng Minh Khuê',
          cabinClass: 'Khoang 4 giường điều hòa · Tầng 1',
          statusText: 'Đúng lịch',
          statusTone: 'ok',
          cachedAt: 'Vừa lưu vào máy',
          qrPayload: `LOTRINH|RAIL|SNT2|${cleaned}|SGO-NTR|COACH04-B10`,
          milestones: [
            {
              id: 'cm-r1',
              time: '20:00',
              title: 'Mở cửa lên Toa 4 · Giường 10',
              detail: 'Xuất trình mã QR và CCCD tại cổng kiểm soát số 1',
              status: 'active',
              tag: 'Sắp tới',
            },
            {
              id: 'cm-r2',
              time: '04:10',
              title: 'Đến Ga Nha Trang',
              detail: 'Trung tâm đường Thái Nguyên, TP. Nha Trang',
              status: 'upcoming',
              tag: 'Dự kiến',
            },
          ],
          tipGroups: [
            {
              id: 'cm-rtip',
              title: 'Giấy tờ & Hành lý',
              summary: 'CCCD gốc hoặc VNeID',
              items: [
                { label: 'Kiểm soát vé', value: 'Mang theo CCCD trùng họ tên trên vé điện tử' },
              ],
            },
          ],
        };
      } else {
        created = {
          id,
          shortChipLabel: 'Bay Đà Nẵng',
          humanTitle: 'Bay đi Đà Nẵng',
          verdictHeadline: 'Ra Cửa 09A trước 08:15',
          verdictSubline: 'Chuyến bay đúng giờ · Đã làm thủ tục trực tuyến',
          mode: 'flight',
          operator: 'Vietjet Air',
          vehicleLabel: 'Airbus A321neo',
          routeCode: 'VJ152',
          originCode: 'SGN',
          originName: 'Tân Sơn Nhất',
          originTerminal: 'Nhà ga T1 · Sảnh A',
          destCode: 'DAD',
          destName: 'Đà Nẵng',
          destTerminal: 'Nhà ga T1 · Cửa đến 2',
          durationLabel: '1 giờ 20 phút',
          dateLabel: 'T7, 28/12',
          gateLabel: '09A',
          gateTitle: 'Cửa lên tàu',
          seatLabel: '08F',
          seatTitle: 'Ghế ngồi',
          boardingTime: '08:15',
          boardingTitle: 'Mở cửa',
          departureTime: '08:50',
          arrivalTime: '10:10',
          pnr: cleaned,
          passengerName: 'Nguyễn Hoàng Minh Khuê',
          cabinClass: 'Phổ thông · Hành lý xách tay 7 kg',
          statusText: 'Đúng giờ',
          statusTone: 'ok',
          cachedAt: 'Vừa lưu vào máy',
          qrPayload: `LOTRINH|FLIGHT|VJ152|${cleaned}|SGN-DAD|GATE09A|SEAT08F`,
          milestones: [
            {
              id: 'cm-f1',
              time: '07:40',
              title: 'Qua cổng soi chiếu an ninh T1',
              detail: 'Đi thẳng vào sảnh A không cần ghé quầy hành lý',
              status: 'done',
              tag: 'Sẵn sàng',
            },
            {
              id: 'cm-f2',
              time: '08:15',
              title: 'Lên máy bay tại Cửa 09A',
              detail: 'Tầng trệt, xe trung chuyển ra sân đỗ',
              status: 'active',
              tag: 'Tiếp theo',
            },
            {
              id: 'cm-f3',
              time: '10:10',
              title: 'Hạ cánh sân bay Đà Nẵng',
              detail: 'Nhà ga nội địa T1 · Cách trung tâm 10 phút đi xe',
              status: 'upcoming',
              tag: 'Dự kiến',
            },
          ],
          tipGroups: [
            {
              id: 'cm-ftip',
              title: 'Lưu ý hành lý xách tay',
              summary: 'Tối đa 7 kg xách tay',
              items: [
                { label: 'Cửa đóng', value: 'Cửa 09A đóng trước giờ bay 15 phút (lúc 08:35)' },
              ],
            },
          ],
        };
      }

      onAddPass(created);
      setSubmitState('success');
      window.setTimeout(() => {
        setSubmitState('idle');
        setCodeInput('');
        onClose();
      }, 600);
    }, 420);
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Thêm vé vào ví"
      subtitle="Lưu vé Metro, máy bay hoặc tàu hỏa để dùng ngoại tuyến"
      placement="bottom-sheet"
      portalContainer={portalContainer}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <SegmentedTabs
          ariaLabel="Chọn loại vé muốn thêm"
          value={mode}
          onChange={handleModeChange}
          items={[
            { value: 'metro', label: 'Metro' },
            { value: 'flight', label: 'Máy bay' },
            { value: 'rail', label: 'Tàu hỏa' },
          ]}
        />

        <div>
          <label
            htmlFor="booking-code-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Mã đặt chỗ hoặc số vé
          </label>
          <input
            id="booking-code-input"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={mode === 'metro' ? 'Ví dụ: M18824' : mode === 'flight' ? 'Ví dụ: VJ94K2' : 'Ví dụ: DS619A'}
            maxLength={10}
            className="w-full h-11 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-canvas border border-line-strong text-base font-mono font-semibold uppercase tracking-[0.06em] text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {errorMsg && (
            <p className="mt-1.5 text-[12.5px] font-medium text-status-bad leading-[1.4]">
              {errorMsg}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="route-name-input"
            className="block text-[13px] font-semibold text-ink leading-[1.4] mb-1.5"
          >
            Tuyến đi dự kiến
          </label>
          <input
            id="route-name-input"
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
            loadingLabel="Đang tải vé..."
            successLabel="Đã thêm vào ví"
          >
            Lưu vé vào ví
          </Button>

          {showRestoreOption && (
            <Button
              type="button"
              variant="secondary"
              fullWidth
              icon={<Ticket className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
              onClick={() => {
                onRestoreDefaults();
                onClose();
              }}
            >
              Khôi phục 3 vé mẫu
            </Button>
          )}
        </div>
      </form>
    </OverlaySurface>
  );
};
