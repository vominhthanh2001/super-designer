export type NavTab = 'home' | 'devices' | 'energy' | 'automations';

export type RoomId = 'living' | 'bedroom' | 'kitchen';

export type RoomFilter = 'all' | RoomId;

export type HubState = 'stable' | 'syncing' | 'empty' | 'offline';

export type SceneId = 'leave' | 'arrive' | 'sleep' | 'eco';

export type DeviceKind =
  | 'ac'
  | 'light'
  | 'purifier'
  | 'heater'
  | 'curtain'
  | 'outlet';

export type TimerPreset = 'off' | '30m' | '1h' | '2h';

export interface SmartDevice {
  id: string;
  name: string;
  room: RoomId;
  kind: DeviceKind;
  isOn: boolean;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  modeLabel?: string;
  baseWatts: number;
  ratedMaxWatts: number;
  todayKwh: number;
  timer: TimerPreset;
  matterId: string;
  guestLockable?: boolean;
}

export interface HourlyEnergyPoint {
  hour: number;
  label: string;
  kwh: number;
  tier: 'offpeak' | 'normal' | 'peak';
  rateVnd: number;
}

export interface AutomationRule {
  id: string;
  title: string;
  plainSummary: string;
  roomLabel: string;
  enabled: boolean;
  lastRun: string;
}

export interface SmartHubProfile {
  id: string;
  name: string;
  shortName: string;
  ambientTempC: number;
  humidityPct: number;
  baseTodayKwh: number;
  yesterdayKwh: number;
  dailyBudgetVnd: number;
  localIp: string;
  matterCode: string;
  hubModel: string;
  firmware: string;
  devices: SmartDevice[];
  hourlyEnergy: HourlyEnergyPoint[];
  automations: AutomationRule[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}
