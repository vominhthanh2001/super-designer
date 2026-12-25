export type TransitMode = 'flight' | 'metro' | 'rail';

export type WalletNetworkState = 'online' | 'loading' | 'empty' | 'offline';

export type TabKey = 'journey' | 'metro' | 'history' | 'wallet';

export interface JourneyMilestone {
  id: string;
  time: string;
  title: string;
  detail: string;
  status: 'done' | 'active' | 'upcoming';
  tag: string;
}

export interface JourneyTipGroup {
  id: string;
  title: string;
  summary: string;
  items: { label: string; value: string }[];
}

export interface TransitPass {
  id: string;
  selectorLabel: string;
  mode: TransitMode;
  operator: string;
  vehicleLabel: string;
  routeCode: string;
  originCode: string;
  originName: string;
  originTerminal: string;
  destCode: string;
  destName: string;
  destTerminal: string;
  durationLabel: string;
  dateLabel: string;
  gateLabel: string;
  gateTitle: string;
  seatLabel: string;
  seatTitle: string;
  boardingTime: string;
  boardingTitle: string;
  departureTime: string;
  arrivalTime: string;
  pnr: string;
  passengerName: string;
  cabinClass: string;
  statusText: string;
  statusTone: 'ok' | 'warn' | 'neutral';
  cachedAt: string;
  qrPayload: string;
  milestones: JourneyMilestone[];
  tipGroups: JourneyTipGroup[];
}

export interface MetroStation {
  id: string;
  index: number;
  code: string;
  name: string;
  km: number;
  type: 'underground' | 'elevated';
  transfer?: string;
}

export interface PastTrip {
  id: string;
  mode: TransitMode;
  routeTitle: string;
  code: string;
  operator: string;
  date: string;
  pnr: string;
  distanceKm: number;
  fareVnd: number;
  durationLabel: string;
  receiptNote: string;
}

export const INITIAL_PASSES: TransitPass[] = [
  {
    id: 'vn245',
    selectorLabel: 'SGN → HAN · VN245',
    mode: 'flight',
    operator: 'Vietnam Airlines',
    vehicleLabel: 'Airbus A350-900',
    routeCode: 'VN245',
    originCode: 'SGN',
    originName: 'Tân Sơn Nhất',
    originTerminal: 'Nhà ga T1 · Sảnh E',
    destCode: 'HAN',
    destName: 'Nội Bài',
    destTerminal: 'Nhà ga T1 · Cửa đến B',
    durationLabel: '02g 10p',
    dateLabel: 'T6, 27/12',
    gateLabel: '14B',
    gateTitle: 'Cửa ra tàu',
    seatLabel: '12A',
    seatTitle: 'Ghế ngồi',
    boardingTime: '14:25',
    boardingTitle: 'Lên tàu',
    departureTime: '15:00',
    arrivalTime: '17:10',
    pnr: 'VN84K9',
    passengerName: 'NGUYỄN HOÀNG MINH KHUÊ',
    cabinClass: 'Phổ thông Linh hoạt · Nhóm 2',
    statusText: 'Đúng giờ · Cửa 14B',
    statusTone: 'ok',
    cachedAt: 'Lưu bộ nhớ máy lúc 13:52',
    qrPayload: 'LOTRINH|FLIGHT|VN245|VN84K9|SGN-HAN|GATE14B|SEAT12A|20261227',
    milestones: [
      {
        id: 'm1',
        time: '13:10',
        title: 'Làm thủ tục quầy E',
        detail: 'Quầy E04–E12, khu gửi hành lý nội địa T1',
        status: 'done',
        tag: 'Đã xong',
      },
      {
        id: 'm2',
        time: '13:45',
        title: 'Soi chiếu an ninh',
        detail: 'Làn ưu tiên cổng B · Lưu lượng ổn định 6 phút',
        status: 'done',
        tag: 'Đã xong',
      },
      {
        id: 'm3',
        time: '14:25',
        title: 'Mở cửa 14B',
        detail: 'Mời lên tàu theo thứ tự Nhóm 1–2, tầng 2 cánh Đông',
        status: 'active',
        tag: 'Sắp mở',
      },
      {
        id: 'm4',
        time: '15:00',
        title: 'Cất cánh Tân Sơn Nhất',
        detail: 'Đường băng 25R · Thời tiết quang, gió Đông Nam 8 kt',
        status: 'upcoming',
        tag: 'Đúng giờ',
      },
      {
        id: 'm5',
        time: '17:10',
        title: 'Hạ cánh Nội Bài T1',
        detail: 'Băng chuyền hành lý số 04 · Xe buýt 86 tại cột 12',
        status: 'upcoming',
        tag: 'Dự kiến',
      },
    ],
    tipGroups: [
      {
        id: 'baggage',
        title: 'Hành lý & Lưu ý nhà ga T1',
        summary: '12 kg xách tay · 23 kg ký gửi',
        items: [
          { label: 'Xách tay', value: '01 kiện ≤ 12 kg (56 × 36 × 23 cm) + 01 túi nhỏ' },
          { label: 'Ký gửi', value: '01 kiện 23 kg · Mã thẻ VN-0738-4920' },
          { label: 'Di chuyển', value: 'Từ cổng soi chiếu B đến Cửa 14B mất 7 phút đi bộ' },
        ],
      },
      {
        id: 'terminal',
        title: 'Điểm đón tại Nội Bài T1',
        summary: 'Sảnh B · Tầng 1',
        items: [
          { label: 'Băng chuyền', value: 'Băng chuyền số 04 (cập nhật tự động khi hạ cánh)' },
          { label: 'Tuyến buýt 86', value: 'Khởi hành mỗi 25 phút · 45.000₫/lượt vào Ga Hà Nội' },
        ],
      },
    ],
  },
  {
    id: 'metro-m1',
    selectorLabel: 'Metro Tuyến 1 · Bến Thành',
    mode: 'metro',
    operator: 'HURC1 · Metro TP.HCM',
    vehicleLabel: 'Đoàn tàu 07 · 3 toa',
    routeCode: 'M1-07',
    originCode: 'BTH',
    originName: 'Ga Bến Thành',
    originTerminal: 'Tầng ngầm B1 · Cổng C2',
    destCode: 'TDI',
    destName: 'Ga Thảo Điền',
    destTerminal: 'Tầng trên cao · Cửa Bắc',
    durationLabel: '00g 14p',
    dateLabel: 'Hôm nay',
    gateLabel: 'Ke 02',
    gateTitle: 'Ke ga đi',
    seatLabel: 'Toa 02',
    seatTitle: 'Toa giữa',
    boardingTime: '14:32',
    boardingTitle: 'Tàu đến',
    departureTime: '14:32',
    arrivalTime: '14:46',
    pnr: 'M19042',
    passengerName: 'VÉ LƯỢT NFC · 12.000₫',
    cabinClass: 'Tuyến 1 · 5 trạm · Một chiều',
    statusText: 'Ổn định · 8 phút/chuyến',
    statusTone: 'ok',
    cachedAt: 'Đồng bộ thẻ NFC lúc 14:20',
    qrPayload: 'LOTRINH|METRO|M1-07|M19042|BTH-TDI|FARE12000|20261227',
    milestones: [
      {
        id: 'mm1',
        time: '14:26',
        title: 'Quẹt mã vào cổng B1',
        detail: 'Cổng soát vé tự động số 04, lối vào Lê Lợi',
        status: 'done',
        tag: 'Đã vào',
      },
      {
        id: 'mm2',
        time: '14:32',
        title: 'Đoàn tàu M1-07 rời Bến Thành',
        detail: 'Ke ga 02 hướng Suối Tiên · Mở cửa bên phải',
        status: 'active',
        tag: 'Đang vào ga',
      },
      {
        id: 'mm3',
        time: '14:39',
        title: 'Qua ga Ba Son & Văn Thánh',
        detail: 'Chuyển từ đoạn hầm ngầm lên cầu cạn sông Sài Gòn',
        status: 'upcoming',
        tag: '3 trạm',
      },
      {
        id: 'mm4',
        time: '14:46',
        title: 'Đến ga Thảo Điền',
        detail: 'Xuống cửa Bắc nối cầu bộ hành Xa lộ Hà Nội',
        status: 'upcoming',
        tag: 'Đích đến',
      },
    ],
    tipGroups: [
      {
        id: 'metro-gate',
        title: 'Quy định quẹt mã & Kết nối buýt',
        summary: 'Hiệu lực 90 phút từ lúc qua cổng',
        items: [
          { label: 'Quẹt cổng ra', value: 'Giữ nguyên mã QR hoặc chạm NFC tại cổng ra Thảo Điền' },
          { label: 'Buýt kết nối', value: 'Tuyến buýt điện 155 & 156 đỗ ngay chân cầu bộ hành' },
          { label: 'Hành lý', value: 'Không mang hành lý vượt quá 60 × 40 × 30 cm giờ cao điểm' },
        ],
      },
    ],
  },
  {
    id: 'se2-rail',
    selectorLabel: 'SE2 · Sài Gòn → Huế',
    mode: 'rail',
    operator: 'Đường sắt Việt Nam',
    vehicleLabel: 'Tàu Thống Nhất SE2',
    routeCode: 'SE2',
    originCode: 'SGO',
    originName: 'Ga Sài Gòn',
    originTerminal: 'Đường số 03 · Cổng 1',
    destCode: 'HUE',
    destName: 'Ga Huế',
    destTerminal: 'Đường số 01 · Bùi Thị Xuân',
    durationLabel: '18g 40p',
    dateLabel: 'CN, 29/12',
    gateLabel: 'Đg 03',
    gateTitle: 'Đường tàu',
    seatLabel: 'T06-18',
    seatTitle: 'Toa · Giường',
    boardingTime: '20:15',
    boardingTitle: 'Lên tàu',
    departureTime: '20:35',
    arrivalTime: '15:15',
    pnr: 'DS482P',
    passengerName: 'NGUYỄN HOÀNG MINH KHUÊ',
    cabinClass: 'Khoang 4 giường điều hòa · Tầng 1',
    statusText: 'Xác nhận chỗ · Đúng lịch',
    statusTone: 'warn',
    cachedAt: 'Lưu vé điện tử lúc 11:05',
    qrPayload: 'LOTRINH|RAIL|SE2|DS482P|SGO-HUE|COACH06-B18|20261229',
    milestones: [
      {
        id: 'mr1',
        time: '19:50',
        title: 'Có mặt tại Ga Sài Gòn',
        detail: 'Kiểm tra thẻ lên tàu & căn cước tại cổng kiểm soát số 1',
        status: 'upcoming',
        tag: 'Trước 45p',
      },
      {
        id: 'mr2',
        time: '20:15',
        title: 'Mở cửa lên Toa 06',
        detail: 'Khoang 5, giường 18 tầng 1 · Cửa lên giữa ke ga số 3',
        status: 'active',
        tag: 'Chuẩn bị',
      },
      {
        id: 'mr3',
        time: '20:35',
        title: 'Tàu SE2 rời Ga Sài Gòn',
        detail: 'Dừng Biên Hòa, Bình Thuận, Nha Trang, Đà Nẵng',
        status: 'upcoming',
        tag: 'Khởi hành',
      },
      {
        id: 'mr4',
        time: '12:40',
        title: 'Qua đèo Hải Vân',
        detail: 'Đoạn ven vịnh Lăng Cô · Đổi đầu máy tại Ga Đà Nẵng',
        status: 'upcoming',
        tag: 'Ngày +1',
      },
      {
        id: 'mr5',
        time: '15:15',
        title: 'Đến Ga Huế',
        detail: 'Đường số 01 · 02 Bùi Thị Xuân, TP. Huế',
        status: 'upcoming',
        tag: 'Dự kiến',
      },
    ],
    tipGroups: [
      {
        id: 'rail-tips',
        title: 'Quy định toa giường & Hành lý ĐSVN',
        summary: '20 kg miễn cước · Ổ cắm 220V',
        items: [
          { label: 'Hành lý', value: 'Tối đa 20 kg xếp gọn gầm giường tầng 1' },
          { label: 'Tiện nghi', value: 'Ổ cắm 220V cạnh đầu giường, nước nóng cuối toa 06' },
          { label: 'Giấy tờ', value: 'Xuất trình CCCD hoặc VNeID trùng tên hành khách' },
        ],
      },
    ],
  },
];

export const METRO_LINE_1_STATIONS: MetroStation[] = [
  { id: 'm1-01', index: 0, code: 'BT', name: 'Bến Thành', km: 0.0, type: 'underground', transfer: 'Trung tâm Q.1' },
  { id: 'm1-02', index: 1, code: 'NH', name: 'Nhà hát Thành phố', km: 0.7, type: 'underground' },
  { id: 'm1-03', index: 2, code: 'BS', name: 'Ba Son', km: 1.9, type: 'underground' },
  { id: 'm1-04', index: 3, code: 'VT', name: 'Công viên Văn Thánh', km: 3.8, type: 'elevated' },
  { id: 'm1-05', index: 4, code: 'TC', name: 'Tân Cảng', km: 5.0, type: 'elevated' },
  { id: 'm1-06', index: 5, code: 'TD', name: 'Thảo Điền', km: 6.3, type: 'elevated' },
  { id: 'm1-07', index: 6, code: 'AP', name: 'An Phú', km: 7.5, type: 'elevated' },
  { id: 'm1-08', index: 7, code: 'RC', name: 'Rạch Chiếc', km: 9.2, type: 'elevated' },
  { id: 'm1-09', index: 8, code: 'PL', name: 'Phước Long', km: 10.8, type: 'elevated' },
  { id: 'm1-10', index: 9, code: 'BT2', name: 'Bình Thái', km: 12.3, type: 'elevated' },
  { id: 'm1-11', index: 10, code: 'TDC', name: 'Thủ Đức', km: 14.1, type: 'elevated' },
  { id: 'm1-12', index: 11, code: 'CNC', name: 'Khu Công nghệ cao', km: 16.3, type: 'elevated' },
  { id: 'm1-13', index: 12, code: 'QG', name: 'Đại học Quốc gia', km: 18.1, type: 'elevated' },
  { id: 'm1-14', index: 13, code: 'ST', name: 'Bến xe Suối Tiên', km: 19.7, type: 'elevated', transfer: 'Bến xe Miền Đông mới' },
];

/** Official-style stepped fare table (7.000₫–20.000₫) and travel time for HCMC Metro Line 1 */
export function computeMetroQuote(fromIdx: number, toIdx: number): {
  stops: number;
  distanceKm: number;
  minutes: number;
  fareVnd: number;
} {
  const start = METRO_LINE_1_STATIONS[fromIdx];
  const end = METRO_LINE_1_STATIONS[toIdx];
  const stops = Math.abs(toIdx - fromIdx);
  const distanceKm = Math.round(Math.abs(end.km - start.km) * 10) / 10;

  if (stops === 0) {
    return { stops: 0, distanceKm: 0, minutes: 0, fareVnd: 7000 };
  }

  // Stepped fare bracket aligned to HCMC Metro Line 1 (7.000₫ to 20.000₫)
  let fareVnd = 7000;
  if (stops <= 2) fareVnd = 7000;
  else if (stops <= 4) fareVnd = 9000;
  else if (stops <= 6) fareVnd = 12000;
  else if (stops <= 8) fareVnd = 14000;
  else if (stops <= 10) fareVnd = 16000;
  else if (stops <= 12) fareVnd = 18000;
  else fareVnd = 20000;

  // ~2.1 min/stop + 1.5 min dwell buffer, capped neatly at 29 min full line
  const minutes = Math.max(2, Math.min(29, Math.round(stops * 2.15 + 1)));
  return { stops, distanceKm, minutes, fareVnd };
}

export const PAST_TRIPS: PastTrip[] = [
  {
    id: 'h-01',
    mode: 'flight',
    routeTitle: 'Tân Sơn Nhất (SGN) → Đà Nẵng (DAD)',
    code: 'VN128',
    operator: 'Vietnam Airlines',
    date: '19/12/2026',
    pnr: 'VN62M4',
    distanceKm: 604,
    fareVnd: 1680000,
    durationLabel: '01g 20p',
    receiptNote: 'Công tác xưởng Đà Nẵng · Hóa đơn GTGT đã xuất',
  },
  {
    id: 'h-02',
    mode: 'metro',
    routeTitle: 'Bến Thành → Khu Công nghệ cao',
    code: 'M1-11',
    operator: 'HURC1 · Metro Tuyến 1',
    date: '16/12/2026',
    pnr: 'M17731',
    distanceKm: 16.3,
    fareVnd: 18000,
    durationLabel: '00g 25p',
    receiptNote: 'Thanh toán không tiền mặt · Vé điện tử',
  },
  {
    id: 'h-03',
    mode: 'rail',
    routeTitle: 'Ga Hà Nội → Ga Hải Phòng',
    code: 'HP1',
    operator: 'Đường sắt Việt Nam',
    date: '11/12/2026',
    pnr: 'DS910K',
    distanceKm: 102,
    fareVnd: 125000,
    durationLabel: '02g 25p',
    receiptNote: 'Ghế mềm điều hòa · Toa 04 ghế 22',
  },
  {
    id: 'h-04',
    mode: 'metro',
    routeTitle: 'Thảo Điền → Bến Thành',
    code: 'M1-04',
    operator: 'HURC1 · Metro Tuyến 1',
    date: '09/12/2026',
    pnr: 'M16502',
    distanceKm: 6.3,
    fareVnd: 0,
    durationLabel: '00g 14p',
    receiptNote: 'Thẻ tháng phổ thông (0₫ phụ phí lượt)',
  },
  {
    id: 'h-05',
    mode: 'flight',
    routeTitle: 'Nội Bài (HAN) → Tân Sơn Nhất (SGN)',
    code: 'QH241',
    operator: 'Bamboo Airways',
    date: '02/12/2026',
    pnr: 'QH39T8',
    distanceKm: 1160,
    fareVnd: 1940000,
    durationLabel: '02g 15p',
    receiptNote: 'Phổ thông Tiết kiệm · Đã thanh toán công ty',
  },
  {
    id: 'h-06',
    mode: 'rail',
    routeTitle: 'Ga Đà Nẵng → Ga Huế (Kết nối Di sản)',
    code: 'HD2',
    operator: 'Đường sắt Việt Nam',
    date: '25/11/2026',
    pnr: 'DS314Q',
    distanceKm: 103,
    fareVnd: 180000,
    durationLabel: '03g 05p',
    receiptNote: 'Toa sinh hoạt cộng đồng · Qua đèo Hải Vân',
  },
  {
    id: 'h-07',
    mode: 'metro',
    routeTitle: 'Đại học Quốc gia → Ba Son',
    code: 'M1-14',
    operator: 'HURC1 · Metro Tuyến 1',
    date: '21/11/2026',
    pnr: 'M15098',
    distanceKm: 16.2,
    fareVnd: 16000,
    durationLabel: '00g 24p',
    receiptNote: 'Chạm thẻ NFC · Cổng ra Ba Son B2',
  },
];

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}

export function modeLabel(mode: TransitMode): string {
  if (mode === 'flight') return 'Máy bay';
  if (mode === 'metro') return 'Metro';
  return 'Tàu hỏa';
}
