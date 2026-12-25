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
  shortChipLabel: string;
  humanTitle: string;
  verdictHeadline: string;
  verdictSubline: string;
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
  shortName: string;
  district: string;
  landmark: string;
  exitHint: string;
  busConnections: string;
  km: number;
  type: 'underground' | 'elevated';
  /** Normalized geographical map coordinates (0..1000 x 0..1000) along HCMC SW -> NE corridor */
  mapX: number;
  mapY: number;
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
  weekIndex: number;
}

export interface WeeklyCommuteBucket {
  id: string;
  label: string;
  periodTitle: string;
  metroTrips: number;
  flightTrips: number;
  railTrips: number;
  metroSpendVnd: number;
  flightSpendVnd: number;
  railSpendVnd: number;
  highlightNote: string;
}

export const INITIAL_PASSES: TransitPass[] = [
  {
    id: 'vn245',
    shortChipLabel: 'Bay Hà Nội',
    humanTitle: 'Bay đi Hà Nội',
    verdictHeadline: 'Ra Cửa 14B trước 14:25',
    verdictSubline: 'Còn khoảng 33 phút · Chuyến bay đúng giờ',
    mode: 'flight',
    operator: 'Vietnam Airlines',
    vehicleLabel: 'Airbus A350-900',
    routeCode: 'VN245',
    originCode: 'SGN',
    originName: 'Tân Sơn Nhất',
    originTerminal: 'Nhà ga T1 · Sảnh E',
    destCode: 'HAN',
    destName: 'Nội Bài',
    destTerminal: 'Nhà ga T1 · Sảnh đến B',
    durationLabel: '2 giờ 10 phút',
    dateLabel: 'Hôm nay',
    gateLabel: '14B',
    gateTitle: 'Cửa lên tàu',
    seatLabel: '12A',
    seatTitle: 'Ghế ngồi',
    boardingTime: '14:25',
    boardingTitle: 'Mở cửa',
    departureTime: '15:00',
    arrivalTime: '17:10',
    pnr: 'VN84K9',
    passengerName: 'Nguyễn Hoàng Minh Khuê',
    cabinClass: 'Phổ thông linh hoạt · Lên nhóm 2',
    statusText: 'Đúng giờ',
    statusTone: 'ok',
    cachedAt: 'Đã lưu sẵn trên máy lúc 13:52',
    qrPayload: 'LOTRINH|FLIGHT|VN245|VN84K9|SGN-HAN|GATE14B|SEAT12A|20261227',
    milestones: [
      {
        id: 'm1',
        time: '13:10',
        title: 'Gửi hành lý tại sảnh E',
        detail: 'Quầy E04–E12, khu nội địa nhà ga T1',
        status: 'done',
        tag: 'Xong',
      },
      {
        id: 'm2',
        time: '13:45',
        title: 'Qua cổng soi chiếu an ninh',
        detail: 'Làn cổng B thông thoáng, chờ khoảng 6 phút',
        status: 'done',
        tag: 'Xong',
      },
      {
        id: 'm3',
        time: '14:25',
        title: 'Lên máy bay tại Cửa 14B',
        detail: 'Đi bộ từ cổng an ninh ra Cửa 14B mất khoảng 7 phút',
        status: 'active',
        tag: 'Tiếp theo',
      },
      {
        id: 'm4',
        time: '15:00',
        title: 'Cất cánh từ Tân Sơn Nhất',
        detail: 'Thời tiết quang đãng, bay thẳng ra Hà Nội',
        status: 'upcoming',
        tag: 'Đúng giờ',
      },
      {
        id: 'm5',
        time: '17:10',
        title: 'Hạ cánh Nội Bài · Nhận hành lý',
        detail: 'Băng chuyền số 4 · Xe buýt 86 đón ngay cột 12',
        status: 'upcoming',
        tag: 'Dự kiến',
      },
    ],
    tipGroups: [
      {
        id: 'baggage',
        title: 'Hành lý & Di chuyển tại sân bay',
        summary: '12 kg xách tay · 23 kg ký gửi',
        items: [
          { label: 'Hành lý xách tay', value: '1 kiện tối đa 12 kg và 1 túi cá nhân nhỏ' },
          { label: 'Hành lý ký gửi', value: '1 kiện 23 kg đã gửi · Mã thẻ VN-0738-4920' },
          { label: 'Đón xe tại Nội Bài', value: 'Buýt 86 về trung tâm chạy mỗi 25 phút (45.000₫/lượt)' },
        ],
      },
    ],
  },
  {
    id: 'metro-m1',
    shortChipLabel: 'Metro Tuyến 1',
    humanTitle: 'Metro đi Thảo Điền',
    verdictHeadline: 'Tàu sắp vào ga sau ~4 phút',
    verdictSubline: 'Đứng tại Ke số 2 · Hướng Suối Tiên · Đi 5 trạm',
    mode: 'metro',
    operator: 'Metro Tuyến 1 TP.HCM',
    vehicleLabel: 'Đoàn tàu số 7 · 3 toa',
    routeCode: 'Tuyến 1',
    originCode: 'Bến Thành',
    originName: 'Tầng ngầm B1 · Cổng C2',
    originTerminal: 'Ga Bến Thành · Tầng ngầm B1',
    destCode: 'Thảo Điền',
    destName: 'Cửa Bắc · Cầu bộ hành',
    destTerminal: 'Ga Thảo Điền · Tầng trên cao',
    durationLabel: '14 phút',
    dateLabel: 'Hôm nay',
    gateLabel: 'Ke 02',
    gateTitle: 'Đón tàu tại',
    seatLabel: '5 trạm',
    seatTitle: 'Hành trình',
    boardingTime: '14:32',
    boardingTitle: 'Tàu đến',
    departureTime: '14:32',
    arrivalTime: '14:46',
    pnr: 'M19042',
    passengerName: 'Vé lượt một chiều · 12.000₫',
    cabinClass: 'Hiệu lực 90 phút từ lúc quét cổng vào',
    statusText: '8 phút/chuyến',
    statusTone: 'ok',
    cachedAt: 'Đã lưu sẵn trên máy lúc 14:20',
    qrPayload: 'LOTRINH|METRO|M1-07|M19042|BTH-TDI|FARE12000|20261227',
    milestones: [
      {
        id: 'mm1',
        time: '14:26',
        title: 'Đã quét mã qua cổng vào B1',
        detail: 'Cổng soát vé số 4, lối xuống đường Lê Lợi',
        status: 'done',
        tag: 'Xong',
      },
      {
        id: 'mm2',
        time: '14:32',
        title: 'Lên tàu tại Ke số 2',
        detail: 'Hướng Bến xe Suối Tiên · Cửa mở bên phải',
        status: 'active',
        tag: '4 phút nữa',
      },
      {
        id: 'mm3',
        time: '14:39',
        title: 'Qua ga Ba Son & Tân Cảng',
        detail: 'Tàu đi từ hầm ngầm lên cầu cạn qua sông Sài Gòn',
        status: 'upcoming',
        tag: '3 trạm',
      },
      {
        id: 'mm4',
        time: '14:46',
        title: 'Xuống ga Thảo Điền',
        detail: 'Quét lại mã QR tại cổng ra · Lối Bắc nối buýt điện 155',
        status: 'upcoming',
        tag: 'Đích đến',
      },
    ],
    tipGroups: [
      {
        id: 'metro-gate',
        title: 'Cách qua cổng & Xe buýt kết nối',
        summary: 'Quét mã ở cả cổng vào và cổng ra',
        items: [
          { label: 'Khi ra khỏi ga', value: 'Mở lại chính mã QR này để quét tại cổng ra Thảo Điền' },
          { label: 'Xe buýt kết nối', value: 'Tuyến buýt điện 155 và 156 đỗ ngay chân cầu bộ hành' },
          { label: 'Lưu ý hành lý', value: 'Gọn nhẹ, tránh vali cồng kềnh vào khung giờ tan tầm' },
        ],
      },
    ],
  },
  {
    id: 'se2-rail',
    shortChipLabel: 'Tàu đi Huế',
    humanTitle: 'Tàu SE2 đi Huế',
    verdictHeadline: 'Lên Toa 6 lúc 20:15 · Đường số 3',
    verdictSubline: 'Có mặt tại Ga Sài Gòn trước 19:50 · Đúng lịch',
    mode: 'rail',
    operator: 'Đường sắt Việt Nam',
    vehicleLabel: 'Tàu Thống Nhất SE2',
    routeCode: 'SE2',
    originCode: 'Sài Gòn',
    originName: 'Ga Sài Gòn · Quận 3',
    originTerminal: 'Đường tàu số 3 · Cổng 1',
    destCode: 'Huế',
    destName: 'Ga Huế · Bùi Thị Xuân',
    destTerminal: 'Đường tàu số 1',
    durationLabel: '18 giờ 40 phút',
    dateLabel: 'CN, 29/12',
    gateLabel: 'Số 03',
    gateTitle: 'Đường tàu',
    seatLabel: 'T6 · G18',
    seatTitle: 'Toa · Giường',
    boardingTime: '20:15',
    boardingTitle: 'Lên tàu',
    departureTime: '20:35',
    arrivalTime: '15:15',
    pnr: 'DS482P',
    passengerName: 'Nguyễn Hoàng Minh Khuê',
    cabinClass: 'Khoang 4 giường điều hòa · Tầng 1',
    statusText: 'Đúng lịch',
    statusTone: 'warn',
    cachedAt: 'Đã lưu sẵn trên máy lúc 11:05',
    qrPayload: 'LOTRINH|RAIL|SE2|DS482P|SGO-HUE|COACH06-B18|20261229',
    milestones: [
      {
        id: 'mr1',
        time: '19:50',
        title: 'Có mặt tại cổng kiểm soát số 1',
        detail: 'Chuẩn bị sẵn mã QR vé tàu và CCCD (hoặc VNeID)',
        status: 'upcoming',
        tag: 'Trước 45p',
      },
      {
        id: 'mr2',
        time: '20:15',
        title: 'Lên Toa 6 · Khoang 5, Giường 18',
        detail: 'Giường tầng 1 gần cửa sổ, đi giữa ke ga số 3',
        status: 'active',
        tag: 'Lên tàu',
      },
      {
        id: 'mr3',
        time: '20:35',
        title: 'Tàu SE2 rời Ga Sài Gòn',
        detail: 'Dừng đón trả khách tại Nha Trang, Đà Nẵng',
        status: 'upcoming',
        tag: 'Khởi hành',
      },
      {
        id: 'mr4',
        time: '15:15',
        title: 'Đến Ga Huế (ngày hôm sau)',
        detail: 'Số 2 Bùi Thị Xuân · Taxi và xe công nghệ đón ngay sân ga',
        status: 'upcoming',
        tag: 'Hôm sau',
      },
    ],
    tipGroups: [
      {
        id: 'rail-tips',
        title: 'Tiện nghi toa giường & Giấy tờ',
        summary: '20 kg hành lý · Ổ cắm tại giường',
        items: [
          { label: 'Giấy tờ cần mang', value: 'Xuất trình CCCD bản gốc hoặc VNeID trùng tên trên vé' },
          { label: 'Hành lý miễn cước', value: 'Tối đa 20 kg, có ngăn xếp gọn ngay dưới gầm giường tầng 1' },
          { label: 'Tiện ích trên toa', value: 'Có ổ cắm sạc cạnh đầu giường và nước nóng cuối toa 6' },
        ],
      },
    ],
  },
];

export const METRO_LINE_1_STATIONS: MetroStation[] = [
  {
    id: 'm1-01',
    index: 0,
    code: 'BT',
    name: 'Bến Thành',
    shortName: 'Bến Thành',
    district: 'Quận 1',
    landmark: 'Gần chợ Bến Thành & phố đi bộ',
    exitHint: 'Cửa số 1 ra vòng xoay Quách Thị Trang, cửa số 2 ra Lê Lợi',
    busConnections: 'Buýt điện 153, 154, tuyến 01, 03, 19',
    km: 0.0,
    type: 'underground',
    mapX: 130,
    mapY: 790,
  },
  {
    id: 'm1-02',
    index: 1,
    code: 'NH',
    name: 'Nhà hát Thành phố',
    shortName: 'Nhà hát TP',
    district: 'Quận 1',
    landmark: 'Phố đi bộ Nguyễn Huệ & Đồng Khởi',
    exitHint: 'Lối lên Công viên Lam Sơn và sảnh thương mại Vincom',
    busConnections: 'Buýt điện 154, tuyến 152 ra sân bay',
    km: 0.7,
    type: 'underground',
    mapX: 205,
    mapY: 745,
  },
  {
    id: 'm1-03',
    index: 2,
    code: 'BS',
    name: 'Ba Son',
    shortName: 'Ba Son',
    district: 'Quận 1',
    landmark: 'Chân cầu Ba Son · Bến sông Sài Gòn',
    exitHint: 'Cửa số 1 ra đường Tôn Đức Thắng, sát bờ sông',
    busConnections: 'Buýt điện 155, tuyến 56',
    km: 1.9,
    type: 'underground',
    mapX: 280,
    mapY: 685,
  },
  {
    id: 'm1-04',
    index: 3,
    code: 'VT',
    name: 'Công viên Văn Thánh',
    shortName: 'Văn Thánh',
    district: 'Bình Thạnh',
    landmark: 'Khu du lịch Văn Thánh · Điện Biên Phủ',
    exitHint: 'Cầu bộ hành sang đường Điện Biên Phủ và hẻm 602',
    busConnections: 'Buýt điện 156, tuyến 06, 30',
    km: 3.8,
    type: 'elevated',
    mapX: 335,
    mapY: 600,
  },
  {
    id: 'm1-05',
    index: 4,
    code: 'TC',
    name: 'Tân Cảng',
    shortName: 'Tân Cảng',
    district: 'Bình Thạnh',
    landmark: 'Gần Landmark 81 & cầu Sài Gòn',
    exitHint: 'Lối xuống công viên Vinhomes và chân cầu Sài Gòn',
    busConnections: 'Buýt điện 156, tuyến 53, 56',
    km: 5.0,
    type: 'elevated',
    mapX: 395,
    mapY: 545,
  },
  {
    id: 'm1-06',
    index: 5,
    code: 'TD',
    name: 'Thảo Điền',
    shortName: 'Thảo Điền',
    district: 'TP. Thủ Đức',
    landmark: 'Khu Thảo Điền · Vincom Mega Mall',
    exitHint: 'Cửa Bắc nối cầu bộ hành sang đường Xuân Thủy',
    busConnections: 'Buýt điện 155, 157 chạy sâu vào Thảo Điền',
    km: 6.3,
    type: 'elevated',
    mapX: 475,
    mapY: 505,
  },
  {
    id: 'm1-07',
    index: 6,
    code: 'AP',
    name: 'An Phú',
    shortName: 'An Phú',
    district: 'TP. Thủ Đức',
    landmark: 'Estella Place · Ngã ba Cát Lái',
    exitHint: 'Cầu bộ hành nối thẳng khu Song Hành và Estella',
    busConnections: 'Buýt điện 157, 158',
    km: 7.5,
    type: 'elevated',
    mapX: 545,
    mapY: 470,
  },
  {
    id: 'm1-08',
    index: 7,
    code: 'RC',
    name: 'Rạch Chiếc',
    shortName: 'Rạch Chiếc',
    district: 'TP. Thủ Đức',
    landmark: 'Khu liên hợp thể thao Rạch Chiếc',
    exitHint: 'Cửa Nam ra cầu Rạch Chiếc, bãi gửi xe máy ngay chân ga',
    busConnections: 'Buýt điện 159, tuyến 104',
    km: 9.2,
    type: 'elevated',
    mapX: 615,
    mapY: 430,
  },
  {
    id: 'm1-09',
    index: 8,
    code: 'PL',
    name: 'Phước Long',
    shortName: 'Phước Long',
    district: 'TP. Thủ Đức',
    landmark: 'Khu dân cư Phước Long A',
    exitHint: 'Lối xuống Võ Nguyên Giáp và bãi gửi xe ga Phước Long',
    busConnections: 'Buýt điện 160, tuyến 56',
    km: 10.8,
    type: 'elevated',
    mapX: 670,
    mapY: 380,
  },
  {
    id: 'm1-10',
    index: 9,
    code: 'BT2',
    name: 'Bình Thái',
    shortName: 'Bình Thái',
    district: 'TP. Thủ Đức',
    landmark: 'Ngã tư Bình Thái · Trường Thọ',
    exitHint: 'Cầu bộ hành sang ngã tư Bình Thái và đường Đỗ Xuân Hợp',
    busConnections: 'Buýt điện 161, tuyến 06',
    km: 12.3,
    type: 'elevated',
    mapX: 720,
    mapY: 330,
  },
  {
    id: 'm1-11',
    index: 10,
    code: 'TDC',
    name: 'Thủ Đức',
    shortName: 'Thủ Đức',
    district: 'TP. Thủ Đức',
    landmark: 'Ngã tư Thủ Đức · Chợ Thủ Đức',
    exitHint: 'Lối ra đường Võ Văn Ngân và Đại học Sư phạm Kỹ thuật',
    busConnections: 'Buýt điện 162, tuyến 08, 56',
    km: 14.1,
    type: 'elevated',
    mapX: 765,
    mapY: 275,
  },
  {
    id: 'm1-12',
    index: 11,
    code: 'CNC',
    name: 'Khu Công nghệ cao',
    shortName: 'Khu CNC',
    district: 'TP. Thủ Đức',
    landmark: 'Cổng Khu Công nghệ cao TP.HCM',
    exitHint: 'Cầu bộ hành sang trực tiếp cổng chính Khu Công nghệ cao',
    busConnections: 'Buýt điện 163 trung chuyển vào các nhà máy',
    km: 16.3,
    type: 'elevated',
    mapX: 820,
    mapY: 225,
  },
  {
    id: 'm1-13',
    index: 12,
    code: 'QG',
    name: 'Đại học Quốc gia',
    shortName: 'ĐH Quốc gia',
    district: 'TP. Thủ Đức',
    landmark: 'Khu Du lịch Suối Tiên & Làng Đại học',
    exitHint: 'Cửa Bắc vào cổng Suối Tiên, cửa Nam ra buýt Làng Đại học',
    busConnections: 'Buýt điện 164, tuyến 08, 19, 33',
    km: 18.1,
    type: 'elevated',
    mapX: 865,
    mapY: 170,
  },
  {
    id: 'm1-14',
    index: 13,
    code: 'ST',
    name: 'Bến xe Suối Tiên',
    shortName: 'Suối Tiên',
    district: 'TP. Thủ Đức',
    landmark: 'Bến xe Miền Đông mới',
    exitHint: 'Lối đi bộ có mái che nối thẳng sảnh đón khách Bến xe Miền Đông mới',
    busConnections: 'Buýt điện 165, tuyến 55, 93 đi tỉnh',
    km: 19.7,
    type: 'elevated',
    mapX: 905,
    mapY: 118,
  },
];

/** Official-style stepped fare table (7.000₫–20.000₫) and human travel estimate for HCMC Metro Line 1 */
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

  let fareVnd = 7000;
  if (stops <= 2) fareVnd = 7000;
  else if (stops <= 4) fareVnd = 9000;
  else if (stops <= 6) fareVnd = 12000;
  else if (stops <= 8) fareVnd = 14000;
  else if (stops <= 10) fareVnd = 16000;
  else if (stops <= 12) fareVnd = 18000;
  else fareVnd = 20000;

  const minutes = Math.max(2, Math.min(29, Math.round(stops * 2.15 + 1)));
  return { stops, distanceKm, minutes, fareVnd };
}

export const WEEKLY_COMMUTE_SERIES: WeeklyCommuteBucket[] = [
  {
    id: 'w1',
    label: 'T3/11',
    periodTitle: 'Tuần 17–23/11',
    metroTrips: 4,
    flightTrips: 0,
    railTrips: 0,
    metroSpendVnd: 56000,
    flightSpendVnd: 0,
    railSpendVnd: 0,
    highlightNote: 'Đi làm đều bằng Metro, chỉ 56.000₫ cả tuần',
  },
  {
    id: 'w2',
    label: 'T4/11',
    periodTitle: 'Tuần 24–30/11',
    metroTrips: 5,
    flightTrips: 0,
    railTrips: 1,
    metroSpendVnd: 62000,
    flightSpendVnd: 0,
    railSpendVnd: 180000,
    highlightNote: 'Gồm chuyến tàu Đà Nẵng → Huế qua đèo Hải Vân',
  },
  {
    id: 'w3',
    label: 'T1/12',
    periodTitle: 'Tuần 01–07/12',
    metroTrips: 6,
    flightTrips: 1,
    railTrips: 0,
    metroSpendVnd: 72000,
    flightSpendVnd: 1940000,
    railSpendVnd: 0,
    highlightNote: 'Có chuyến bay Hà Nội → TP.HCM (công ty thanh toán)',
  },
  {
    id: 'w4',
    label: 'T2/12',
    periodTitle: 'Tuần 08–14/12',
    metroTrips: 7,
    flightTrips: 0,
    railTrips: 1,
    metroSpendVnd: 48000,
    flightSpendVnd: 0,
    railSpendVnd: 125000,
    highlightNote: 'Dùng thẻ tháng Metro nhiều nên tiết kiệm thêm phí lượt',
  },
  {
    id: 'w5',
    label: 'T3/12',
    periodTitle: 'Tuần 15–21/12',
    metroTrips: 6,
    flightTrips: 1,
    railTrips: 0,
    metroSpendVnd: 66000,
    flightSpendVnd: 1680000,
    railSpendVnd: 0,
    highlightNote: 'Đi làm Metro 6 lượt và 1 chuyến công tác Đà Nẵng',
  },
  {
    id: 'w6',
    label: 'Tuần này',
    periodTitle: 'Tuần 22–28/12',
    metroTrips: 8,
    flightTrips: 0,
    railTrips: 0,
    metroSpendVnd: 84000,
    flightSpendVnd: 0,
    railSpendVnd: 0,
    highlightNote: 'Tuần đi Metro nhiều nhất tháng · Tiết kiệm ~320.000₫ so với xe công nghệ',
  },
];

export const PAST_TRIPS: PastTrip[] = [
  {
    id: 'h-01',
    mode: 'flight',
    routeTitle: 'TP.HCM → Đà Nẵng',
    code: 'VN128',
    operator: 'Vietnam Airlines',
    date: '19/12/2026',
    pnr: 'VN62M4',
    distanceKm: 604,
    fareVnd: 1680000,
    durationLabel: '1 giờ 20 phút',
    receiptNote: 'Công tác Đà Nẵng · Đã xuất hóa đơn công ty',
    weekIndex: 4,
  },
  {
    id: 'h-02',
    mode: 'metro',
    routeTitle: 'Bến Thành → Khu Công nghệ cao',
    code: 'Tuyến 1',
    operator: 'Metro Tuyến 1 TP.HCM',
    date: '16/12/2026',
    pnr: 'M17731',
    distanceKm: 16.3,
    fareVnd: 18000,
    durationLabel: '25 phút',
    receiptNote: 'Vé lượt quét mã QR · Thanh toán không tiền mặt',
    weekIndex: 4,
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
    durationLabel: '2 giờ 25 phút',
    receiptNote: 'Ghế mềm điều hòa · Toa 4, ghế 22',
    weekIndex: 3,
  },
  {
    id: 'h-04',
    mode: 'metro',
    routeTitle: 'Thảo Điền → Bến Thành',
    code: 'Tuyến 1',
    operator: 'Metro Tuyến 1 TP.HCM',
    date: '09/12/2026',
    pnr: 'M16502',
    distanceKm: 6.3,
    fareVnd: 0,
    durationLabel: '14 phút',
    receiptNote: 'Đi bằng thẻ tháng phổ thông · Không phát sinh phí lượt',
    weekIndex: 3,
  },
  {
    id: 'h-05',
    mode: 'flight',
    routeTitle: 'Hà Nội → TP.HCM',
    code: 'QH241',
    operator: 'Bamboo Airways',
    date: '02/12/2026',
    pnr: 'QH39T8',
    distanceKm: 1160,
    fareVnd: 1940000,
    durationLabel: '2 giờ 15 phút',
    receiptNote: 'Phổ thông tiết kiệm · Đã thanh toán qua công ty',
    weekIndex: 2,
  },
  {
    id: 'h-06',
    mode: 'rail',
    routeTitle: 'Ga Đà Nẵng → Ga Huế',
    code: 'HD2',
    operator: 'Đường sắt Việt Nam',
    date: '25/11/2026',
    pnr: 'DS314Q',
    distanceKm: 103,
    fareVnd: 180000,
    durationLabel: '3 giờ 5 phút',
    receiptNote: 'Tàu kết nối di sản qua đèo Hải Vân',
    weekIndex: 1,
  },
  {
    id: 'h-07',
    mode: 'metro',
    routeTitle: 'Đại học Quốc gia → Ba Son',
    code: 'Tuyến 1',
    operator: 'Metro Tuyến 1 TP.HCM',
    date: '21/11/2026',
    pnr: 'M15098',
    distanceKm: 16.2,
    fareVnd: 16000,
    durationLabel: '24 phút',
    receiptNote: 'Quét mã tại cổng ra Ba Son, lối Tôn Đức Thắng',
    weekIndex: 0,
  },
];

export function formatVnd(amount: number): string {
  if (amount === 0) return '0₫ · Thẻ tháng';
  return `${amount.toLocaleString('vi-VN')}₫`;
}

export function formatVndPlain(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}

export function modeLabel(mode: TransitMode): string {
  if (mode === 'flight') return 'Máy bay';
  if (mode === 'metro') return 'Metro';
  return 'Tàu hỏa';
}
