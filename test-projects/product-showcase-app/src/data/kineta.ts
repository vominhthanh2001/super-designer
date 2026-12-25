export type StageView = 'exterior' | 'cutaway' | 'rear';
export type FinishId = 'silver' | 'obsidian' | 'titanium';
export type EditionId = 'compact' | 'studio' | 'reference';
export type EqMode = 'reference' | 'mastering' | 'latenight';
export type SpecCategory = 'all' | 'acoustic' | 'connectivity' | 'physical';
export type ViewState = 'populated' | 'loading' | 'empty' | 'error';

export interface FinishOption {
  id: FinishId;
  name: string;
  code: string;
  swatchHex: string;
  bodyFill: string;
  bodyShade: string;
  bodyHighlight: string;
  bezelStroke: string;
  priceDelta: number;
  leadDays: number;
}

export interface EditionOption {
  id: EditionId;
  name: string;
  powerLabel: string;
  dacLabel: string;
  price: number;
  leadWindow: string;
  stockTone: 'ok' | 'warn';
  stockLabel: string;
  recommended?: boolean;
}

export interface AccessoryOption {
  id: string;
  name: string;
  spec: string;
  price: number;
  leadDays: number;
}

export interface StageCallout {
  id: string;
  index: string;
  x: number;
  y: number;
  label: string;
  metric: string;
}

export interface EqPreset {
  id: EqMode;
  label: string;
  tag: string;
  targetDb: string;
  ceiling: string;
  gains: number[]; // 24 bands in dB (-12 to +6)
}

export interface SpecRow {
  id: string;
  category: Exclude<SpecCategory, 'all'>;
  label: string;
  unit?: string;
  numeric?: boolean;
  compact: string;
  studio: string;
  reference: string;
}

export const FINISHES: FinishOption[] = [
  {
    id: 'silver',
    name: 'Nhôm Bạc Anodized',
    code: 'AL-6061 · AG01',
    swatchHex: '#D8D6CE',
    bodyFill: '#D8D6CE',
    bodyShade: '#B6B3A8',
    bodyHighlight: '#EEEDE8',
    bezelStroke: '#6D6B63',
    priceDelta: 0,
    leadDays: 0,
  },
  {
    id: 'obsidian',
    name: 'Than Chì Mờ',
    code: 'AL-6061 · OB02',
    swatchHex: '#202321',
    bodyFill: '#1E211F',
    bodyShade: '#111312',
    bodyHighlight: '#363B38',
    bezelStroke: '#484D4A',
    priceDelta: 1500000,
    leadDays: 3,
  },
  {
    id: 'titanium',
    name: 'Đồng Titan',
    code: 'TI-AN · CU03',
    swatchHex: '#8E7D6A',
    bodyFill: '#8E7D6A',
    bodyShade: '#695B4C',
    bodyHighlight: '#B09F8A',
    bezelStroke: '#52463A',
    priceDelta: 3200000,
    leadDays: 7,
  },
];

export const EDITIONS: EditionOption[] = [
  {
    id: 'compact',
    name: 'A1 Compact',
    powerLabel: '2 × 60 W Class-D',
    dacLabel: 'PCM 24-bit / 96 kHz',
    price: 24900000,
    leadWindow: '5–7 ngày',
    stockTone: 'ok',
    stockLabel: 'Sẵn hàng lô 04',
  },
  {
    id: 'studio',
    name: 'A1 Studio DAC',
    powerLabel: '2 × 100 W Class-D',
    dacLabel: 'ESS Dual 32-bit / 192 kHz',
    price: 34500000,
    leadWindow: '7–10 ngày',
    stockTone: 'ok',
    stockLabel: 'Lô 04 · Còn 12 bộ',
    recommended: true,
  },
  {
    id: 'reference',
    name: 'A1 Reference',
    powerLabel: '2 × 140 W Tri-Amp',
    dacLabel: 'Dual Mono R2R · 384 kHz',
    price: 49800000,
    leadWindow: '14–21 ngày',
    stockTone: 'warn',
    stockLabel: 'Đặt gia công CNC',
  },
];

export const ACCESSORIES: AccessoryOption[] = [
  {
    id: 'xlr-pair',
    name: 'Cặp cáp XLR cân bằng',
    spec: '2.0 m · Đồng OFC bọc lưới',
    price: 1850000,
    leadDays: 0,
  },
  {
    id: 'iso-block',
    name: 'Chân đế cách rung Iso-Block',
    spec: 'Nhôm phay CNC · Cao su 45 Shore',
    price: 2600000,
    leadDays: 2,
  },
  {
    id: 'ecm-01',
    name: 'Micro đo phòng ECM-01',
    spec: '±0.8 dB · Tệp hiệu chuẩn riêng',
    price: 3400000,
    leadDays: 4,
  },
];

export const STAGE_CALLOUTS: Record<StageView, StageCallout[]> = {
  exterior: [
    { id: 'ex-1', index: '01', x: 258, y: 126, label: 'Tweeter Ribbon AMT', metric: '1.8 – 38 kHz' },
    { id: 'ex-2', index: '02', x: 258, y: 252, label: 'Woofer Kevlar 5.25"', metric: '38 Hz · ±1.4 dB' },
    { id: 'ex-3', index: '03', x: 476, y: 204, label: 'Núm chỉnh âm lượng quang', metric: '0.5 dB / nấc' },
    { id: 'ex-4', index: '04', x: 722, y: 206, label: 'Màn hình OLED VU thực', metric: '60 Hz · Kính sapphire' },
  ],
  cutaway: [
    { id: 'cu-1', index: '01', x: 200, y: 158, label: 'Buồng tiêu âm 3 lớp', metric: '4.2 L · Len đá basalt' },
    { id: 'cu-2', index: '02', x: 318, y: 318, label: 'Ống phản xạ trầm CNC', metric: 'Cộng hưởng 39 Hz' },
    { id: 'cu-3', index: '03', x: 545, y: 176, label: 'Bo mạch DAC Dual Mono', metric: 'SNR 129 dB' },
    { id: 'cu-4', index: '04', x: 702, y: 168, label: 'Khối tản nhiệt nhôm đúc', metric: 'Chênh 14 °C tải max' },
  ],
  rear: [
    { id: 're-1', index: '01', x: 226, y: 264, label: 'XLR / TRS cân bằng', metric: 'Trở kháng 20 kΩ' },
    { id: 're-2', index: '02', x: 528, y: 158, label: 'USB-C & AES/EBU', metric: '32-bit / 384 kHz' },
    { id: 're-3', index: '03', x: 645, y: 158, label: 'DIP EQ bù vị trí tường', metric: '0 / -2 / -4 dB' },
    { id: 're-4', index: '04', x: 704, y: 296, label: 'Cổng nguồn IEC tách nhiễu', metric: '100–240 V · 50/60 Hz' },
  ],
};

export const BAND_FREQUENCIES = [
  '25', '32', '40', '50', '63', '80', '100', '125',
  '160', '200', '250', '315', '400', '500', '630', '800',
  '1k', '1.6k', '2.5k', '4k', '6.3k', '10k', '16k', '20k',
];

export const EQ_PRESETS: EqPreset[] = [
  {
    id: 'reference',
    label: 'Reference',
    tag: 'Phẳng kiểm âm',
    targetDb: '0.0 dB',
    ceiling: '±1.2 dB',
    gains: [-1.2, -0.6, 0, 0.2, 0.1, 0, 0, 0, -0.2, 0, 0.1, 0.1, 0, 0, 0, 0, 0.1, 0.2, 0, 0, -0.1, -0.2, -0.4, -0.8],
  },
  {
    id: 'mastering',
    label: 'Mastering',
    tag: 'Tách dải chi tiết',
    targetDb: '+1.4 dB',
    ceiling: '±1.5 dB',
    gains: [1.8, 2.2, 1.5, 0.8, 0.3, -0.4, -0.8, -0.5, 0, 0.2, 0, -0.3, -0.5, 0.1, 0.6, 1.1, 1.4, 1.8, 2.1, 1.6, 1.2, 0.8, 0.4, -0.2],
  },
  {
    id: 'latenight',
    label: 'Late-Night',
    tag: 'Nén dải đêm',
    targetDb: '-9.0 dB',
    ceiling: '±2.0 dB',
    gains: [-5.5, -4.2, -2.5, -0.8, 0.8, 1.8, 2.1, 1.5, 0.8, 0.2, 0, 0.4, 0.8, 1.4, 1.6, 1.2, 0.6, 0.2, -0.6, -1.8, -2.8, -3.9, -4.8, -6.2],
  },
];

export const SPEC_ROWS: SpecRow[] = [
  { id: 'freq', category: 'acoustic', label: 'Đáp tuyến tần số (-3 dB)', unit: 'Hz', numeric: true, compact: '45 – 28.000', studio: '38 – 34.000', reference: '32 – 38.000' },
  { id: 'spl', category: 'acoustic', label: 'SPL tối đa (cặp @ 1 m)', unit: 'dB', numeric: true, compact: '104', studio: '110', reference: '116' },
  { id: 'power', category: 'acoustic', label: 'Công suất RMS mỗi kênh', unit: 'W', numeric: true, compact: '60', studio: '100', reference: '140' },
  { id: 'thd', category: 'acoustic', label: 'Độ méo hài tổng THD+N', unit: '%', numeric: true, compact: '0,008', studio: '0,003', reference: '0,0015' },
  { id: 'snr', category: 'acoustic', label: 'Tỷ số tín hiệu / nhiễu', unit: 'dB', numeric: true, compact: '118', studio: '126', reference: '129' },
  { id: 'cross', category: 'acoustic', label: 'Tần số phân tần DSP', unit: 'kHz', numeric: true, compact: '2,4', studio: '2,1', reference: '1,8' },
  { id: 'dac', category: 'connectivity', label: 'Độ phân giải DAC nội bộ', compact: '24-bit / 96 kHz', studio: '32-bit / 192 kHz', reference: 'R2R / 384 kHz' },
  { id: 'analog', category: 'connectivity', label: 'Ngõ vào Analog cân bằng', compact: '2 × TRS', studio: '2 × XLR/TRS', reference: '4 × XLR/TRS' },
  { id: 'digital', category: 'connectivity', label: 'Ngõ vào số Digital', compact: 'USB-C', studio: 'USB-C · Optical', reference: 'USB-C · AES/EBU' },
  { id: 'headphone', category: 'connectivity', label: 'Trở kháng tai nghe khuyên dùng', unit: 'Ω', numeric: true, compact: '16 – 250', studio: '16 – 600', reference: '16 – 600' },
  { id: 'latency', category: 'connectivity', label: 'Độ trễ đường DSP', unit: 'ms', numeric: true, compact: '2,1', studio: '1,4', reference: '0,9' },
  { id: 'chassis', category: 'physical', label: 'Vật liệu khung vỏ', compact: 'Nhôm AL-6061', studio: 'Nhôm AL-6061', reference: 'Nhôm AL-6061 T6' },
  { id: 'dims', category: 'physical', label: 'Kích thước loa (R×C×S)', unit: 'mm', numeric: true, compact: '168×260×192', studio: '190×295×224', reference: '214×332×256' },
  { id: 'weight', category: 'physical', label: 'Khối lượng mỗi loa', unit: 'kg', numeric: true, compact: '4,8', studio: '6,9', reference: '9,4' },
  { id: 'console', category: 'physical', label: 'Khối lượng bàn điều khiển', unit: 'kg', numeric: true, compact: '1,6', studio: '2,1', reference: '2,6' },
  { id: 'warranty', category: 'physical', label: 'Bảo hành chính hãng', unit: 'năm', numeric: true, compact: '3', studio: '5', reference: '5' },
];

export const SHOWROOMS = [
  { id: 'ship', label: 'Giao tận nơi (toàn quốc · bảo hiểm 100%)', extraDays: 0 },
  { id: 'hcm', label: 'Studio Quận 3 — 184 Võ Văn Tần, TP.HCM', extraDays: -2 },
  { id: 'hn', label: 'Phòng nghe Tây Hồ — 46 Quảng An, Hà Nội', extraDays: -1 },
  { id: 'dn', label: 'Đại lý kỹ thuật — 28 Nguyễn Văn Linh, Đà Nẵng', extraDays: 1 },
];

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))} ₫`;
}

export function formatEtaDate(minDays: number, maxDays: number): string {
  const clampMin = Math.max(2, minDays);
  const clampMax = Math.max(clampMin + 2, maxDays);
  const start = new Date();
  start.setDate(start.getDate() + clampMin);
  const end = new Date();
  end.setDate(end.getDate() + clampMax);
  const fmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function getConfigSku(editionId: EditionId, finishId: FinishId, accessoryIds: string[]): string {
  const edCode = editionId === 'compact' ? 'CMP' : editionId === 'studio' ? 'STD' : 'REF';
  const finCode = finishId === 'silver' ? 'AG01' : finishId === 'obsidian' ? 'OB02' : 'CU03';
  const accPart = accessoryIds.length
    ? '-' + accessoryIds.map((id) => (id === 'xlr-pair' ? 'XLR' : id === 'iso-block' ? 'ISO' : 'ECM')).sort().join('')
    : '';
  return `KNT-A1-${edCode}-${finCode}${accPart}`;
}

export const COPYABLE_SPEC_IDS = new Set(['freq', 'power', 'headphone', 'digital', 'analog', 'dac']);

