import type {
  DeviceKind,
  HourlyEnergyPoint,
  RoomId,
  SmartDevice,
  SmartHubProfile,
} from '../types';

export const BLENDED_RATE_VND = 2895;

export const ROOM_LABELS: Record<RoomId, string> = {
  living: 'Phòng khách',
  bedroom: 'Phòng ngủ',
  kitchen: 'Nhà bếp',
};

export const ROOM_ORDER: RoomId[] = ['living', 'bedroom', 'kitchen'];

export const TIMER_OPTIONS: { id: SmartDevice['timer']; label: string }[] = [
  { id: 'off', label: 'Không' },
  { id: '30m', label: '30 phút' },
  { id: '1h', label: '1 giờ' },
  { id: '2h', label: '2 giờ' },
];

export const EVN_TIER_META = {
  offpeak: { label: 'Giờ điện rẻ', rateVnd: 1622, color: '#7FA69B' },
  normal: { label: 'Giờ bình thường', rateVnd: 2666, color: '#1E5E52' },
  peak: { label: 'Giờ điện đắt', rateVnd: 4587, color: '#C47622' },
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
        { label: 'Mát sâu', sublabel: '22°C', value: 22 },
        { label: 'Dễ chịu', sublabel: '25°C', value: 25 },
        { label: 'Tiết kiệm', sublabel: '27°C', value: 27 },
      ];
    case 'light':
      return [
        { label: 'Dịu mắt', sublabel: '30%', value: 30 },
        { label: 'Sinh hoạt', sublabel: '75%', value: 75 },
        { label: 'Sáng rõ', sublabel: '100%', value: 100 },
      ];
    case 'curtain':
      return [
        { label: 'Đóng kín', sublabel: '0%', value: 0 },
        { label: 'Mở nửa', sublabel: '50%', value: 50 },
        { label: 'Mở hết', sublabel: '100%', value: 100 },
      ];
    case 'heater':
      return [
        { label: 'Ấm nhẹ', sublabel: '45°C', value: 45 },
        { label: 'Vừa tắm', sublabel: '52°C', value: 52 },
        { label: 'Nước nóng', sublabel: '60°C', value: 60 },
      ];
    case 'purifier':
      return [
        { label: 'Chạy êm', sublabel: '30%', value: 30 },
        { label: 'Tự động', sublabel: '55%', value: 55 },
        { label: 'Lọc nhanh', sublabel: '85%', value: 85 },
      ];
    case 'outlet':
      return [
        { label: 'Mức nhẹ', sublabel: 'Nhỏ', value: 800 },
        { label: 'Mức vừa', sublabel: 'Vừa', value: 1400 },
        { label: 'Mức mạnh', sublabel: 'Cao', value: 2000 },
      ];
  }
}

export function getDeviceWatts(device: SmartDevice): number {
  if (!device.isOn) return 0;
  if (device.kind === 'curtain') return 0;
  if (device.kind === 'ac') {
    const delta = 24 - device.value;
    return Math.max(
      480,
      Math.min(device.ratedMaxWatts, Math.round(device.baseWatts + delta * 85))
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

export function getHourlyCostVnd(watts: number): number {
  if (watts <= 0) return 0;
  return (watts / 1000) * BLENDED_RATE_VND;
}

/** Human-friendly everyday comfort phrase (zero raw Watt/kW jargon on browse cards) */
export function getDeviceHumanStatus(device: SmartDevice): string {
  if (!device.isOn) {
    if (device.kind === 'curtain') return 'Đang đóng kín';
    if (device.kind === 'outlet') return 'Đã ngắt an toàn';
    return 'Đang tắt';
  }
  if (device.kind === 'ac') {
    if (device.value <= 22) return `Mát sâu ${device.value}°C`;
    if (device.value <= 25) return `Mát mẻ ${device.value}°C`;
    return `Tiết kiệm ${device.value}°C`;
  }
  if (device.kind === 'light') {
    if (device.value <= 35) return `Ánh dịu ${device.value}%`;
    if (device.value <= 80) return `Sáng vừa ${device.value}%`;
    return `Sáng rõ ${device.value}%`;
  }
  if (device.kind === 'purifier') {
    if (device.value <= 35) return 'Đang lọc êm';
    if (device.value <= 65) return 'Lọc tự động';
    return 'Đang lọc nhanh';
  }
  if (device.kind === 'curtain') {
    if (device.value <= 10) return 'Đang đóng kín';
    if (device.value >= 90) return 'Đang mở hết';
    return `Mở ${device.value}%`;
  }
  if (device.kind === 'heater') {
    if (device.value <= 46) return `Ấm nhẹ ${device.value}°C`;
    if (device.value <= 55) return `Nước ấm ${device.value}°C`;
    return `Nước nóng ${device.value}°C`;
  }
  if (device.kind === 'outlet') {
    if (device.value <= 1000) return 'Đang bật mức nhẹ';
    if (device.value <= 1500) return 'Đang bật mức vừa';
    return 'Đang bật mức mạnh';
  }
  return 'Đang bật';
}

export function getRoomComfortSummary(
  roomId: RoomId,
  devices: SmartDevice[]
): string {
  const roomDevices = devices.filter((d) => d.room === roomId);
  const active = roomDevices.filter((d) => d.isOn);
  if (active.length === 0) return 'Tất cả đã tắt';
  const activeAc = active.find((d) => d.kind === 'ac');
  if (activeAc) {
    return `${active.length} đang bật · Mát ${activeAc.value}°C`;
  }
  const activeHeater = active.find((d) => d.kind === 'heater');
  if (activeHeater) {
    return `${active.length} đang bật · Đang đun nước`;
  }
  return `${active.length}/${roomDevices.length} thiết bị đang bật`;
}

export function getClimateComfortWord(tempC: number, humidityPct: number): string {
  if (tempC <= 20) return humidityPct >= 70 ? 'Se lạnh, hơi ẩm' : 'Se lạnh dễ chịu';
  if (tempC <= 27) return humidityPct >= 70 ? 'Mát, hơi ẩm' : 'Mát mẻ dễ chịu';
  return 'Hơi nóng';
}

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount / 100) * 100;
  return `${rounded.toLocaleString('vi-VN')} ₫`;
}

export function formatApproxHourlyVnd(watts: number): string {
  if (watts <= 0) return 'Không tốn điện';
  const vnd = getHourlyCostVnd(watts);
  if (vnd < 150) return 'Tiêu thụ rất ít';
  return `Khoảng ${formatVnd(vnd)}/giờ`;
}

export function formatWatts(watts: number): string {
  return `${watts.toLocaleString('vi-VN')} W`;
}

export function computeTotalWatts(devices: SmartDevice[]): number {
  return devices.reduce((sum, d) => sum + getDeviceWatts(d), 0);
}

export function computeTotalKw(devices: SmartDevice[]): number {
  return Number((computeTotalWatts(devices) / 1000).toFixed(2));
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
    shortName: 'Thủ Thiêm',
    ambientTempC: 26,
    humidityPct: 58,
    baseTodayKwh: 8.6,
    yesterdayKwh: 9.8,
    dailyBudgetVnd: 40000,
    localIp: '192.168.10.42',
    matterCode: '3497-011-2332',
    hubModel: 'Bộ điều khiển Tổ Ấm M3',
    firmware: 'Phiên bản 2.4.8',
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
        matterId: 'TA-TT-AC01',
      },
      {
        id: 'tt-light-center',
        name: 'Đèn trần phòng khách',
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
        matterId: 'TA-TT-LT02',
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
        matterId: 'TA-TT-CT05',
      },
      {
        id: 'tt-heater-bath',
        name: 'Bình nóng lạnh phòng tắm',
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
        matterId: 'TA-TT-WH04',
        guestLockable: true,
      },
      {
        id: 'tt-hepa-bed',
        name: 'Máy lọc không khí',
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
        matterId: 'TA-TT-AP03',
      },
      {
        id: 'tt-outlet-kitchen',
        name: 'Nguồn bếp từ nhà bếp',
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
        matterId: 'TA-TT-PL06',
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
        title: 'Tự tắt điều hòa khi quên đóng cửa ban công',
        plainSummary: 'Mở cửa quá 5 phút sẽ tự tắt để khỏi tốn điện',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Đã chạy lúc 14:12',
      },
      {
        id: 'auto-hallway-light',
        title: 'Tự bật đèn hành lang mỗi buổi tối',
        plainSummary: '18:30 tự bật sáng, 23:00 tự tắt khi cả nhà ngủ',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Tối qua lúc 18:30',
      },
      {
        id: 'auto-overload',
        title: 'Nhắc ngay khi bật nhiều đồ điện cùng lúc',
        plainSummary: 'Giúp tránh quá tải và nhảy cầu dao trong nhà',
        roomLabel: 'Cả nhà',
        enabled: true,
        lastRun: 'Đang theo dõi êm',
      },
      {
        id: 'auto-night-hepa',
        title: 'Chuyển máy lọc không khí sang chạy êm ban đêm',
        plainSummary: '22:30 giảm tiếng gió để ông bà dễ ngủ hơn',
        roomLabel: 'Phòng ngủ',
        enabled: false,
        lastRun: 'Đang tạm tắt',
      },
    ],
  },
  {
    id: 'da-lat',
    name: 'Nhà phố Đà Lạt',
    shortName: 'Đà Lạt',
    ambientTempC: 19,
    humidityPct: 74,
    baseTodayKwh: 4.9,
    yesterdayKwh: 5.8,
    dailyBudgetVnd: 30000,
    localIp: '192.168.22.18',
    matterCode: '8120-449-6701',
    hubModel: 'Bộ điều khiển Tổ Ấm M3',
    firmware: 'Phiên bản 2.4.8',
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
        matterId: 'TA-DL-DH01',
      },
      {
        id: 'dl-light-living',
        name: 'Đèn sưởi ấm phòng khách',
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
        matterId: 'TA-DL-LT02',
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
        matterId: 'TA-DL-CT05',
      },
      {
        id: 'dl-heater',
        name: 'Bình nóng lạnh phòng tắm',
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
        matterId: 'TA-DL-WH04',
        guestLockable: true,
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
        matterId: 'TA-DL-LT03',
      },
      {
        id: 'dl-outlet-kitchen',
        name: 'Nguồn bếp từ nhà bếp',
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
        matterId: 'TA-DL-PL06',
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
        title: 'Tự bật máy hút ẩm khi trời nồm ẩm',
        plainSummary: 'Giữ sàn nhà khô ráo, tránh trơn trượt cho người lớn tuổi',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Sáng nay lúc 06:40',
      },
      {
        id: 'dl-auto-porch',
        title: 'Tự bật đèn hiên nhà mỗi buổi tối',
        plainSummary: '18:30 bật sáng đón người về, 22:30 tự tắt',
        roomLabel: 'Phòng khách',
        enabled: true,
        lastRun: 'Tối qua lúc 18:30',
      },
      {
        id: 'dl-auto-overload',
        title: 'Nhắc ngay khi bật nhiều đồ điện cùng lúc',
        plainSummary: 'Giúp tránh quá tải và nhảy cầu dao trong nhà',
        roomLabel: 'Cả nhà',
        enabled: true,
        lastRun: 'Đang theo dõi êm',
      },
    ],
  },
];
