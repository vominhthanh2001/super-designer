export type MaterialId = 'titanium' | 'carbon' | 'anodized' | 'copper';
export type LightingId = 'lab' | 'rim' | 'tungsten';
export type CameraPresetId = 'overview' | 'lens' | 'sensor' | 'io';
export type AppViewState = 'populated' | 'loading' | 'empty' | 'error' | 'locked';

export interface MaterialOption {
  id: MaterialId;
  name: string;
  code: string;
  swatch: string;
  color: string;
  metalness: number;
  roughness: number;
  accentTrim: string;
  priceDelta: number;
  massDeltaGrams: number;
}

export interface LightingOption {
  id: LightingId;
  name: string;
  kelvin: string;
  bgHex: string;
  exposure: number;
  keyColor: string;
  keyIntensity: number;
  fillColor: string;
  fillIntensity: number;
  rimColor: string;
  rimIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  shortcut: string;
  position: [number, number, number];
  target: [number, number, number];
  minExplode?: number;
}

export interface HardwareModule {
  id: string;
  code: string;
  serialId: string;
  name: string;
  material: string;
  massGrams: number;
  tolerance: string;
  explodeOffset: [number, number, number];
}

export interface SavedConfiguration {
  id: string;
  label: string;
  owner: string;
  materialId: MaterialId;
  lightingId: LightingId;
  explodePct: number;
  wireframe: boolean;
  quantity: number;
  updatedAt: string;
}

export const BASE_PRICE_VND = 189_000_000;
export const BASE_MASS_GRAMS = 1480;

export const MATERIALS: MaterialOption[] = [
  {
    id: 'titanium',
    name: 'Titanium Xước',
    code: 'TI-6AL-4V',
    swatch: '#949BA4',
    color: '#8D959E',
    metalness: 0.9,
    roughness: 0.34,
    accentTrim: '#10B981',
    priceDelta: 0,
    massDeltaGrams: 0,
  },
  {
    id: 'carbon',
    name: 'Carbon Nhám',
    code: 'CF-T1100',
    swatch: '#2C3138',
    color: '#23282E',
    metalness: 0.28,
    roughness: 0.56,
    accentTrim: '#10B981',
    priceDelta: 18_500_000,
    massDeltaGrams: -210,
  },
  {
    id: 'anodized',
    name: 'Nhôm Anodized',
    code: 'AL-7075-T6',
    swatch: '#1A1E24',
    color: '#191D22',
    metalness: 0.82,
    roughness: 0.36,
    accentTrim: '#10B981',
    priceDelta: 6_200_000,
    massDeltaGrams: -95,
  },
  {
    id: 'copper',
    name: 'Đồng C145',
    code: 'CU-C145',
    swatch: '#B0744D',
    color: '#A96E48',
    metalness: 0.89,
    roughness: 0.32,
    accentTrim: '#10B981',
    priceDelta: 14_800_000,
    massDeltaGrams: 340,
  },
];

export const LIGHTING_PRESETS: LightingOption[] = [
  {
    id: 'lab',
    name: 'Neutral Lab',
    kelvin: '5600K',
    bgHex: '#0C0E10',
    exposure: 1.12,
    keyColor: '#F5F7FA',
    keyIntensity: 2.8,
    fillColor: '#A9BCD6',
    fillIntensity: 1.15,
    rimColor: '#D4E4F7',
    rimIntensity: 1.85,
    hemiSky: '#C9D6E3',
    hemiGround: '#14181C',
    hemiIntensity: 0.65,
  },
  {
    id: 'rim',
    name: 'Rim Contrast',
    kelvin: '6200K',
    bgHex: '#090B0D',
    exposure: 1.06,
    keyColor: '#E8EEF5',
    keyIntensity: 2.15,
    fillColor: '#4B6075',
    fillIntensity: 0.55,
    rimColor: '#9BE9CD',
    rimIntensity: 2.25,
    hemiSky: '#6C849B',
    hemiGround: '#0A0D10',
    hemiIntensity: 0.38,
  },
  {
    id: 'tungsten',
    name: 'Warm Tungsten',
    kelvin: '3200K',
    bgHex: '#0E0D0C',
    exposure: 1.1,
    keyColor: '#FFD6A5',
    keyIntensity: 3.0,
    fillColor: '#7EA8D4',
    fillIntensity: 0.85,
    rimColor: '#FFBA7A',
    rimIntensity: 2.0,
    hemiSky: '#D6B99B',
    hemiGround: '#151210',
    hemiIntensity: 0.55,
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Tổng thể',
    shortcut: '1',
    position: [6.7, 3.0, 7.0],
    target: [0, 0.12, -0.05],
  },
  {
    id: 'lens',
    label: 'Ống kính',
    shortcut: '2',
    position: [2.25, 0.88, 4.75],
    target: [0, 0.1, 1.35],
  },
  {
    id: 'sensor',
    label: 'Cảm biến',
    shortcut: '3',
    position: [3.2, 1.05, 3.05],
    target: [0, 0.08, 0.35],
    minExplode: 55,
  },
  {
    id: 'io',
    label: 'Cổng I/O',
    shortcut: '4',
    position: [-3.9, 1.35, -4.9],
    target: [0, 0.08, -1.2],
  },
];

export const HARDWARE_MODULES: HardwareModule[] = [
  {
    id: 'lens',
    code: 'MOD-01',
    serialId: 'VX04-OPT-5015',
    name: 'Cụm ống kính Prime 50mm T1.5',
    material: 'Thủy tinh ED · Vỏ nhôm CNC',
    massGrams: 540,
    tolerance: '±0.004 mm',
    explodeOffset: [0, 0, 2.35],
  },
  {
    id: 'mount',
    code: 'MOD-02',
    serialId: 'VX04-MNT-PL02',
    name: 'Ngàm khóa Titanium PL/RF',
    material: 'Hợp kim Ti-6Al-4V',
    massGrams: 185,
    tolerance: '±0.002 mm',
    explodeOffset: [0, 0, 1.05],
  },
  {
    id: 'chassis',
    code: 'MOD-03',
    serialId: 'VX04-CHS-6503',
    name: 'Thân máy CNC & Buồng cảm biến 65mm',
    material: 'Phôi liền khối · Kính lọc OLPF',
    massGrams: 465,
    tolerance: '±0.005 mm',
    explodeOffset: [0, 0, 0],
  },
  {
    id: 'heatsink',
    code: 'MOD-04',
    serialId: 'VX04-THM-CU04',
    name: 'Buồng hơi tản nhiệt đồng',
    material: 'Đồng C145 · 14 lá tản CNC',
    massGrams: 290,
    tolerance: '±0.015 mm',
    explodeOffset: [0, 0, -1.05],
  },
  {
    id: 'battery',
    code: 'MOD-05',
    serialId: 'VX04-PWR-IO05',
    name: 'Mô-đun pin V-Mount & Bảng I/O',
    material: 'Cell 21700 · SDI 12G / HDMI 2.1',
    massGrams: 610,
    tolerance: '±0.020 mm',
    explodeOffset: [0, 0, -2.2],
  },
];

export const TECHNICAL_SPECS: Array<{ label: string; value: string }> = [
  { label: 'Cảm biến hình ảnh', value: 'Full-Frame 65mm CMOS · 16+ Stop' },
  { label: 'Độ phân giải tối đa', value: '8192 × 4320 Open Gate · 60 fps' },
  { label: 'Chuẩn ngàm ống kính', value: 'PL Titanium khóa cơ / RF tùy chọn' },
  { label: 'Dải ISO gốc kép', value: 'ISO 800 / ISO 3200' },
  { label: 'Đầu ra hình ảnh', value: '2× 12G-SDI · 1× HDMI 2.1 · USB-C 20Gbps' },
  { label: 'Đồng bộ thời gian', value: 'Timecode BNC · Genlock Tri-Level' },
  { label: 'Tản nhiệt chủ động', value: 'Buồng hơi đồng · 18 dBA @ 24°C' },
  { label: 'Nguồn điện hoạt động', value: '14.4V V-Mount / DC 24V Lemo 2-pin' },
  { label: 'Cấp bảo vệ môi trường', value: 'IP54 chống bụi và tia nước' },
  { label: 'Nhiệt độ vận hành', value: '-10°C đến +45°C' },
];

export const DEFAULT_SAVED_CONFIGS: SavedConfiguration[] = [
  {
    id: 'CFG-0401',
    label: 'Bộ quay ngoại cảnh Quảng Ninh',
    owner: 'Trần Nguyễn Minh Quân',
    materialId: 'carbon',
    lightingId: 'rim',
    explodePct: 0,
    wireframe: false,
    quantity: 2,
    updatedAt: '24/12/2026',
  },
  {
    id: 'CFG-0402',
    label: 'Bàn kiểm thử quang học phòng lab',
    owner: 'Phạm Thị Hoàng Yến',
    materialId: 'titanium',
    lightingId: 'lab',
    explodePct: 65,
    wireframe: true,
    quantity: 1,
    updatedAt: '22/12/2026',
  },
  {
    id: 'CFG-0403',
    label: 'Gói phim trường — Nguyễn Hoàng Bảo Trâm (Tổ Quay Kỹ Thuật Số TP.HCM)',
    owner: 'Lê Đức Anh',
    materialId: 'copper',
    lightingId: 'tungsten',
    explodePct: 30,
    wireframe: false,
    quantity: 1,
    updatedAt: '19/12/2026',
  },
];

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function formatVnd(amount: number): string {
  return vndFormatter.format(amount);
}

export function getMaterial(id: MaterialId): MaterialOption {
  return MATERIALS.find((m) => m.id === id) ?? MATERIALS[0];
}

export function getLighting(id: LightingId): LightingOption {
  return LIGHTING_PRESETS.find((l) => l.id === id) ?? LIGHTING_PRESETS[0];
}

export function getCameraPreset(id: CameraPresetId): CameraPreset {
  return CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0];
}
