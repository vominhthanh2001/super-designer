import type {
  HourlyEnergyPoint,
  RoomId,
  SmartDevice,
  SmartHubProfile,
} from '../types';

export const ROOM_LABELS: Record<RoomId, string> = {
  living: 'Phòng khách',
  bedroom: 'Phòng ngủ',
  kitchen: 'Bếp',
};

export const ROOM_ORDER: RoomId[] = ['living', 'bedroom', 'kitchen'];

export const TIMER_OPTIONS: { id: SmartDevice['timer']; label: string }[] = [
  { id: 'off', label: 'Không hẹn' },
  { id: '30m', label: '30 phút' },
  { id: '1h', label: '1 giờ' },
  { id: '2h', label: '2 giờ' },
];

export const EVN_TIER_META = {
  offpeak: { label: 'Thấp điểm', rateVnd: 1622, color: '#7D97A7' },
  normal: { label: 'Bình thường', rateVnd: 2666, color: '#25587B' },
  peak: { label: 'Cao điểm', rateVnd: 4587, color: '#B06A1F' },
} as const;

export function getDeviceWatts(device: SmartDevice): number {
  if (!device.isOn) return 0;
  if (device.kind === 'curtain') return 0;
  if (device.kind === 'ac') {
    // 24°C -> baseWatts (1220W); cooler increases load, warmer decreases load
    const delta = 24 - device.value;
    return Math.max(480, Math.min(device.ratedMaxWatts, Math.round(device.baseWatts + delta * 85)));
  }
  if (device.kind === 'light') {
    return Math.max(12, Math.round((device.value / 100) * device.ratedMaxWatts));
  }
  if (device.kind === 'purifier') {
    return Math.max(25, Math.round((device.value / 100) * device.ratedMaxWatts));
  }
  if (device.kind === 'heater') {
    const factor = 0.72 + ((device.value - device.min) / (device.max - device.min)) * 0.28;
    return Math.round(device.ratedMaxWatts * factor);
  }
  if (device.kind === 'outlet') {
    return Math.round(device.value);
  }
  return device.baseWatts;
}

export function getDeviceStateSummary(device: SmartDevice): string {
  if (!device.isOn) return 'Tắt';
  if (device.kind === 'ac') return `${device.value}°C`;
  if (device.kind === 'light') return `${device.value}%`;
  if (device.kind === 'purifier') {
    if (device.value <= 35) return 'Yên tĩnh';
    if (device.value <= 65) return 'Tự động';
    return 'Tăng cường';
  }
  if (device.kind === 'curtain') return `Mở ${device.value}%`;
  if (device.kind === 'heater') return `${device.value}°C`;
  if (device.kind === 'outlet') return `${device.value} W`;
  return 'Đang bật';
}

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount / 100) * 100;
  return `${rounded.toLocaleString('vi-VN')} ₫`;
}

export function formatWatts(watts: number): string {
  return `${watts.toLocaleString('vi-VN')} W`;
}

export function computeTotalKw(devices: SmartDevice[]): number {
  const totalW = devices.reduce((sum, d) => sum + getDeviceWatts(d), 0);
  return Number((totalW / 1000).toFixed(2));
}

function buildHourlySeries(pattern: number[]): HourlyEnergyPoint[] {
  return pattern.map((kwh, hour) => {
    const isPeak = (hour >= 9 && hour <= 11) || (hour >= 17 && hour <= 20);
    const isOffpeak = hour >= 22 || hour <= 4;
    const tier: HourlyEnergyPoint['tier'] = isPeak
      ? 'peak'
      : isOffpeak
        ? 'offpeak'
        : 'normal';
    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      kwh,
      tier,
      rateVnd: EVN_TIER_META[tier].rateVnd,
    };
  });
}

export const INITIAL_HUBS: SmartHubProfile[] = [
  {
    id: 'thu-thiem',
    name: 'Căn hộ Thủ Thiêm',
    ambientTempC: 26,
    humidityPct: 58,
    baseTodayKwh: 8.6,
    localIp: '192.168.10.42',
    matterCode: '3497-011-2332',
    hubModel: 'Tổ Ấm Hub M3 · Thread',
    firmware: 'v2.4.8',
    signalDbm: -46,
    devices: [
      {
        id: 'tt-ac-living',
        name: 'Điều hòa Phòng khách',
        room: 'living',
        kind: 'ac',
        isOn: true,
        value: 24,
        min: 16,
        max: 30,
        step: 1,
        unit: '°C',
        baseWatts: 1220,
        ratedMaxWatts: 1850,
        todayKwh: 4.1,
        timer: 'off',
        matterId: 'MT-TT-AC01',
      },
      {
        id: 'tt-light-center',
        name: 'Đèn trần trung tâm',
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
        matterId: 'MT-TT-LT02',
      },
      {
        id: 'tt-hepa-bed',
        name: 'Máy lọc khí HEPA',
        room: 'bedroom',
        kind: 'purifier',
        isOn: true,
        value: 55,
        min: 20,
        max: 100,
        step: 5,
        unit: '%',
        modeLabel: 'Tự động',
        baseWatts: 90,
        ratedMaxWatts: 164,
        todayKwh: 1.1,
        timer: 'off',
        matterId: 'MT-TT-AP03',
      },
      {
        id: 'tt-heater-bath',
        name: 'Bình nước nóng',
        room: 'bedroom',
        kind: 'heater',
        isOn: false,
        value: 52,
        min: 40,
        max: 65,
        step: 1,
        unit: '°C',
        baseWatts: 1950,
        ratedMaxWatts: 2200,
        todayKwh: 1.3,
        timer: '30m',
        matterId: 'MT-TT-WH04',
        guestLockable: true,
      },
      {
        id: 'tt-curtain-balcony',
        name: 'Rèm cửa ban công',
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
        matterId: 'MT-TT-CT05',
      },
      {
        id: 'tt-outlet-kitchen',
        name: 'Ổ cắm bếp từ',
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
        todayKwh: 1.1,
        timer: 'off',
        matterId: 'MT-TT-PL06',
        guestLockable: true,
      },
    ],
    hourlyEnergy: buildHourlySeries([
      0.24, 0.21, 0.19, 0.18, 0.22, 0.35, 0.62, 0.84,
      0.68, 0.75, 0.82, 0.96, 1.12, 1.25, 1.18, 0.98,
      0.92, 1.24, 1.48, 1.56, 1.42, 0.94, 0.52, 0.34,
    ]),
    automations: [
      {
        id: 'auto-balcony-ac',
        title: 'Tự tắt điều hòa khi mở cửa ban công > 5 phút',
        scheduleOrTrigger: 'Cảm biến cửa từ · Trễ 5 phút',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Hôm nay 14:12',
      },
      {
        id: 'auto-hallway-light',
        title: 'Bật đèn hành lang 18:30',
        scheduleOrTrigger: 'Hằng ngày 18:30 → 23:00',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Hôm qua 18:30',
      },
      {
        id: 'auto-overload',
        title: 'Cảnh báo quá tải > 3.5 kW',
        scheduleOrTrigger: 'Công tơ tổng · Đẩy cảnh báo tức thì',
        roomLabel: 'Toàn căn hộ',
        enabled: true,
        lastRun: 'Chưa vượt ngưỡng',
      },
      {
        id: 'auto-night-hepa',
        title: 'Chuyển máy lọc khí sang Yên tĩnh lúc 22:30',
        scheduleOrTrigger: 'Hằng ngày 22:30 · Dưới 26 dB',
        roomLabel: 'Phòng ngủ',
        enabled: false,
        lastRun: 'Tạm dừng',
      },
    ],
  },
  {
    id: 'da-lat',
    name: 'Nhà phố Đà Lạt',
    ambientTempC: 19,
    humidityPct: 74,
    baseTodayKwh: 4.9,
    localIp: '192.168.22.18',
    matterCode: '8120-449-6701',
    hubModel: 'Tổ Ấm Hub M3 · Thread',
    firmware: 'v2.4.8',
    signalDbm: -51,
    devices: [
      {
        id: 'dl-dehumidifier',
        name: 'Máy hút ẩm hành lang tầng trệt tự động',
        room: 'living',
        kind: 'purifier',
        isOn: true,
        value: 60,
        min: 20,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 420,
        ratedMaxWatts: 700,
        todayKwh: 2.1,
        timer: 'off',
        matterId: 'MT-DL-DH01',
      },
      {
        id: 'dl-light-living',
        name: 'Đèn sưởi phòng khách',
        room: 'living',
        kind: 'light',
        isOn: true,
        value: 60,
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 180,
        ratedMaxWatts: 300,
        todayKwh: 1.1,
        timer: 'off',
        matterId: 'MT-DL-LT02',
      },
      {
        id: 'dl-light-bed',
        name: 'Đèn đọc sách đầu giường',
        room: 'bedroom',
        kind: 'light',
        isOn: true,
        value: 50,
        min: 10,
        max: 100,
        step: 5,
        unit: '%',
        baseWatts: 80,
        ratedMaxWatts: 160,
        todayKwh: 0.4,
        timer: '1h',
        matterId: 'MT-DL-LT03',
      },
      {
        id: 'dl-heater',
        name: 'Bình nước nóng',
        room: 'bedroom',
        kind: 'heater',
        isOn: false,
        value: 55,
        min: 40,
        max: 65,
        step: 1,
        unit: '°C',
        baseWatts: 1800,
        ratedMaxWatts: 2000,
        todayKwh: 0.8,
        timer: '30m',
        matterId: 'MT-DL-WH04',
        guestLockable: true,
      },
      {
        id: 'dl-curtain',
        name: 'Rèm cửa ban công vườn thông',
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
        matterId: 'MT-DL-CT05',
      },
      {
        id: 'dl-outlet-kitchen',
        name: 'Ổ cắm bếp từ',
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
        todayKwh: 0.5,
        timer: 'off',
        matterId: 'MT-DL-PL06',
        guestLockable: true,
      },
    ],
    hourlyEnergy: buildHourlySeries([
      0.14, 0.12, 0.12, 0.14, 0.18, 0.28, 0.44, 0.56,
      0.42, 0.38, 0.35, 0.41, 0.52, 0.48, 0.44, 0.46,
      0.55, 0.78, 0.94, 0.86, 0.68, 0.46, 0.31, 0.22,
    ]),
    automations: [
      {
        id: 'dl-auto-humidity',
        title: 'Bật máy hút ẩm khi độ ẩm > 72%',
        scheduleOrTrigger: 'Cảm biến ẩm tầng trệt · Tự động',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Hôm nay 06:40',
      },
      {
        id: 'dl-auto-porch',
        title: 'Bật đèn hành lang 18:30',
        scheduleOrTrigger: 'Hằng ngày 18:30 → 22:30',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Hôm qua 18:30',
      },
      {
        id: 'dl-auto-overload',
        title: 'Cảnh báo quá tải > 3.5 kW',
        scheduleOrTrigger: 'Công tơ tổng · Đẩy cảnh báo tức thì',
        roomLabel: 'Toàn nhà',
        enabled: true,
        lastRun: 'Chưa vượt ngưỡng',
      },
    ],
  },
];
