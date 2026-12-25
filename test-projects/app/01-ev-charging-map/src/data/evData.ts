export type DistrictId = 'all' | 'q1' | 'q7' | 'td';

export type PreviewMode = 'normal' | 'loading' | 'empty' | 'offline';

export type FilterChipId = 'all' | 'available' | 'fast20' | 'freeParking';

export type ConnectorStatus = 'available' | 'in_use' | 'maintenance';

export interface StationConnector {
  id: string;
  bayName: string;
  humanSpeedLabel: string;
  estMinutesTo80: number;
  standard: 'CCS2' | 'Type 2';
  powerKw: number;
  status: ConnectorStatus;
  pricePerKwh: number;
}

export interface EvStation {
  id: string;
  code: string;
  name: string;
  shortName: string;
  address: string;
  district: Exclude<DistrictId, 'all'>;
  districtName: string;
  distanceKm: number;
  driveMinutes: number;
  fastChargeMinutes: number;
  speedSummary: string;
  maxPowerKw: number;
  availablePorts: number;
  totalPorts: number;
  pricePerKwh: number;
  freeParking: boolean;
  parkingNote: string;
  amenityNote: string;
  /** Normalized map coordinates inside TP.HCM canvas (0..1) */
  mapX: number;
  mapY: number;
  connectors: StationConnector[];
}

export interface ActiveChargeSession {
  sessionCode: string;
  stationId: string;
  stationName: string;
  stationCode: string;
  connectorId: string;
  bayName: string;
  humanSpeedLabel: string;
  techSpec: string;
  targetPercent: 80 | 90 | 100;
  startPercent: number;
  currentPercent: number;
  powerKw: number;
  kwhDelivered: number;
  pricePerKwh: number;
  elapsedMinutes: number;
  startedAt: string;
  paymentMethod: string;
}

export interface ChargingReceipt {
  id: string;
  receiptCode: string;
  stationName: string;
  stationCode: string;
  speedSummary: string;
  techSpec: string;
  dateLabel: string;
  monthKey: '2026-09' | '2026-10' | '2026-11' | '2026-12';
  durationMin: number;
  kwh: number;
  energyCost: number;
  parkingFee: number;
  promoDiscount: number; // negative or 0
  totalVnd: number;
  paymentMethod: string;
  status: 'settled' | 'promo_zero';
}

export interface VehicleProfile {
  model: string;
  trim: string;
  plate: string;
  vin: string;
  fullRangeKm: number;
  batteryKwh: number;
  maxDcKw: number;
  connectorStandard: string;
  ownerName: string;
  defaultPayment: string;
  odometerKm: number;
  batteryHealthPct: number;
}

export const FILTER_CHIPS: { id: FilterChipId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'available', label: 'Còn chỗ ngay' },
  { id: 'fast20', label: 'Sạc nhanh ~20p' },
  { id: 'freeParking', label: 'Miễn phí gửi xe' },
];

export const EV_STATIONS: EvStation[] = [
  {
    id: 'st-vincom-q1',
    code: 'TX-Q1-01',
    name: 'Vincom Đồng Khởi',
    shortName: 'Vincom Đồng Khởi',
    address: '72 Lê Thánh Tôn, Bến Nghé, Quận 1',
    district: 'q1',
    districtName: 'Quận 1',
    distanceKm: 0.6,
    driveMinutes: 4,
    fastChargeMinutes: 20,
    speedSummary: 'Sạc nhanh ~20p',
    maxPowerKw: 120,
    availablePorts: 3,
    totalPorts: 4,
    pricePerKwh: 3858,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe 90 phút đầu',
    amenityNote: 'Hầm B2 · Có quán cà phê & nhà vệ sinh',
    mapX: 0.31,
    mapY: 0.45,
    connectors: [
      {
        id: 'vc-a2',
        bayName: 'Trụ A2',
        humanSpeedLabel: 'Sạc nhanh ~20 phút',
        estMinutesTo80: 20,
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'vc-b2',
        bayName: 'Trụ B2',
        humanSpeedLabel: 'Sạc vừa ~35 phút',
        estMinutesTo80: 35,
        standard: 'CCS2',
        powerKw: 60,
        status: 'available',
        pricePerKwh: 3620,
      },
      {
        id: 'vc-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm qua trưa',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'available',
        pricePerKwh: 3350,
      },
      {
        id: 'vc-a1',
        bayName: 'Trụ A1',
        humanSpeedLabel: 'Sạc nhanh ~20 phút',
        estMinutesTo80: 20,
        standard: 'CCS2',
        powerKw: 120,
        status: 'in_use',
        pricePerKwh: 3858,
      },
    ],
  },
  {
    id: 'st-thuthiem-td',
    code: 'TX-TD-02',
    name: 'Thủ Thiêm Riverfront',
    shortName: 'Thủ Thiêm Riverfront',
    address: '10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức',
    district: 'td',
    districtName: 'TP. Thủ Đức',
    distanceKm: 1.8,
    driveMinutes: 7,
    fastChargeMinutes: 15,
    speedSummary: 'Siêu nhanh ~15p',
    maxPowerKw: 180,
    availablePorts: 4,
    totalPorts: 6,
    pricePerKwh: 3990,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe suốt lúc sạc',
    amenityNote: 'Bãi nổi rộng · Có mái che nắng mưa',
    mapX: 0.68,
    mapY: 0.43,
    connectors: [
      {
        id: 'tt-s1',
        bayName: 'Trụ S1',
        humanSpeedLabel: 'Siêu nhanh ~15 phút',
        estMinutesTo80: 15,
        standard: 'CCS2',
        powerKw: 180,
        status: 'available',
        pricePerKwh: 3990,
      },
      {
        id: 'tt-a2',
        bayName: 'Trụ A2',
        humanSpeedLabel: 'Sạc nhanh ~20 phút',
        estMinutesTo80: 20,
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'tt-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm tiết kiệm',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'available',
        pricePerKwh: 3350,
      },
    ],
  },
  {
    id: 'st-sala-td',
    code: 'TX-TD-03',
    name: 'Sala Đại Quang Minh',
    shortName: 'Sala Đại Quang Minh',
    address: '10 Nguyễn Cơ Thạch, An Lợi Đông, TP. Thủ Đức',
    district: 'td',
    districtName: 'TP. Thủ Đức',
    distanceKm: 2.4,
    driveMinutes: 9,
    fastChargeMinutes: 35,
    speedSummary: 'Sạc vừa ~35p',
    maxPowerKw: 60,
    availablePorts: 2,
    totalPorts: 4,
    pricePerKwh: 3620,
    freeParking: true,
    parkingNote: 'Miễn phí bãi đỗ ngoài trời',
    amenityNote: 'Gần công viên Sala · Yên tĩnh, dễ quay đầu',
    mapX: 0.74,
    mapY: 0.68,
    connectors: [
      {
        id: 'sl-c1',
        bayName: 'Trụ C1',
        humanSpeedLabel: 'Sạc vừa ~35 phút',
        estMinutesTo80: 35,
        standard: 'CCS2',
        powerKw: 60,
        status: 'available',
        pricePerKwh: 3620,
      },
      {
        id: 'sl-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm tiết kiệm',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'available',
        pricePerKwh: 3350,
      },
    ],
  },
  {
    id: 'st-crescent-q7',
    code: 'TX-Q7-04',
    name: 'Crescent Mall Phú Mỹ Hưng',
    shortName: 'Crescent Mall',
    address: '101 Tôn Dật Tiên, Tân Phú, Quận 7',
    district: 'q7',
    districtName: 'Quận 7',
    distanceKm: 5.1,
    driveMinutes: 14,
    fastChargeMinutes: 20,
    speedSummary: 'Sạc nhanh ~20p',
    maxPowerKw: 120,
    availablePorts: 1,
    totalPorts: 4,
    pricePerKwh: 3858,
    freeParking: false,
    parkingNote: 'Phí hầm xe 5.000 ₫/lượt',
    amenityNote: 'Hầm B1 khu C · Đi bộ 2 phút lên siêu thị',
    mapX: 0.44,
    mapY: 0.84,
    connectors: [
      {
        id: 'cm-a2',
        bayName: 'Trụ A2',
        humanSpeedLabel: 'Sạc nhanh ~20 phút',
        estMinutesTo80: 20,
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'cm-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm tiết kiệm',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'in_use',
        pricePerKwh: 3350,
      },
    ],
  },
  {
    id: 'st-thaodien-td',
    code: 'TX-TD-05',
    name: 'Thảo Điền Pearl',
    shortName: 'Thảo Điền Pearl',
    address: '12 Quốc Hương, Thảo Điền, TP. Thủ Đức',
    district: 'td',
    districtName: 'TP. Thủ Đức',
    distanceKm: 4.6,
    driveMinutes: 12,
    fastChargeMinutes: 35,
    speedSummary: 'Sạc vừa ~35p',
    maxPowerKw: 60,
    availablePorts: 0,
    totalPorts: 3,
    pricePerKwh: 3620,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe 60 phút',
    amenityNote: 'Ngay lối vào hầm · Thường trống lại sau 15 phút',
    mapX: 0.76,
    mapY: 0.22,
    connectors: [
      {
        id: 'td-c1',
        bayName: 'Trụ C1',
        humanSpeedLabel: 'Sạc vừa ~35 phút',
        estMinutesTo80: 35,
        standard: 'CCS2',
        powerKw: 60,
        status: 'in_use',
        pricePerKwh: 3620,
      },
      {
        id: 'td-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm tiết kiệm',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'in_use',
        pricePerKwh: 3350,
      },
    ],
  },
  {
    id: 'st-tsn-q1',
    code: 'TX-TB-06',
    name: 'Sân bay Tân Sơn Nhất — Cửa ngõ Quốc nội',
    shortName: 'Sân bay Tân Sơn Nhất',
    address: 'Đường Trường Sơn, Phường 2, Tân Bình',
    district: 'q1',
    districtName: 'Tân Bình',
    distanceKm: 6.2,
    driveMinutes: 16,
    fastChargeMinutes: 15,
    speedSummary: 'Siêu nhanh ~15p',
    maxPowerKw: 180,
    availablePorts: 5,
    totalPorts: 6,
    pricePerKwh: 4150,
    freeParking: false,
    parkingNote: 'Phí bãi sân bay 10.000 ₫/lượt',
    amenityNote: 'Bãi đỗ tầng trệt · Mở 24/7 tiện đón khách',
    mapX: 0.26,
    mapY: 0.2,
    connectors: [
      {
        id: 'tsn-s1',
        bayName: 'Trụ S1',
        humanSpeedLabel: 'Siêu nhanh ~15 phút',
        estMinutesTo80: 15,
        standard: 'CCS2',
        powerKw: 180,
        status: 'available',
        pricePerKwh: 4150,
      },
      {
        id: 'tsn-a2',
        bayName: 'Trụ A2',
        humanSpeedLabel: 'Sạc nhanh ~20 phút',
        estMinutesTo80: 20,
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'tsn-b1',
        bayName: 'Trụ B1',
        humanSpeedLabel: 'Sạc chậm tiết kiệm',
        estMinutesTo80: 95,
        standard: 'Type 2',
        powerKw: 22,
        status: 'available',
        pricePerKwh: 3350,
      },
    ],
  },
];

export const INITIAL_ACTIVE_SESSION: ActiveChargeSession = {
  sessionCode: 'PS-202612-094',
  stationId: 'st-vincom-q1',
  stationName: 'Vincom Đồng Khởi',
  stationCode: 'TX-Q1-01',
  connectorId: 'vc-a2',
  bayName: 'Trụ A2',
  humanSpeedLabel: 'Sạc nhanh',
  techSpec: 'CCS2 · 120 kW',
  targetPercent: 80,
  startPercent: 32,
  currentPercent: 64,
  powerKw: 118.4,
  kwhDelivered: 28.1,
  pricePerKwh: 3858,
  elapsedMinutes: 16,
  startedAt: '16:46',
  paymentMethod: 'Apple Pay · VCB ••4912',
};

export const CHART_MONTHS: {
  key: '2026-09' | '2026-10' | '2026-11' | '2026-12';
  shortLabel: string;
  fullLabel: string;
}[] = [
  { key: '2026-09', shortLabel: 'Th9', fullLabel: 'Tháng 9' },
  { key: '2026-10', shortLabel: 'Th10', fullLabel: 'Tháng 10' },
  { key: '2026-11', shortLabel: 'Th11', fullLabel: 'Tháng 11' },
  { key: '2026-12', shortLabel: 'Th12', fullLabel: 'Tháng 12' },
];

export const INITIAL_RECEIPTS: ChargingReceipt[] = [
  {
    id: 'rc-01',
    receiptCode: 'HD-202612-8841',
    stationName: 'Thủ Thiêm Riverfront',
    stationCode: 'TX-TD-02',
    speedSummary: 'Siêu nhanh',
    techSpec: 'Trụ S1 · CCS2 180 kW',
    dateLabel: '23/12 · 19:14',
    monthKey: '2026-12',
    durationMin: 24,
    kwh: 44.8,
    energyCost: 178752,
    parkingFee: 0,
    promoDiscount: -15000,
    totalVnd: 163752,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-02',
    receiptCode: 'HD-202612-8609',
    stationName: 'Sân bay Tân Sơn Nhất — Cửa ngõ Quốc nội',
    stationCode: 'TX-TB-06',
    speedSummary: 'Sạc nhanh',
    techSpec: 'Trụ A2 · CCS2 120 kW',
    dateLabel: '18/12 · 07:42',
    monthKey: '2026-12',
    durationMin: 19,
    kwh: 31.2,
    energyCost: 120370,
    parkingFee: 10000,
    promoDiscount: 0,
    totalVnd: 130370,
    paymentMethod: 'Ví MoMo',
    status: 'settled',
  },
  {
    id: 'rc-03',
    receiptCode: 'HD-202612-8215',
    stationName: 'Sala Đại Quang Minh',
    stationCode: 'TX-TD-03',
    speedSummary: 'Kiểm tra trụ',
    techSpec: 'Trụ B1 · Type 2 22 kW',
    dateLabel: '09/12 · 12:05',
    monthKey: '2026-12',
    durationMin: 4,
    kwh: 0,
    energyCost: 0,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 0,
    paymentMethod: 'Ưu đãi kiểm tra trụ',
    status: 'promo_zero',
  },
  {
    id: 'rc-04',
    receiptCode: 'HD-202611-7932',
    stationName: 'Crescent Mall Phú Mỹ Hưng',
    stationCode: 'TX-Q7-04',
    speedSummary: 'Sạc nhanh',
    techSpec: 'Trụ A2 · CCS2 120 kW',
    dateLabel: '27/11 · 20:30',
    monthKey: '2026-11',
    durationMin: 28,
    kwh: 39.5,
    energyCost: 152391,
    parkingFee: 5000,
    promoDiscount: -10000,
    totalVnd: 147391,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-05',
    receiptCode: 'HD-202611-7410',
    stationName: 'Vincom Đồng Khởi',
    stationCode: 'TX-Q1-01',
    speedSummary: 'Sạc nhanh',
    techSpec: 'Trụ A2 · CCS2 120 kW',
    dateLabel: '14/11 · 14:18',
    monthKey: '2026-11',
    durationMin: 21,
    kwh: 34.0,
    energyCost: 131172,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 131172,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-06',
    receiptCode: 'HD-202611-7120',
    stationName: 'Thủ Thiêm Riverfront',
    stationCode: 'TX-TD-02',
    speedSummary: 'Siêu nhanh',
    techSpec: 'Trụ S1 · CCS2 180 kW',
    dateLabel: '03/11 · 17:50',
    monthKey: '2026-11',
    durationMin: 15,
    kwh: 22.8,
    energyCost: 90972,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 90972,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-07',
    receiptCode: 'HD-202610-6904',
    stationName: 'Thảo Điền Pearl',
    stationCode: 'TX-TD-05',
    speedSummary: 'Sạc vừa',
    techSpec: 'Trụ C1 · CCS2 60 kW',
    dateLabel: '22/10 · 18:02',
    monthKey: '2026-10',
    durationMin: 36,
    kwh: 29.4,
    energyCost: 106428,
    parkingFee: 0,
    promoDiscount: -12000,
    totalVnd: 94428,
    paymentMethod: 'Ví MoMo',
    status: 'settled',
  },
  {
    id: 'rc-08',
    receiptCode: 'HD-202610-6412',
    stationName: 'Vincom Đồng Khởi',
    stationCode: 'TX-Q1-01',
    speedSummary: 'Sạc nhanh',
    techSpec: 'Trụ A2 · CCS2 120 kW',
    dateLabel: '08/10 · 09:20',
    monthKey: '2026-10',
    durationMin: 25,
    kwh: 41.2,
    energyCost: 158950,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 158950,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-09',
    receiptCode: 'HD-202609-5981',
    stationName: 'Crescent Mall Phú Mỹ Hưng',
    stationCode: 'TX-Q7-04',
    speedSummary: 'Sạc nhanh',
    techSpec: 'Trụ A2 · CCS2 120 kW',
    dateLabel: '24/09 · 19:45',
    monthKey: '2026-09',
    durationMin: 27,
    kwh: 43.0,
    energyCost: 165894,
    parkingFee: 5000,
    promoDiscount: 0,
    totalVnd: 170894,
    paymentMethod: 'Apple Pay · VCB ••4912',
    status: 'settled',
  },
  {
    id: 'rc-10',
    receiptCode: 'HD-202609-5403',
    stationName: 'Thủ Thiêm Riverfront',
    stationCode: 'TX-TD-02',
    speedSummary: 'Siêu nhanh',
    techSpec: 'Trụ S1 · CCS2 180 kW',
    dateLabel: '11/09 · 13:15',
    monthKey: '2026-09',
    durationMin: 20,
    kwh: 36.2,
    energyCost: 144438,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 144438,
    paymentMethod: 'Ví MoMo',
    status: 'settled',
  },
];

export const VEHICLE_PROFILE: VehicleProfile = {
  model: 'VinFast VF 8 Plus',
  trim: 'Phiên bản dẫn động 4 bánh',
  plate: '51K-842.19',
  vin: 'RLNVF8PL2RH048219',
  fullRangeKm: 420,
  batteryKwh: 87.7,
  maxDcKw: 150,
  connectorStandard: 'CCS2 (sạc nhanh) · Type 2 (sạc chậm)',
  ownerName: 'Nguyễn Minh Khang',
  defaultPayment: 'Apple Pay · VCB ••4912',
  odometerKm: 18420,
  batteryHealthPct: 98,
};

export function formatVnd(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('vi-VN');
  if (amount < 0) return `-${formatted} ₫`;
  return `${formatted} ₫`;
}

export function formatCompactVnd(amount: number): string {
  if (amount <= 0) return '0 ₫';
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1).replace('.', ',')}tr`;
  }
  return `${Math.round(amount / 1000)}k`;
}

export function rangeKmFromPercent(percent: number): number {
  return Math.round((percent / 100) * VEHICLE_PROFILE.fullRangeKm);
}

/** Forgiving everyday time estimate — avoids anxious ticking fake seconds */
export function formatForgivingEta(minutes: number, targetPercent: number): string {
  if (minutes <= 0) return `Đã đạt ${targetPercent}% — sẵn sàng đi tiếp`;
  if (minutes <= 4) return `Sắp xong — còn khoảng ${minutes} phút`;
  const low = Math.max(5, Math.floor(minutes / 5) * 5);
  const high = low + 5;
  return `Còn khoảng ${low}–${high} phút nữa đạt ${targetPercent}%`;
}

export function formatAvailabilityCue(station: EvStation): string {
  if (station.availablePorts === 0) return 'Tạm hết chỗ';
  if (station.availablePorts === 1) return 'Còn 1 chỗ';
  return `Trống ${station.availablePorts} chỗ`;
}
