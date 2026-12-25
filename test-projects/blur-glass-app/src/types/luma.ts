export type AtmosphereId = 'dawn' | 'coastal' | 'dusk' | 'obsidian';
export type OpticalMode = 'mica' | 'solid';
export type AppViewState = 'populated' | 'loading' | 'empty' | 'error' | 'locked';
export type SceneId = 'work' | 'guest' | 'night';
export type RoomStatus = 'ok' | 'warn' | 'bad' | 'neutral';
export type FanMode = 'auto' | 'quiet' | 'boost';
export type OverlayTab = 'automations' | 'logs' | 'optical';

export interface AtmosphereTheme {
  id: AtmosphereId;
  name: string;
  shortName: string;
  location: string;
  scheme: 'light' | 'dark';
  tempC: number;
  humidityPct: number;
  aqi: number;
  lux: number;
  uvIndex: number;
  pressureHpa: number;
  weatherLabel: string;
  /** Representative backdrop RGB hex sampled behind top chrome / dock for real WCAG compositing math */
  backdropSampleHex: string;
  /** Representative backdrop luminance-extremum hex for worst-case legibility reporting */
  backdropWorstHex: string;
  chromeRgb: [number, number, number];
  chromeAlphaMica: number;
  chromeAlphaSolid: number;
  surfaceHex: string;
  inkPrimaryHex: string;
  inkSecondaryHex: string;
  inkMutedHex: string;
  accentHex: string;
}

export interface SmartRoom {
  id: string;
  code: string;
  name: string;
  zone: string;
  fixtureCount: number;
  powerOn: boolean;
  brightness: number; // 0-100
  kelvin: number; // 2700-6500
  acOn: boolean;
  acTargetC: number; // 16-30
  fanMode: FanMode;
  tempC: number;
  humidityPct: number;
  aqi: number;
  occupancy: number;
  status: RoomStatus;
  statusLabel: string;
  lastSynced: string;
  note?: string;
}

export interface ScenePreset {
  id: SceneId;
  label: string;
  shortNote: string;
  targets: Record<string, { powerOn: boolean; brightness: number; kelvin: number; acTargetC: number; fanMode: FanMode }>;
}

export interface AutomationRule {
  id: string;
  name: string;
  roomId: string;
  roomName: string;
  triggerLabel: string;
  actionLabel: string;
  enabled: boolean;
  lastRun: string;
}

export interface SensorLogEntry {
  id: string;
  timestamp: string;
  roomId: string;
  roomName: string;
  actor: string;
  event: string;
  valueText: string;
  deltaText: string;
  status: RoomStatus;
  statusLabel: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'neutral' | 'ok' | 'bad';
  actionLabel?: string;
  onAction?: () => void;
}
