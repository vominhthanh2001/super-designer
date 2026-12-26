import type {
  DeviceKind,
  HourlyEnergyPoint,
  RoomId,
  SmartDevice,
  SmartHubProfile,
} from '../types';

export const BLENDED_RATE_USD = 0.21;
export const LIVE_COMFORT_CAP_USD_PER_HR = 0.75;

export const ROOM_LABELS: Record<RoomId, string> = {
  living: 'Living Room',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
};

export const ROOM_ORDER: RoomId[] = ['living', 'bedroom', 'kitchen'];

export const TIMER_OPTIONS: { id: SmartDevice['timer']; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: '30m', label: '30 min' },
  { id: '1h', label: '1 hr' },
  { id: '2h', label: '2 hr' },
];

export const UTILITY_TIER_META = {
  offpeak: { label: 'Off-peak', rateUsd: 0.13, color: '#7FA69B' },
  normal: { label: 'Standard', rateUsd: 0.21, color: '#1E5E52' },
  peak: { label: 'Peak rate', rateUsd: 0.36, color: '#C47622' },
} as const;

export interface DevicePreset {
  label: string;
  sublabel?: string;
  value: number;
}

export function getDevicePresets(kind: DeviceKind): DevicePreset[] {
  switch (kind) {
    case 'ac':
      return [
        { label: 'Deep Cool', sublabel: '68°F', value: 68 },
        { label: 'Comfort', sublabel: '72°F', value: 72 },
        { label: 'Eco Save', sublabel: '76°F', value: 76 },
      ];
    case 'light':
      return [
        { label: 'Soft Dim', sublabel: '30%', value: 30 },
        { label: 'Warm', sublabel: '75%', value: 75 },
        { label: 'Bright', sublabel: '100%', value: 100 },
      ];
    case 'curtain':
      return [
        { label: 'Closed', sublabel: '0%', value: 0 },
        { label: 'Half Open', sublabel: '50%', value: 50 },
        { label: 'Full Open', sublabel: '100%', value: 100 },
      ];
    case 'heater':
      return [
        { label: 'Mild', sublabel: '110°F', value: 110 },
        { label: 'Shower', sublabel: '120°F', value: 120 },
        { label: 'Hot', sublabel: '132°F', value: 132 },
      ];
    case 'purifier':
      return [
        { label: 'Quiet', sublabel: '30%', value: 30 },
        { label: 'Auto', sublabel: '55%', value: 55 },
        { label: 'Turbo', sublabel: '85%', value: 85 },
      ];
    case 'outlet':
      return [
        { label: 'Low', sublabel: 'Simmer', value: 800 },
        { label: 'Medium', sublabel: 'Cook', value: 1400 },
        { label: 'High', sublabel: 'Boil', value: 2000 },
      ];
  }
}

export function getDeviceWatts(device: SmartDevice): number {
  if (!device.isOn) return 0;
  if (device.kind === 'curtain') return 0;
  if (device.kind === 'ac') {
    const delta = 72 - device.value;
    return Math.max(
      480,
      Math.min(device.ratedMaxWatts, Math.round(device.baseWatts + delta * 45))
    );
  }
  if (device.kind === 'light') {
    return Math.max(12, Math.round((device.value / 100) * device.ratedMaxWatts));
  }
  if (device.kind === 'purifier') {
    return Math.max(25, Math.round((device.value / 100) * device.ratedMaxWatts));
  }
  if (device.kind === 'heater') {
    const factor =
      0.72 + ((device.value - device.min) / (device.max - device.min)) * 0.28;
    return Math.round(device.ratedMaxWatts * factor);
  }
  if (device.kind === 'outlet') {
    return Math.round(device.value);
  }
  return device.baseWatts;
}

export function getHourlyCostUsd(watts: number): number {
  if (watts <= 0) return 0;
  return (watts / 1000) * BLENDED_RATE_USD;
}

/** Human-friendly everyday comfort phrase (zero raw Watt/kW jargon on browse cards) */
export function getDeviceHumanStatus(device: SmartDevice): string {
  if (!device.isOn) {
    if (device.kind === 'curtain') return 'Closed';
    if (device.kind === 'outlet') return 'Safely off';
    return 'Off';
  }
  if (device.kind === 'ac') {
    if (device.value <= 69) return `Crisp ${device.value}°F`;
    if (device.value <= 74) return `Cool ${device.value}°F`;
    return `Eco ${device.value}°F`;
  }
  if (device.kind === 'light') {
    if (device.value <= 35) return `Soft ${device.value}%`;
    if (device.value <= 80) return `Warm ${device.value}%`;
    return `Bright ${device.value}%`;
  }
  if (device.kind === 'purifier') {
    if (device.value <= 35) return 'Quiet';
    if (device.value <= 65) return 'Auto';
    return 'Turbo';
  }
  if (device.kind === 'curtain') {
    if (device.value <= 10) return 'Closed';
    if (device.value >= 90) return 'Fully open';
    return `Open ${device.value}%`;
  }
  if (device.kind === 'heater') {
    if (device.value <= 112) return `Mild ${device.value}°F`;
    if (device.value <= 125) return `Warm ${device.value}°F`;
    return `Hot ${device.value}°F`;
  }
  if (device.kind === 'outlet') {
    if (device.value <= 1000) return 'Low heat';
    if (device.value <= 1500) return 'Medium heat';
    return 'High heat';
  }
  return 'On';
}

export function getRoomComfortSummary(
  roomId: RoomId,
  devices: SmartDevice[]
): string {
  const roomDevices = devices.filter((d) => d.room === roomId);
  const active = roomDevices.filter((d) => d.isOn);
  if (active.length === 0) return 'All off';
  const activeAc = active.find((d) => d.kind === 'ac');
  if (activeAc) {
    return `${active.length} active · Cool ${activeAc.value}°F`;
  }
  const activeHeater = active.find((d) => d.kind === 'heater');
  if (activeHeater) {
    return `${active.length} active · Heating water`;
  }
  return `${active.length}/${roomDevices.length} active`;
}

export function getClimateComfortWord(tempF: number, humidityPct: number): string {
  if (tempF <= 66) return humidityPct >= 68 ? 'Cool & damp' : 'Crisp & cozy';
  if (tempF <= 75) return humidityPct >= 68 ? 'Cool & humid' : 'Comfortably cool';
  return 'Slightly warm';
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatLiveHourlyUsd(usdPerHr: number): string {
  const safe = Math.max(0, usdPerHr);
  return `${formatUsd(safe)}/hr`;
}

export function formatSignedHourlyDelta(deltaUsdPerHr: number): string {
  const sign = deltaUsdPerHr < 0 ? '-' : '+';
  const abs = Math.abs(deltaUsdPerHr);
  return `${sign}${formatUsd(abs)}/hr`;
}

export function formatApproxHourlyUsd(watts: number): string {
  if (watts <= 0) return 'Minimal standby';
  const usd = getHourlyCostUsd(watts);
  if (usd < 0.02) return 'Under $0.02/hr';
  return `About ${formatUsd(usd)}/hr`;
}

export function formatWatts(watts: number): string {
  return `${watts.toLocaleString('en-US')} W`;
}

export function formatHour12(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return '12 AM';
  if (h === 12) return '12 PM';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export function computeTotalWatts(devices: SmartDevice[]): number {
  return devices.reduce((sum, d) => sum + getDeviceWatts(d), 0);
}

export function computeTotalKw(devices: SmartDevice[]): number {
  return Number((computeTotalWatts(devices) / 1000).toFixed(2));
}

function buildHourlySeries(pattern: number[]): HourlyEnergyPoint[] {
  return pattern.map((kwh, hour) => {
    const isPeak = hour >= 16 && hour <= 20;
    const isOffpeak = hour >= 22 || hour <= 4;
    const tier: HourlyEnergyPoint['tier'] = isPeak
      ? 'peak'
      : isOffpeak
        ? 'offpeak'
        : 'normal';
    return {
      hour,
      label: formatHour12(hour),
      kwh,
      tier,
      rateUsd: UTILITY_TIER_META[tier].rateUsd,
    };
  });
}

export const INITIAL_HUBS: SmartHubProfile[] = [
  {
    id: 'oakwood-apt',
    name: 'Oakwood Apt',
    shortName: 'Oakwood',
    ambientTempF: 72,
    humidityPct: 48,
    baseTodayKwh: 8.8,
    yesterdayKwh: 10.2,
    dailyBudgetUsd: 3.0,
    localIp: '192.168.10.42',
    matterCode: '3497-011-2332',
    hubModel: 'Hearth Hub M3',
    firmware: 'v2.4.8',
    devices: [
      {
        id: 'oa-ac-living',
        name: 'Living AC',
        room: 'living',
        kind: 'ac',
        isOn: true,
        value: 72,
        min: 64,
        max: 82,
        step: 1,
        unit: '°F',
        baseWatts: 1180,
        ratedMaxWatts: 1800,
        todayKwh: 4.2,
        timer: 'off',
        matterId: 'HH-OA-AC01',
      },
      {
        id: 'oa-light-ceiling',
        name: 'Ceiling Light',
        room: 'living',
        kind: 'light',
        isOn: true,
        value: 75,
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 110,
        ratedMaxWatts: 147,
        todayKwh: 0.9,
        timer: 'off',
        matterId: 'HH-OA-LT02',
      },
      {
        id: 'oa-hepa-bed',
        name: 'Air Purifier',
        room: 'bedroom',
        kind: 'purifier',
        isOn: true,
        value: 30,
        min: 20,
        max: 100,
        step: 5,
        unit: '%',
        modeLabel: 'Quiet',
        baseWatts: 48,
        ratedMaxWatts: 160,
        todayKwh: 1.0,
        timer: 'off',
        matterId: 'HH-OA-AP03',
      },
      {
        id: 'oa-heater-bath',
        name: 'Water Heater',
        room: 'bedroom',
        kind: 'heater',
        isOn: false,
        value: 120,
        min: 105,
        max: 140,
        step: 1,
        unit: '°F',
        baseWatts: 1950,
        ratedMaxWatts: 2200,
        todayKwh: 1.4,
        timer: '30m',
        matterId: 'HH-OA-WH04',
        guestLockable: true,
      },
      {
        id: 'oa-curtain-balcony',
        name: 'Balcony Shades',
        room: 'living',
        kind: 'curtain',
        isOn: true,
        value: 60,
        min: 0,
        max: 100,
        step: 10,
        unit: '%',
        baseWatts: 0,
        ratedMaxWatts: 35,
        todayKwh: 0.1,
        timer: 'off',
        matterId: 'HH-OA-SH05',
      },
      {
        id: 'oa-outlet-kitchen',
        name: 'Kitchen Range',
        room: 'kitchen',
        kind: 'outlet',
        isOn: false,
        value: 1400,
        min: 600,
        max: 2000,
        step: 200,
        unit: 'W',
        baseWatts: 1400,
        ratedMaxWatts: 2000,
        todayKwh: 1.2,
        timer: 'off',
        matterId: 'HH-OA-KR06',
        guestLockable: true,
      },
    ],
    hourlyEnergy: buildHourlySeries([
      0.18, 0.16, 0.15, 0.14, 0.17, 0.22, 0.34, 0.44,
      0.38, 0.34, 0.36, 0.41, 0.48, 0.52, 0.49, 0.44,
      0.46, 0.58, 0.69, 0.74, 0.62, 0.42, 0.28, 0.21,
    ]),
    automations: [
      {
        id: 'auto-balcony-ac',
        title: 'Pause AC when balcony door opens',
        plainSummary: 'Pauses cooling after 5 min open to avoid wasting energy',
        roomLabel: 'Living Room',
        enabled: true,
        lastRun: 'Ran at 2:12 PM',
      },
      {
        id: 'auto-hallway-light',
        title: 'Evening welcome lighting',
        plainSummary: 'Turns on at 6:30 PM and gently dims off at 11:00 PM',
        roomLabel: 'Living Room',
        enabled: true,
        lastRun: 'Last night, 6:30 PM',
      },
      {
        id: 'auto-overload',
        title: 'High-load breaker alert',
        plainSummary: 'Notifies when multiple heavy appliances run together',
        roomLabel: 'Whole Home',
        enabled: true,
        lastRun: 'Monitoring quietly',
      },
      {
        id: 'auto-night-hepa',
        title: 'Quiet purifier overnight',
        plainSummary: 'Drops fan to whisper mode at 10:30 PM for restful sleep',
        roomLabel: 'Bedroom',
        enabled: false,
        lastRun: 'Paused',
      },
    ],
  },
  {
    id: 'lakeview-cabin',
    name: 'Lakeview Cabin',
    shortName: 'Lakeview',
    ambientTempF: 64,
    humidityPct: 54,
    baseTodayKwh: 5.2,
    yesterdayKwh: 6.1,
    dailyBudgetUsd: 2.5,
    localIp: '192.168.22.18',
    matterCode: '8120-449-6701',
    hubModel: 'Hearth Hub M3',
    firmware: 'v2.4.8',
    devices: [
      {
        id: 'lc-dehumidifier',
        name: 'Dehumidifier',
        room: 'living',
        kind: 'purifier',
        isOn: true,
        value: 55,
        min: 20,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 385,
        ratedMaxWatts: 700,
        todayKwh: 2.0,
        timer: 'off',
        matterId: 'HH-LC-DH01',
      },
      {
        id: 'lc-light-living',
        name: 'Hearth Lamp',
        room: 'living',
        kind: 'light',
        isOn: true,
        value: 65,
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 120,
        ratedMaxWatts: 185,
        todayKwh: 1.0,
        timer: 'off',
        matterId: 'HH-LC-LT02',
      },
      {
        id: 'lc-curtain',
        name: 'Pine Shades',
        room: 'living',
        kind: 'curtain',
        isOn: true,
        value: 80,
        min: 0,
        max: 100,
        step: 10,
        unit: '%',
        baseWatts: 0,
        ratedMaxWatts: 35,
        todayKwh: 0.0,
        timer: 'off',
        matterId: 'HH-LC-SH05',
      },
      {
        id: 'lc-heater',
        name: 'Water Heater',
        room: 'bedroom',
        kind: 'heater',
        isOn: false,
        value: 122,
        min: 105,
        max: 140,
        step: 1,
        unit: '°F',
        baseWatts: 1800,
        ratedMaxWatts: 2000,
        todayKwh: 1.1,
        timer: '30m',
        matterId: 'HH-LC-WH04',
        guestLockable: true,
      },
      {
        id: 'lc-light-bed',
        name: 'Bedside Lamp',
        room: 'bedroom',
        kind: 'light',
        isOn: true,
        value: 45,
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 40,
        ratedMaxWatts: 90,
        todayKwh: 0.5,
        timer: '1h',
        matterId: 'HH-LC-LT03',
      },
      {
        id: 'lc-outlet-kitchen',
        name: 'Kitchen Range',
        room: 'kitchen',
        kind: 'outlet',
        isOn: false,
        value: 1200,
        min: 600,
        max: 2000,
        step: 200,
        unit: 'W',
        baseWatts: 1200,
        ratedMaxWatts: 2000,
        todayKwh: 0.6,
        timer: 'off',
        matterId: 'HH-LC-KR06',
        guestLockable: true,
      },
    ],
    hourlyEnergy: buildHourlySeries([
      0.12, 0.11, 0.11, 0.12, 0.14, 0.19, 0.28, 0.34,
      0.26, 0.24, 0.22, 0.26, 0.31, 0.29, 0.27, 0.28,
      0.32, 0.44, 0.52, 0.48, 0.38, 0.29, 0.21, 0.16,
    ]),
    automations: [
      {
        id: 'lc-auto-humidity',
        title: 'Auto-dry when lake air feels damp',
        plainSummary: 'Keeps timber floors dry when humidity rises above 65%',
        roomLabel: 'Living Room',
        enabled: true,
        lastRun: 'Today, 6:40 AM',
      },
      {
        id: 'lc-auto-porch',
        title: 'Porch lantern at dusk',
        plainSummary: 'Lights the front steps at 6:30 PM, switches off at 10:30 PM',
        roomLabel: 'Living Room',
        enabled: true,
        lastRun: 'Last night, 6:30 PM',
      },
      {
        id: 'lc-auto-overload',
        title: 'High-load breaker alert',
        plainSummary: 'Notifies when multiple heavy appliances run together',
        roomLabel: 'Whole Home',
        enabled: true,
        lastRun: 'Monitoring quietly',
      },
    ],
  },
];
