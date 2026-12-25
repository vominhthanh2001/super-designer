export type DistrictId = 'all' | 'q1' | 'q7' | 'td';

export type SystemState = 'online' | 'loading' | 'empty' | 'offline';

export type FilterChipId = 'all' | 'fast120' | 'available' | 'freeParking';

export type ConnectorStatus = 'available' | 'in_use' | 'maintenance';

export interface StationConnector {
  id: string;
  label: string;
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
  districtLabel: string;
  distanceKm: number;
  maxPowerKw: number;
  availablePorts: number;
  totalPorts: number;
  pricePerKwh: number;
  freeParking: boolean;
  parkingNote: string;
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
  connectorLabel: string;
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
  connectorLabel: string;
  dateLabel: string;
  monthKey: string;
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
  batteryKwh: number;
  maxDcKw: number;
  connectorStandard: string;
  ownerName: string;
  defaultPayment: string;
  odometerKm: number;
  batteryHealthPct: number;
}

export const DISTRICT_OPTIONS: { value: DistrictId; label: string; shortLabel: string }[] = [
  { value: 'all', label: 'Toàn TP.HCM (6 trạm)', shortLabel: 'Toàn TP.HCM' },
  { value: 'q1', label: 'Quận 1 · Trung tâm', shortLabel: 'Quận 1 · Trung tâm' },
  { value: 'q7', label: 'Quận 7 · Phú Mỹ Hưng', shortLabel: 'Quận 7 · Phú Mỹ Hưng' },
  { value: 'td', label: 'Thủ Đức · Thảo Điền', shortLabel: 'Thủ Đức · Thảo Điền' },
];

export const SYSTEM_STATE_OPTIONS: {
  value: SystemState;
  label: string;
  tone: 'ok' | 'warn' | 'neutral' | 'bad';
}[] = [
  { value: 'online', label: 'Trực tuyến', tone: 'ok' },
  { value: 'loading', label: 'Đang tải', tone: 'warn' },
  { value: 'empty', label: 'Trống', tone: 'neutral' },
  { value: 'offline', label: 'Mất mạng', tone: 'bad' },
];

export const FILTER_CHIPS: { id: FilterChipId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fast120', label: 'Siêu nhanh ≥120kW' },
  { id: 'available', label: 'Còn cổng trống' },
  { id: 'freeParking', label: 'Miễn phí gửi xe' },
];

export const EV_STATIONS: EvStation[] = [
  {
    id: 'st-vincom-q1',
    code: 'TX-Q1-01',
    name: 'Trạm Vincom Đồng Khởi 120kW',
    shortName: 'Vincom Đồng Khởi',
    address: '72 Lê Thánh Tôn, Bến Nghé, Quận 1',
    district: 'q1',
    districtLabel: 'Quận 1 · Trung tâm',
    distanceKm: 0.6,
    maxPowerKw: 120,
    availablePorts: 3,
    totalPorts: 4,
    pricePerKwh: 3858,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe 90 phút đầu',
    mapX: 0.36,
    mapY: 0.44,
    connectors: [
      {
        id: 'vc-a2',
        label: 'CCS2 120kW · Cổng A2',
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'vc-b1',
        label: 'Type 2 22kW · Cổng B1',
        standard: 'Type 2',
        powerKw: 22,
        status: 'available',
        pricePerKwh: 3350,
      },
      {
        id: 'vc-b2',
        label: 'CCS2 60kW · Cổng B2',
        standard: 'CCS2',
        powerKw: 60,
        status: 'available',
        pricePerKwh: 3620,
      },
      {
        id: 'vc-a1',
        label: 'CCS2 120kW · Cổng A1',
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
    name: 'Trạm Thủ Thiêm Riverfront 180kW',
    shortName: 'Thủ Thiêm Riverfront',
    address: '10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức',
    district: 'td',
    districtLabel: 'Thủ Đức · Thảo Điền',
    distanceKm: 1.8,
    maxPowerKw: 180,
    availablePorts: 4,
    totalPorts: 6,
    pricePerKwh: 3990,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe khi sạc',
    mapX: 0.62,
    mapY: 0.45,
    connectors: [
      {
        id: 'tt-s1',
        label: 'CCS2 180kW · Cổng S1',
        standard: 'CCS2',
        powerKw: 180,
        status: 'available',
        pricePerKwh: 3990,
      },
      {
        id: 'tt-a2',
        label: 'CCS2 120kW · Cổng A2',
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'tt-b1',
        label: 'Type 2 22kW · Cổng B1',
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
    name: 'Trạm Sala Đại Quang Minh 60kW',
    shortName: 'Sala Đại Quang Minh',
    address: '10 Nguyễn Cơ Thạch, An Lợi Đông, TP. Thủ Đức',
    district: 'td',
    districtLabel: 'Thủ Đức · Thảo Điền',
    distanceKm: 2.4,
    maxPowerKw: 60,
    availablePorts: 2,
    totalPorts: 4,
    pricePerKwh: 3620,
    freeParking: true,
    parkingNote: 'Miễn phí bãi đỗ nổi',
    mapX: 0.8,
    mapY: 0.65,
    connectors: [
      {
        id: 'sl-c1',
        label: 'CCS2 60kW · Cổng C1',
        standard: 'CCS2',
        powerKw: 60,
        status: 'available',
        pricePerKwh: 3620,
      },
      {
        id: 'sl-b1',
        label: 'Type 2 22kW · Cổng B1',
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
    name: 'Trạm Crescent Mall 120kW',
    shortName: 'Crescent Mall',
    address: '101 Tôn Dật Tiên, Tân Phú, Quận 7',
    district: 'q7',
    districtLabel: 'Quận 7 · Phú Mỹ Hưng',
    distanceKm: 5.1,
    maxPowerKw: 120,
    availablePorts: 1,
    totalPorts: 4,
    pricePerKwh: 3858,
    freeParking: false,
    parkingNote: 'Phí hầm xe 5.000 ₫/lượt',
    mapX: 0.48,
    mapY: 0.82,
    connectors: [
      {
        id: 'cm-a2',
        label: 'CCS2 120kW · Cổng A2',
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'cm-b1',
        label: 'Type 2 22kW · Cổng B1',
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
    name: 'Trạm Thảo Điền Pearl 60kW',
    shortName: 'Thảo Điền Pearl',
    address: '12 Quốc Hương, Thảo Điền, TP. Thủ Đức',
    district: 'td',
    districtLabel: 'Thủ Đức · Thảo Điền',
    distanceKm: 4.6,
    maxPowerKw: 60,
    availablePorts: 0,
    totalPorts: 3,
    pricePerKwh: 3620,
    freeParking: true,
    parkingNote: 'Miễn phí gửi xe 60 phút',
    mapX: 0.79,
    mapY: 0.23,
    connectors: [
      {
        id: 'td-c1',
        label: 'CCS2 60kW · Cổng C1',
        standard: 'CCS2',
        powerKw: 60,
        status: 'in_use',
        pricePerKwh: 3620,
      },
      {
        id: 'td-b1',
        label: 'Type 2 22kW · Cổng B1',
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
    name: 'Trạm Sân bay Tân Sơn Nhất 180kW',
    shortName: 'Sân bay Tân Sơn Nhất',
    address: 'Đường Trường Sơn, Phường 2, Cửa ngõ Trung tâm',
    district: 'q1',
    districtLabel: 'Quận 1 · Trung tâm',
    distanceKm: 6.2,
    maxPowerKw: 180,
    availablePorts: 5,
    totalPorts: 6,
    pricePerKwh: 4150,
    freeParking: false,
    parkingNote: 'Phí bãi sân bay 10.000 ₫/lượt',
    mapX: 0.22,
    mapY: 0.21,
    connectors: [
      {
        id: 'tsn-s1',
        label: 'CCS2 180kW · Cổng S1',
        standard: 'CCS2',
        powerKw: 180,
        status: 'available',
        pricePerKwh: 4150,
      },
      {
        id: 'tsn-a2',
        label: 'CCS2 120kW · Cổng A2',
        standard: 'CCS2',
        powerKw: 120,
        status: 'available',
        pricePerKwh: 3858,
      },
      {
        id: 'tsn-b1',
        label: 'Type 2 22kW · Cổng B1',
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
  stationName: 'Trạm Vincom Đồng Khởi 120kW',
  stationCode: 'TX-Q1-01',
  connectorId: 'vc-a2',
  connectorLabel: 'CCS2 120kW · Cổng A2',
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

export const RECEIPT_MONTH_OPTIONS = [
  { value: 'all', label: 'Tất cả tháng' },
  { value: '2026-12', label: 'Tháng 12/2026' },
  { value: '2026-11', label: 'Tháng 11/2026' },
  { value: '2026-10', label: 'Tháng 10/2026' },
];

export const INITIAL_RECEIPTS: ChargingReceipt[] = [
  {
    id: 'rc-01',
    receiptCode: 'HD-202612-8841',
    stationName: 'Trạm Thủ Thiêm Riverfront 180kW',
    stationCode: 'TX-TD-02',
    connectorLabel: 'CCS2 180kW · Cổng S1',
    dateLabel: '23/12/2026 · 19:14',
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
    stationName: 'Trạm Sân bay Tân Sơn Nhất 180kW',
    stationCode: 'TX-TB-06',
    connectorLabel: 'CCS2 120kW · Cổng A2',
    dateLabel: '18/12/2026 · 07:42',
    monthKey: '2026-12',
    durationMin: 19,
    kwh: 31.2,
    energyCost: 120370,
    parkingFee: 10000,
    promoDiscount: 0,
    totalVnd: 130370,
    paymentMethod: 'MoMo Liên kết',
    status: 'settled',
  },
  {
    id: 'rc-03',
    receiptCode: 'HD-202612-8215',
    stationName: 'Trạm Sala Đại Quang Minh 60kW',
    stationCode: 'TX-TD-03',
    connectorLabel: 'Type 2 22kW · Cổng B1',
    dateLabel: '09/12/2026 · 12:05',
    monthKey: '2026-12',
    durationMin: 4,
    kwh: 0,
    energyCost: 0,
    parkingFee: 0,
    promoDiscount: 0,
    totalVnd: 0,
    paymentMethod: 'Ưu đãi kiểm tra cổng',
    status: 'promo_zero',
  },
  {
    id: 'rc-04',
    receiptCode: 'HD-202611-7932',
    stationName: 'Trạm Crescent Mall 120kW',
    stationCode: 'TX-Q7-04',
    connectorLabel: 'CCS2 120kW · Cổng A2',
    dateLabel: '27/11/2026 · 20:30',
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
    stationName: 'Trạm Vincom Đồng Khởi 120kW',
    stationCode: 'TX-Q1-01',
    connectorLabel: 'CCS2 120kW · Cổng A2',
    dateLabel: '14/11/2026 · 14:18',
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
    receiptCode: 'HD-202610-6904',
    stationName: 'Trạm Thảo Điền Pearl 60kW',
    stationCode: 'TX-TD-05',
    connectorLabel: 'CCS2 60kW · Cổng C1',
    dateLabel: '22/10/2026 · 18:02',
    monthKey: '2026-10',
    durationMin: 36,
    kwh: 29.4,
    energyCost: 106428,
    parkingFee: 0,
    promoDiscount: -12000,
    totalVnd: 94428,
    paymentMethod: 'MoMo Liên kết',
    status: 'settled',
  },
];

export const VEHICLE_PROFILE: VehicleProfile = {
  model: 'VinFast VF 8 Plus',
  trim: 'AWD · Bản CATL 87.7 kWh',
  plate: '51K-842.19',
  vin: 'RLNVF8PL2RH048219',
  batteryKwh: 87.7,
  maxDcKw: 150,
  connectorStandard: 'CCS2 (DC) · Type 2 (AC)',
  ownerName: 'Nguyễn Minh Khang',
  defaultPayment: 'Apple Pay · VCB ••4912',
  odometerKm: 18420,
  batteryHealthPct: 98.4,
};

export function formatVnd(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('vi-VN');
  if (amount < 0) return `-${formatted} ₫`;
  return `${formatted} ₫`;
}
