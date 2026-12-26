export type DistrictId =
  | 'all'
  | 'embarcadero'
  | 'soma'
  | 'mission-bay'
  | 'hayes-valley'
  | 'dogpatch';

export type PreviewMode = 'normal' | 'loading' | 'empty' | 'offline';

export type FilterChipId = 'all' | 'available' | 'fast20';

export type ConnectorStatus = 'available' | 'in_use' | 'maintenance';

export interface StationConnector {
  id: string;
  bayName: string;
  humanSpeedLabel: string;
  estMinutesTo80: number;
  standard: 'CCS / NACS' | 'J1772';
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
  distanceMi: number;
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
  /** Normalized map coordinates inside San Francisco canvas (0..1) */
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
  totalUsd: number;
  paymentMethod: string;
  status: 'settled' | 'promo_zero';
}

export interface VehicleProfile {
  model: string;
  trim: string;
  plate: string;
  vin: string;
  fullRangeMi: number;
  batteryKwh: number;
  maxDcKw: number;
  connectorStandard: string;
  ownerName: string;
  defaultPayment: string;
  odometerMi: number;
  batteryHealthPct: number;
}

export const FILTER_CHIPS: { id: FilterChipId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Open now' },
  { id: 'fast20', label: 'Fast ~20m' },
];

export const EV_STATIONS: EvStation[] = [
  {
    id: 'st-embarcadero-plaza',
    code: 'VW-SF-01',
    name: 'Embarcadero Plaza',
    shortName: 'Embarcadero Plaza',
    address: '101 Embarcadero Blvd, Embarcadero',
    district: 'embarcadero',
    districtName: 'Embarcadero',
    distanceMi: 0.6,
    driveMinutes: 4,
    fastChargeMinutes: 18,
    speedSummary: 'Fast ~18m',
    maxPowerKw: 150,
    availablePorts: 3,
    totalPorts: 4,
    pricePerKwh: 0.36,
    freeParking: true,
    parkingNote: 'Free garage parking for first 90 min',
    amenityNote: 'Level P2 · Espresso bar & restrooms',
    mapX: 0.62,
    mapY: 0.22,
    connectors: [
      {
        id: 'ep-a2',
        bayName: 'Bay A2',
        humanSpeedLabel: 'Fast ~18 min',
        estMinutesTo80: 18,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'available',
        pricePerKwh: 0.36,
      },
      {
        id: 'ep-b2',
        bayName: 'Bay B2',
        humanSpeedLabel: 'Standard ~30 min',
        estMinutesTo80: 30,
        standard: 'CCS / NACS',
        powerKw: 62,
        status: 'available',
        pricePerKwh: 0.32,
      },
      {
        id: 'ep-b1',
        bayName: 'Bay B1',
        humanSpeedLabel: 'Steady Level 2',
        estMinutesTo80: 95,
        standard: 'J1772',
        powerKw: 19,
        status: 'available',
        pricePerKwh: 0.28,
      },
      {
        id: 'ep-a1',
        bayName: 'Bay A1',
        humanSpeedLabel: 'Fast ~18 min',
        estMinutesTo80: 18,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'in_use',
        pricePerKwh: 0.36,
      },
    ],
  },
  {
    id: 'st-mission-bay-hub',
    code: 'VW-SF-02',
    name: 'Mission Bay Hub',
    shortName: 'Mission Bay Hub',
    address: '1600 Owens St, Mission Bay',
    district: 'mission-bay',
    districtName: 'Mission Bay',
    distanceMi: 1.8,
    driveMinutes: 9,
    fastChargeMinutes: 15,
    speedSummary: 'Ultra-Fast ~15m',
    maxPowerKw: 250,
    availablePorts: 5,
    totalPorts: 6,
    pricePerKwh: 0.38,
    freeParking: true,
    parkingNote: 'Free lot parking while charging',
    amenityNote: 'Open solar canopy · Wide pull-through bays',
    mapX: 0.67,
    mapY: 0.66,
    connectors: [
      {
        id: 'mb-s1',
        bayName: 'Bay S1',
        humanSpeedLabel: 'Ultra-Fast ~15 min',
        estMinutesTo80: 15,
        standard: 'CCS / NACS',
        powerKw: 250,
        status: 'available',
        pricePerKwh: 0.38,
      },
      {
        id: 'mb-a2',
        bayName: 'Bay A2',
        humanSpeedLabel: 'Fast ~18 min',
        estMinutesTo80: 18,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'available',
        pricePerKwh: 0.36,
      },
      {
        id: 'mb-b1',
        bayName: 'Bay B1',
        humanSpeedLabel: 'Steady Level 2',
        estMinutesTo80: 95,
        standard: 'J1772',
        powerKw: 19,
        status: 'available',
        pricePerKwh: 0.28,
      },
    ],
  },
  {
    id: 'st-soma-tech-park',
    code: 'VW-SF-03',
    name: 'SoMa Tech Park',
    shortName: 'SoMa Tech Park',
    address: '548 Townsend St, SoMa',
    district: 'soma',
    districtName: 'SoMa',
    distanceMi: 1.3,
    driveMinutes: 7,
    fastChargeMinutes: 15,
    speedSummary: 'Ultra-Fast ~15m',
    maxPowerKw: 250,
    availablePorts: 4,
    totalPorts: 6,
    pricePerKwh: 0.36,
    freeParking: true,
    parkingNote: 'Validated garage entry during charge',
    amenityNote: 'Courtyard seating · Bakery next door',
    mapX: 0.32,
    mapY: 0.51,
    connectors: [
      {
        id: 'sm-s1',
        bayName: 'Bay S1',
        humanSpeedLabel: 'Ultra-Fast ~15 min',
        estMinutesTo80: 15,
        standard: 'CCS / NACS',
        powerKw: 250,
        status: 'available',
        pricePerKwh: 0.36,
      },
      {
        id: 'sm-a2',
        bayName: 'Bay A2',
        humanSpeedLabel: 'Fast ~20 min',
        estMinutesTo80: 20,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'available',
        pricePerKwh: 0.36,
      },
      {
        id: 'sm-b1',
        bayName: 'Bay B1',
        humanSpeedLabel: 'Steady Level 2',
        estMinutesTo80: 95,
        standard: 'J1772',
        powerKw: 19,
        status: 'available',
        pricePerKwh: 0.28,
      },
    ],
  },
  {
    id: 'st-ferry-building-south',
    code: 'VW-SF-04',
    name: 'Ferry Building South',
    shortName: 'Ferry Building South',
    address: '1 Ferry Building, Embarcadero',
    district: 'embarcadero',
    districtName: 'Embarcadero',
    distanceMi: 0.9,
    driveMinutes: 6,
    fastChargeMinutes: 20,
    speedSummary: 'Fast ~20m',
    maxPowerKw: 150,
    availablePorts: 0,
    totalPorts: 4,
    pricePerKwh: 0.36,
    freeParking: false,
    parkingNote: 'Waterfront lot $3.00 flat entry',
    amenityNote: 'South apron · Typically clears within 12 min',
    mapX: 0.8,
    mapY: 0.4,
    connectors: [
      {
        id: 'fb-a1',
        bayName: 'Bay A1',
        humanSpeedLabel: 'Fast ~20 min',
        estMinutesTo80: 20,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'in_use',
        pricePerKwh: 0.36,
      },
      {
        id: 'fb-b1',
        bayName: 'Bay B1',
        humanSpeedLabel: 'Standard ~30 min',
        estMinutesTo80: 30,
        standard: 'CCS / NACS',
        powerKw: 62,
        status: 'in_use',
        pricePerKwh: 0.32,
      },
    ],
  },
  {
    id: 'st-hayes-green',
    code: 'VW-SF-05',
    name: 'Hayes Green',
    shortName: 'Hayes Green',
    address: '432 Octavia St, Hayes Valley',
    district: 'hayes-valley',
    districtName: 'Hayes Valley',
    distanceMi: 2.1,
    driveMinutes: 11,
    fastChargeMinutes: 30,
    speedSummary: 'Standard ~30m',
    maxPowerKw: 62,
    availablePorts: 1,
    totalPorts: 4,
    pricePerKwh: 0.34,
    freeParking: true,
    parkingNote: 'Free 60 min street-side bay',
    amenityNote: 'Steps from Patricia’s Green & cafes',
    mapX: 0.21,
    mapY: 0.27,
    connectors: [
      {
        id: 'hg-c1',
        bayName: 'Bay C1',
        humanSpeedLabel: 'Standard ~30 min',
        estMinutesTo80: 30,
        standard: 'CCS / NACS',
        powerKw: 62,
        status: 'available',
        pricePerKwh: 0.34,
      },
      {
        id: 'hg-b1',
        bayName: 'Bay B1',
        humanSpeedLabel: 'Steady Level 2',
        estMinutesTo80: 95,
        standard: 'J1772',
        powerKw: 19,
        status: 'in_use',
        pricePerKwh: 0.28,
      },
    ],
  },
  {
    id: 'st-dogpatch-depot',
    code: 'VW-SF-06',
    name: 'Dogpatch Depot',
    shortName: 'Dogpatch Depot',
    address: '2240 3rd St, Dogpatch',
    district: 'dogpatch',
    districtName: 'Dogpatch',
    distanceMi: 1.6,
    driveMinutes: 8,
    fastChargeMinutes: 20,
    speedSummary: 'Fast ~20m',
    maxPowerKw: 150,
    availablePorts: 2,
    totalPorts: 4,
    pricePerKwh: 0.36,
    freeParking: true,
    parkingNote: 'Free open-air courtyard parking',
    amenityNote: '24/7 access · Near Crane Cove Park',
    mapX: 0.44,
    mapY: 0.87,
    connectors: [
      {
        id: 'dp-a2',
        bayName: 'Bay A2',
        humanSpeedLabel: 'Fast ~20 min',
        estMinutesTo80: 20,
        standard: 'CCS / NACS',
        powerKw: 150,
        status: 'available',
        pricePerKwh: 0.36,
      },
      {
        id: 'dp-b2',
        bayName: 'Bay B2',
        humanSpeedLabel: 'Standard ~30 min',
        estMinutesTo80: 30,
        standard: 'CCS / NACS',
        powerKw: 62,
        status: 'available',
        pricePerKwh: 0.32,
      },
    ],
  },
];

export const INITIAL_ACTIVE_SESSION: ActiveChargeSession = {
  sessionCode: 'VW-2612-094',
  stationId: 'st-mission-bay-hub',
  stationName: 'Mission Bay Hub',
  stationCode: 'VW-SF-02',
  connectorId: 'mb-s1',
  bayName: 'Bay S1',
  humanSpeedLabel: 'Fast charging',
  techSpec: 'CCS / NACS · 250 kW',
  targetPercent: 80,
  startPercent: 24,
  currentPercent: 63,
  powerKw: 118.4,
  kwhDelivered: 30.0,
  pricePerKwh: 0.38,
  elapsedMinutes: 15,
  startedAt: '4:42 PM',
  paymentMethod: 'Apple Pay · Chase ••4912',
};

export const CHART_MONTHS: {
  key: '2026-09' | '2026-10' | '2026-11' | '2026-12';
  shortLabel: string;
  fullLabel: string;
}[] = [
  { key: '2026-09', shortLabel: 'Sep', fullLabel: 'September' },
  { key: '2026-10', shortLabel: 'Oct', fullLabel: 'October' },
  { key: '2026-11', shortLabel: 'Nov', fullLabel: 'November' },
  { key: '2026-12', shortLabel: 'Dec', fullLabel: 'December' },
];

export const INITIAL_RECEIPTS: ChargingReceipt[] = [
  {
    id: 'rc-01',
    receiptCode: 'RC-2612-8841',
    stationName: 'Embarcadero Plaza',
    stationCode: 'VW-SF-01',
    speedSummary: 'Fast',
    techSpec: 'Bay A2 · CCS / NACS 150 kW',
    dateLabel: 'Dec 23 · 7:14 PM',
    monthKey: '2026-12',
    durationMin: 22,
    kwh: 41.5,
    energyCost: 14.94,
    parkingFee: 0,
    promoDiscount: -2.0,
    totalUsd: 12.94,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-02',
    receiptCode: 'RC-2612-8609',
    stationName: 'Mission Bay Hub',
    stationCode: 'VW-SF-02',
    speedSummary: 'Ultra-Fast',
    techSpec: 'Bay S1 · CCS / NACS 250 kW',
    dateLabel: 'Dec 18 · 8:42 AM',
    monthKey: '2026-12',
    durationMin: 16,
    kwh: 38.0,
    energyCost: 14.44,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 14.44,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-03',
    receiptCode: 'RC-2612-8215',
    stationName: 'Dogpatch Depot',
    stationCode: 'VW-SF-06',
    speedSummary: 'Bay check',
    techSpec: 'Bay B2 · CCS / NACS 62 kW',
    dateLabel: 'Dec 9 · 12:05 PM',
    monthKey: '2026-12',
    durationMin: 3,
    kwh: 0,
    energyCost: 0,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 0,
    paymentMethod: 'Complimentary credit',
    status: 'promo_zero',
  },
  {
    id: 'rc-04',
    receiptCode: 'RC-2611-7932',
    stationName: 'Ferry Building South',
    stationCode: 'VW-SF-04',
    speedSummary: 'Fast',
    techSpec: 'Bay A1 · CCS / NACS 150 kW',
    dateLabel: 'Nov 27 · 6:30 PM',
    monthKey: '2026-11',
    durationMin: 24,
    kwh: 36.5,
    energyCost: 13.14,
    parkingFee: 3.0,
    promoDiscount: -1.5,
    totalUsd: 14.64,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-05',
    receiptCode: 'RC-2611-7410',
    stationName: 'SoMa Tech Park',
    stationCode: 'VW-SF-03',
    speedSummary: 'Ultra-Fast',
    techSpec: 'Bay S1 · CCS / NACS 250 kW',
    dateLabel: 'Nov 14 · 2:18 PM',
    monthKey: '2026-11',
    durationMin: 17,
    kwh: 34.0,
    energyCost: 12.24,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 12.24,
    paymentMethod: 'Visa ••8814',
    status: 'settled',
  },
  {
    id: 'rc-06',
    receiptCode: 'RC-2611-7120',
    stationName: 'Embarcadero Plaza',
    stationCode: 'VW-SF-01',
    speedSummary: 'Fast',
    techSpec: 'Bay A2 · CCS / NACS 150 kW',
    dateLabel: 'Nov 3 · 5:50 PM',
    monthKey: '2026-11',
    durationMin: 15,
    kwh: 28.0,
    energyCost: 10.08,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 10.08,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-07',
    receiptCode: 'RC-2610-6904',
    stationName: 'Hayes Green',
    stationCode: 'VW-SF-05',
    speedSummary: 'Standard',
    techSpec: 'Bay C1 · CCS / NACS 62 kW',
    dateLabel: 'Oct 22 · 6:02 PM',
    monthKey: '2026-10',
    durationMin: 34,
    kwh: 32.0,
    energyCost: 10.88,
    parkingFee: 0,
    promoDiscount: -1.5,
    totalUsd: 9.38,
    paymentMethod: 'Visa ••8814',
    status: 'settled',
  },
  {
    id: 'rc-08',
    receiptCode: 'RC-2610-6412',
    stationName: 'SoMa Tech Park',
    stationCode: 'VW-SF-03',
    speedSummary: 'Ultra-Fast',
    techSpec: 'Bay S1 · CCS / NACS 250 kW',
    dateLabel: 'Oct 8 · 9:20 AM',
    monthKey: '2026-10',
    durationMin: 21,
    kwh: 44.5,
    energyCost: 16.02,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 16.02,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-09',
    receiptCode: 'RC-2609-5981',
    stationName: 'Ferry Building South',
    stationCode: 'VW-SF-04',
    speedSummary: 'Fast',
    techSpec: 'Bay A1 · CCS / NACS 150 kW',
    dateLabel: 'Sep 24 · 7:45 PM',
    monthKey: '2026-09',
    durationMin: 25,
    kwh: 42.0,
    energyCost: 15.12,
    parkingFee: 3.0,
    promoDiscount: 0,
    totalUsd: 18.12,
    paymentMethod: 'Apple Pay · Chase ••4912',
    status: 'settled',
  },
  {
    id: 'rc-10',
    receiptCode: 'RC-2609-5403',
    stationName: 'Mission Bay Hub',
    stationCode: 'VW-SF-02',
    speedSummary: 'Ultra-Fast',
    techSpec: 'Bay S1 · CCS / NACS 250 kW',
    dateLabel: 'Sep 11 · 1:15 PM',
    monthKey: '2026-09',
    durationMin: 18,
    kwh: 39.5,
    energyCost: 15.01,
    parkingFee: 0,
    promoDiscount: 0,
    totalUsd: 15.01,
    paymentMethod: 'Visa ••8814',
    status: 'settled',
  },
];

export const VEHICLE_PROFILE: VehicleProfile = {
  model: 'Hyundai Ioniq 5 Limited',
  trim: 'Dual Motor AWD',
  plate: '9EVK418',
  vin: 'KM8KRDDF2RU284910',
  fullRangeMi: 303,
  batteryKwh: 77.4,
  maxDcKw: 235,
  connectorStandard: 'CCS / NACS (Fast) · J1772 (Level 2)',
  ownerName: 'Daniel Park',
  defaultPayment: 'Apple Pay · Chase ••4912',
  odometerMi: 14820,
  batteryHealthPct: 98,
};

export const PAYMENT_METHODS: { value: string; label: string; dotClass: string }[] = [
  { value: 'Apple Pay · Chase ••4912', label: 'Apple Pay · Chase ••4912', dotClass: 'bg-accent' },
  { value: 'Visa ••8814', label: 'Visa ••8814', dotClass: 'bg-ink-muted' },
  { value: 'VoltWay Wallet · $42.50', label: 'VoltWay Wallet · $42.50', dotClass: 'bg-status-ok' },
];

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COMPACT_USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatUsd(amount: number): string {
  return USD_FORMATTER.format(amount);
}

export function formatCompactUsd(amount: number): string {
  if (amount <= 0) return '$0';
  return COMPACT_USD_FORMATTER.format(Math.round(amount));
}

export function rangeMiFromPercent(percent: number): number {
  return Math.round((percent / 100) * VEHICLE_PROFILE.fullRangeMi);
}

/** Forgiving everyday time estimate — avoids anxious ticking fake seconds */
export function formatForgivingEta(minutes: number, targetPercent: number): string {
  if (minutes <= 0) return `Reached ${targetPercent}% — ready to drive`;
  if (minutes <= 4) return `Almost done — about ${minutes} min left`;
  const low = Math.max(5, Math.floor(minutes / 5) * 5);
  const high = low + 5;
  return `About ${low}–${high} min to ${targetPercent}%`;
}

export function formatAvailabilityCue(station: EvStation): string {
  if (station.availablePorts === 0) return 'Full';
  if (station.availablePorts === 1) return '1 left';
  return `${station.availablePorts} open`;
}
