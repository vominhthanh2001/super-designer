export type SleepStage = 'awake' | 'rem' | 'light' | 'deep';

export type SyncState = 'synced' | 'syncing' | 'unworn' | 'ble_error';

export type NavTab = 'today' | 'sleep' | 'heart' | 'profile';

export interface HypnogramSegment {
  /** Minutes elapsed from night start */
  startMin: number;
  endMin: number;
  stage: SleepStage;
  hr: number;
  hrv: number;
}

export interface StageBreakdown {
  stage: SleepStage;
  label: string;
  minutes: number;
  percent: number;
  targetHint: string;
}

export interface SleepInsight {
  id: string;
  title: string;
  metric: string;
  summary: string;
  guidance: string;
}

export interface NightRecord {
  id: string;
  selectorLabel: string;
  shortDate: string;
  dateFull: string;
  readinessScore: number;
  readinessStatus: string;
  readinessTone: 'accent' | 'sage' | 'danger';
  sleepDurationMin: number;
  timeInBedMin: number;
  bedtimeLabel: string;
  waketimeLabel: string;
  /** Clock minute offset from 00:00 (e.g., 22:45 = 1365) */
  startClockMin: number;
  efficiencyPct: number;
  hrvMs: number;
  hrvDeltaMs: number;
  rhrBpm: number;
  rhrDeltaBpm: number;
  tempDeltaC: number;
  spo2Pct: number;
  respiratoryRate: number;
  stages: StageBreakdown[];
  hypnogram: HypnogramSegment[];
  insights: SleepInsight[];
  defaultNote: string;
}

export interface SevenDaySleepPoint {
  id: string;
  dayShort: string;
  dateLabel: string;
  durationMin: number;
  targetMin: number;
  debtDeltaMin: number;
  readiness: number;
  deepMin: number;
  remMin: number;
}

export interface HeartTrendPoint {
  label: string;
  fullDate: string;
  hrvMs: number;
  rhrBpm: number;
  baselineHrv: number;
}

export interface BiometricAnomaly {
  id: string;
  code: string;
  title: string;
  timestamp: string;
  severity: 'ok' | 'warn' | 'bad';
  statusLabel: string;
  deltaLabel: string;
  metricSummary: string;
  context: string;
  recommendation: string;
}

export interface HabitItem {
  id: string;
  label: string;
  detail: string;
  defaultDone: boolean;
}

export const STAGE_META: Record<
  SleepStage,
  { label: string; color: string; rowIndex: number }
> = {
  awake: { label: 'Thức', color: '#D9A45B', rowIndex: 0 },
  rem: { label: 'REM', color: '#58B894', rowIndex: 1 },
  light: { label: 'Ngủ nông', color: '#7E8DA2', rowIndex: 2 },
  deep: { label: 'Ngủ sâu', color: '#4C7CA8', rowIndex: 3 },
};

export function formatDuration(totalMin: number): string {
  const abs = Math.abs(Math.round(totalMin));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h === 0) return `${m}p`;
  return `${h}g ${String(m).padStart(2, '0')}p`;
}

export function formatSignedMin(deltaMin: number): string {
  if (deltaMin === 0) return '0p';
  const sign = deltaMin > 0 ? '+' : '-';
  return `${sign}${formatDuration(Math.abs(deltaMin))}`;
}

export function formatClockFromOffset(startClockMin: number, offsetMin: number): string {
  const wrapped = ((startClockMin + offsetMin) % 1440 + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const DEFAULT_HABITS: HabitItem[] = [
  {
    id: 'no-caffeine',
    label: 'Không caffeine sau 14:00',
    detail: 'Giảm thời gian trễ vào giấc 16 phút',
    defaultDone: true,
  },
  {
    id: 'stretch-15',
    label: 'Giãn cơ 15 phút',
    detail: 'Hạ nhịp nghỉ đầu giấc xuống 54 bpm',
    defaultDone: true,
  },
  {
    id: 'cool-room',
    label: 'Phòng ngủ 22°C',
    detail: 'Tăng tỷ lệ ngủ sâu chu kỳ 1–2',
    defaultDone: false,
  },
];

export const NIGHT_RECORDS: NightRecord[] = [
  {
    id: '2026-12-24',
    selectorLabel: 'Đêm qua · 24/12',
    shortDate: '24/12',
    dateFull: 'Thứ Năm, 24/12/2026',
    readinessScore: 86,
    readinessStatus: 'Ổn định',
    readinessTone: 'accent',
    sleepDurationMin: 462,
    timeInBedMin: 465,
    bedtimeLabel: '22:45',
    waketimeLabel: '06:30',
    startClockMin: 22 * 60 + 45,
    efficiencyPct: 94,
    hrvMs: 68,
    hrvDeltaMs: 6,
    rhrBpm: 54,
    rhrDeltaBpm: -2,
    tempDeltaC: -0.1,
    spo2Pct: 98,
    respiratoryRate: 13.8,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', minutes: 114, percent: 25, targetHint: 'Chuẩn 20–25%' },
      { stage: 'rem', label: 'REM', minutes: 108, percent: 23, targetHint: 'Chuẩn 20–25%' },
      { stage: 'light', label: 'Ngủ nông', minutes: 222, percent: 48, targetHint: 'Ổn định' },
      { stage: 'awake', label: 'Thức', minutes: 18, percent: 4, targetHint: 'Thấp < 6%' },
    ],
    hypnogram: [
      { startMin: 0, endMin: 12, stage: 'awake', hr: 63, hrv: 48 },
      { startMin: 12, endMin: 34, stage: 'light', hr: 58, hrv: 56 },
      { startMin: 34, endMin: 78, stage: 'deep', hr: 52, hrv: 72 },
      { startMin: 78, endMin: 98, stage: 'light', hr: 55, hrv: 64 },
      { startMin: 98, endMin: 120, stage: 'rem', hr: 59, hrv: 61 },
      { startMin: 120, endMin: 146, stage: 'light', hr: 55, hrv: 66 },
      { startMin: 146, endMin: 194, stage: 'deep', hr: 51, hrv: 75 },
      { startMin: 194, endMin: 220, stage: 'light', hr: 54, hrv: 69 },
      { startMin: 220, endMin: 248, stage: 'rem', hr: 58, hrv: 65 },
      { startMin: 248, endMin: 254, stage: 'awake', hr: 62, hrv: 53 },
      { startMin: 254, endMin: 294, stage: 'light', hr: 54, hrv: 70 },
      { startMin: 294, endMin: 316, stage: 'deep', hr: 52, hrv: 74 },
      { startMin: 316, endMin: 350, stage: 'light', hr: 54, hrv: 69 },
      { startMin: 350, endMin: 382, stage: 'rem', hr: 57, hrv: 66 },
      { startMin: 382, endMin: 428, stage: 'light', hr: 55, hrv: 68 },
      { startMin: 428, endMin: 454, stage: 'rem', hr: 59, hrv: 64 },
      { startMin: 454, endMin: 465, stage: 'awake', hr: 64, hrv: 55 },
    ],
    insights: [
      {
        id: 'circadian',
        title: 'Nhịp sinh học ổn định',
        metric: 'Lệch +12p',
        summary: 'Giờ lên giường 22:45 khớp sát cửa sổ tiết melatonin cá nhân.',
        guidance: 'Duy trì khung 22:30–23:00 để giữ HRV trung bình trên 65 ms.',
      },
      {
        id: 'deep-window',
        title: 'Phục hồi cơ bắp chu kỳ đầu',
        metric: '1g 54p sâu',
        summary: '80% giấc ngủ sâu hoàn thành trước 02:30, nhịp tim chạm đáy sớm lúc 01:55.',
        guidance: 'Đủ nền phục hồi cho buổi chạy nhịp độ vừa trong ngày.',
      },
      {
        id: 'micro-arousal',
        title: 'Thức giấc vi mô rất thấp',
        metric: '18p · 4%',
        summary: 'Chỉ ghi nhận một lần tỉnh ngắn 6 phút vào 02:53 rồi quay lại giấc nhanh.',
        guidance: 'Không cần điều chỉnh nhiệt độ phòng ngủ hiện tại.',
      },
    ],
    defaultNote: 'Đọc sách giấy 20 phút trước khi tắt đèn, dậy tỉnh táo không cần báo thức phụ.',
  },
  {
    id: '2026-12-23',
    selectorLabel: '23/12 · Tối ưu',
    shortDate: '23/12',
    dateFull: 'Thứ Tư, 23/12/2026',
    readinessScore: 91,
    readinessStatus: 'Tối ưu',
    readinessTone: 'sage',
    sleepDurationMin: 488,
    timeInBedMin: 495,
    bedtimeLabel: '22:30',
    waketimeLabel: '06:45',
    startClockMin: 22 * 60 + 30,
    efficiencyPct: 96,
    hrvMs: 74,
    hrvDeltaMs: 12,
    rhrBpm: 52,
    rhrDeltaBpm: -4,
    tempDeltaC: 0.0,
    spo2Pct: 99,
    respiratoryRate: 13.4,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', minutes: 126, percent: 26, targetHint: 'Vượt chuẩn' },
      { stage: 'rem', label: 'REM', minutes: 118, percent: 24, targetHint: 'Chuẩn 20–25%' },
      { stage: 'light', label: 'Ngủ nông', minutes: 229, percent: 47, targetHint: 'Ổn định' },
      { stage: 'awake', label: 'Thức', minutes: 15, percent: 3, targetHint: 'Rất thấp' },
    ],
    hypnogram: [
      { startMin: 0, endMin: 9, stage: 'awake', hr: 60, hrv: 54 },
      { startMin: 9, endMin: 30, stage: 'light', hr: 55, hrv: 64 },
      { startMin: 30, endMin: 86, stage: 'deep', hr: 50, hrv: 79 },
      { startMin: 86, endMin: 112, stage: 'light', hr: 53, hrv: 72 },
      { startMin: 112, endMin: 138, stage: 'rem', hr: 56, hrv: 69 },
      { startMin: 138, endMin: 164, stage: 'light', hr: 53, hrv: 74 },
      { startMin: 164, endMin: 214, stage: 'deep', hr: 49, hrv: 82 },
      { startMin: 214, endMin: 248, stage: 'light', hr: 52, hrv: 76 },
      { startMin: 248, endMin: 280, stage: 'rem', hr: 55, hrv: 72 },
      { startMin: 280, endMin: 320, stage: 'light', hr: 52, hrv: 75 },
      { startMin: 320, endMin: 340, stage: 'deep', hr: 50, hrv: 78 },
      { startMin: 340, endMin: 382, stage: 'light', hr: 52, hrv: 75 },
      { startMin: 382, endMin: 422, stage: 'rem', hr: 55, hrv: 71 },
      { startMin: 422, endMin: 465, stage: 'light', hr: 53, hrv: 73 },
      { startMin: 465, endMin: 489, stage: 'rem', hr: 57, hrv: 69 },
      { startMin: 489, endMin: 495, stage: 'awake', hr: 61, hrv: 60 },
    ],
    insights: [
      {
        id: 'peak-hrv',
        title: 'Biến thiên HRV đạt đỉnh tuần',
        metric: '74 ms · +12',
        summary: 'Hệ phó giao cảm chiếm ưu thế liên tục suốt 5 chu kỳ ngủ hoàn chỉnh.',
        guidance: 'Phù hợp cho bài tập cường độ cao hoặc lịch làm việc đòi hỏi tập trung sâu.',
      },
      {
        id: 'early-nadir',
        title: 'Đáy nhịp tim đạt sớm',
        metric: '52 bpm lúc 01:10',
        summary: 'Bữa tối kết thúc sớm trước 19:15 giúp tim hạ tải ngay trong chu kỳ 1.',
        guidance: 'Giữ khoảng cách tối thiểu 3 giờ giữa bữa tối và giờ đi ngủ.',
      },
    ],
    defaultNote: 'Ăn tối sớm lúc 19:00, đi bộ nhẹ 20 phút, ngủ liền mạch đến sáng.',
  },
  {
    id: '2026-12-22',
    selectorLabel: '22/12 · Thiếu ngủ',
    shortDate: '22/12',
    dateFull: 'Thứ Ba, 22/12/2026',
    readinessScore: 64,
    readinessStatus: 'Cần phục hồi',
    readinessTone: 'danger',
    sleepDurationMin: 354,
    timeInBedMin: 375,
    bedtimeLabel: '00:15',
    waketimeLabel: '06:30',
    startClockMin: 15,
    efficiencyPct: 86,
    hrvMs: 51,
    hrvDeltaMs: -11,
    rhrBpm: 61,
    rhrDeltaBpm: 5,
    tempDeltaC: 0.4,
    spo2Pct: 97,
    respiratoryRate: 15.1,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', minutes: 66, percent: 19, targetHint: 'Thiếu nhẹ' },
      { stage: 'rem', label: 'REM', minutes: 64, percent: 18, targetHint: 'Thiếu nhẹ' },
      { stage: 'light', label: 'Ngủ nông', minutes: 194, percent: 55, targetHint: 'Tăng nhẹ' },
      { stage: 'awake', label: 'Thức', minutes: 30, percent: 8, targetHint: 'Ngắt quãng' },
    ],
    hypnogram: [
      { startMin: 0, endMin: 18, stage: 'awake', hr: 69, hrv: 41 },
      { startMin: 18, endMin: 56, stage: 'light', hr: 64, hrv: 47 },
      { startMin: 56, endMin: 92, stage: 'deep', hr: 59, hrv: 56 },
      { startMin: 92, endMin: 138, stage: 'light', hr: 62, hrv: 50 },
      { startMin: 138, endMin: 162, stage: 'rem', hr: 65, hrv: 48 },
      { startMin: 162, endMin: 174, stage: 'awake', hr: 68, hrv: 42 },
      { startMin: 174, endMin: 218, stage: 'light', hr: 61, hrv: 51 },
      { startMin: 218, endMin: 248, stage: 'deep', hr: 58, hrv: 55 },
      { startMin: 248, endMin: 298, stage: 'light', hr: 61, hrv: 52 },
      { startMin: 298, endMin: 338, stage: 'rem', hr: 64, hrv: 49 },
      { startMin: 338, endMin: 363, stage: 'light', hr: 63, hrv: 50 },
      { startMin: 363, endMin: 375, stage: 'awake', hr: 68, hrv: 44 },
    ],
    insights: [
      {
        id: 'late-onset',
        title: 'Đi ngủ trễ 90 phút',
        metric: 'Nợ ngủ -1g 36p',
        summary: 'Vào giấc lúc 00:15 làm cắt ngắn chu kỳ REM cuối sáng và kéo nhiệt độ nền tăng +0.4°C.',
        guidance: 'Ưu tiên ngủ bù sớm hơn 45 phút tối nay, tránh bài tập cường độ cao.',
      },
      {
        id: 'rhr-elevated',
        title: 'Nhịp nghỉ tăng +5 bpm',
        metric: '61 bpm · HRV 51 ms',
        summary: 'Tim duy trì mức cao suốt nửa đầu đêm do hoàn thành báo cáo khuya.',
        guidance: 'Bổ sung nước điện giải và hạn chế màn hình xanh sau 21:30.',
      },
    ],
    defaultNote: 'Hoàn tất bản phát hành muộn, uống trà đen lúc 16:30 nên khó vào giấc.',
  },
];

export const SEVEN_DAY_SLEEP: SevenDaySleepPoint[] = [
  { id: '2026-12-18', dayShort: 'T2', dateLabel: '18/12', durationMin: 445, targetMin: 450, debtDeltaMin: -5, readiness: 82, deepMin: 102, remMin: 98 },
  { id: '2026-12-19', dayShort: 'T3', dateLabel: '19/12', durationMin: 428, targetMin: 450, debtDeltaMin: -22, readiness: 78, deepMin: 94, remMin: 92 },
  { id: '2026-12-20', dayShort: 'T4', dateLabel: '20/12', durationMin: 470, targetMin: 450, debtDeltaMin: 20, readiness: 87, deepMin: 118, remMin: 110 },
  { id: '2026-12-21', dayShort: 'T5', dateLabel: '21/12', durationMin: 456, targetMin: 450, debtDeltaMin: 6, readiness: 84, deepMin: 108, remMin: 104 },
  { id: '2026-12-22', dayShort: 'T6', dateLabel: '22/12', durationMin: 354, targetMin: 450, debtDeltaMin: -96, readiness: 64, deepMin: 66, remMin: 64 },
  { id: '2026-12-23', dayShort: 'T7', dateLabel: '23/12', durationMin: 488, targetMin: 450, debtDeltaMin: 38, readiness: 91, deepMin: 126, remMin: 118 },
  { id: '2026-12-24', dayShort: 'CN', dateLabel: '24/12', durationMin: 462, targetMin: 450, debtDeltaMin: 12, readiness: 86, deepMin: 114, remMin: 108 },
];

export const HEART_TREND_7D: HeartTrendPoint[] = [
  { label: '18/12', fullDate: 'Thứ Hai, 18/12', hrvMs: 63, rhrBpm: 56, baselineHrv: 62 },
  { label: '19/12', fullDate: 'Thứ Ba, 19/12', hrvMs: 59, rhrBpm: 57, baselineHrv: 62 },
  { label: '20/12', fullDate: 'Thứ Tư, 20/12', hrvMs: 67, rhrBpm: 55, baselineHrv: 62 },
  { label: '21/12', fullDate: 'Thứ Năm, 21/12', hrvMs: 65, rhrBpm: 55, baselineHrv: 62 },
  { label: '22/12', fullDate: 'Thứ Sáu, 22/12', hrvMs: 51, rhrBpm: 61, baselineHrv: 62 },
  { label: '23/12', fullDate: 'Thứ Bảy, 23/12', hrvMs: 74, rhrBpm: 52, baselineHrv: 62 },
  { label: '24/12', fullDate: 'Chủ Nhật, 24/12', hrvMs: 68, rhrBpm: 54, baselineHrv: 62 },
];

export const HEART_TREND_30D: HeartTrendPoint[] = [
  { label: '25/11', fullDate: '25/11/2026', hrvMs: 58, rhrBpm: 58, baselineHrv: 61 },
  { label: '28/11', fullDate: '28/11/2026', hrvMs: 61, rhrBpm: 57, baselineHrv: 61 },
  { label: '01/12', fullDate: '01/12/2026', hrvMs: 64, rhrBpm: 56, baselineHrv: 61 },
  { label: '04/12', fullDate: '04/12/2026', hrvMs: 60, rhrBpm: 57, baselineHrv: 61 },
  { label: '07/12', fullDate: '07/12/2026', hrvMs: 66, rhrBpm: 55, baselineHrv: 62 },
  { label: '10/12', fullDate: '10/12/2026', hrvMs: 63, rhrBpm: 56, baselineHrv: 62 },
  { label: '13/12', fullDate: '13/12/2026', hrvMs: 69, rhrBpm: 54, baselineHrv: 62 },
  { label: '16/12', fullDate: '16/12/2026', hrvMs: 62, rhrBpm: 56, baselineHrv: 62 },
  { label: '19/12', fullDate: '19/12/2026', hrvMs: 59, rhrBpm: 57, baselineHrv: 62 },
  { label: '22/12', fullDate: '22/12/2026', hrvMs: 51, rhrBpm: 61, baselineHrv: 62 },
  { label: '23/12', fullDate: '23/12/2026', hrvMs: 74, rhrBpm: 52, baselineHrv: 62 },
  { label: '24/12', fullDate: '24/12/2026', hrvMs: 68, rhrBpm: 54, baselineHrv: 62 },
];

export const BIOMETRIC_ANOMALIES: BiometricAnomaly[] = [
  {
    id: 'anm-1',
    code: 'BIO-2412-0155',
    title: 'Đáy nhịp nghỉ ổn định sớm trong chu kỳ 2',
    timestamp: '24/12 · 01:55',
    severity: 'ok',
    statusLabel: 'Ổn định',
    deltaLabel: '-2 bpm',
    metricSummary: '54 bpm · HRV 75 ms',
    context: 'Nhịp tim đạt điểm thấp nhất sau 3 giờ 10 phút ngủ, cho thấy phục hồi phó giao cảm tốt.',
    recommendation: 'Tiếp tục duy trì khung ăn tối trước 19:30 và thói quen giãn cơ nhẹ.',
  },
  {
    id: 'anm-2',
    code: 'BIO-2212-0048',
    title: 'Nhịp nghỉ tăng bất thường kèm căng thẳng giao cảm cuối ngày',
    timestamp: '22/12 · 00:48',
    severity: 'bad',
    statusLabel: 'Cảnh báo',
    deltaLabel: '+5 bpm',
    metricSummary: '61 bpm · HRV 51 ms',
    context: 'Biến thiên HRV giảm 11 ms so với nền 30 ngày (62 ms), thân nhiệt da tăng +0.4°C sau 00:15.',
    recommendation: 'Giảm khối lượng vận động cường độ cao trong 24 giờ và đi ngủ trước 23:00.',
  },
  {
    id: 'anm-3',
    code: 'BIO-2012-0412',
    title: 'Chu kỳ thở đều & SpO2 duy trì ngưỡng tối ưu',
    timestamp: '20/12 · 04:12',
    severity: 'ok',
    statusLabel: 'Ổn định',
    deltaLabel: '0.0°C',
    metricSummary: '13.6 nhịp/p · SpO2 99%',
    context: 'Không ghi nhận dao động oxy máu hoặc gián đoạn hô hấp trong pha REM dài.',
    recommendation: 'Hồ sơ hô hấp bình thường, không cần can thiệp lâm sàng.',
  },
  {
    id: 'anm-4',
    code: 'BIO-1912-0220',
    title: 'Dao động HRV nhẹ sau buổi chạy biến tốc chiều muộn',
    timestamp: '19/12 · 02:20',
    severity: 'warn',
    statusLabel: 'Theo dõi',
    deltaLabel: '-3 ms',
    metricSummary: '59 ms · 57 bpm',
    context: 'Phục hồi hệ thần kinh tự chủ chậm hơn 45 phút so với nền trung bình khi tập sau 18:30.',
    recommendation: 'Dịch lịch tập cường độ cao lên trước 17:30 hoặc thêm 10 phút thở chậm sau tập.',
  },
];

export const DEVICE_PROFILE = {
  userName: 'Trần Minh Khôi',
  memberTag: 'Nam · 32 tuổi · Mục tiêu 7g 30p',
  clinicianName: 'BS. Nguyễn Hoàng Bảo Châu — Phòng khám Giấc ngủ ĐH Y Dược',
  deviceName: 'Nhịp Sâu Band S2',
  batteryPct: 74,
  firmware: 'FW 3.4.2',
  lastSyncLabel: '06:34 hôm nay',
  serialNumber: 'NS-S2-8841-VN',
  healthExportId: 'HLTH-2412-907K',
};
