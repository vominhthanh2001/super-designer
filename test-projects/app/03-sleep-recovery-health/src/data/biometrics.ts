export type SleepStage = 'awake' | 'rem' | 'light' | 'deep';

export type SyncState = 'synced' | 'syncing' | 'unworn' | 'disconnected';

export type NavTab = 'today' | 'sleep' | 'heart' | 'profile';

export type HumanTone = 'sage' | 'accent' | 'neutral';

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
  roleHint: string;
  minutes: number;
  percent: number;
  statusNote: string;
}

export interface SleepInsight {
  id: string;
  title: string;
  metric: string;
  summary: string;
  guidance: string;
}

export interface PlainMetricDetail {
  id: string;
  humanLabel: string;
  technicalTag: string;
  valueText: string;
  comparisonText: string;
  inRange: boolean;
  whyItMatters: string;
}

export interface NightRecord {
  id: string;
  selectorLabel: string;
  shortPillLabel: string;
  shortDate: string;
  dateFull: string;
  readinessScore: number;
  /** Position along personal range track: 0..100 (normal band is 58..88) */
  baselinePositionPct: number;
  readinessBadge: string;
  readinessTone: HumanTone;
  verdictHeadline: string;
  dailyGuidance: string;
  baselineCaption: string;
  sleepTakeaway: string;
  sleepQualityHeadline: string;
  sleepDurationMin: number;
  sleepDurationVerdict: string;
  timeInBedMin: number;
  bedtimeLabel: string;
  waketimeLabel: string;
  /** Clock minute offset from 00:00 (e.g., 22:45 = 1365) */
  startClockMin: number;
  efficiencyPct: number;
  heartCalmLabel: string;
  relaxLevelLabel: string;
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
  metricDetails: PlainMetricDetail[];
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
  baselineRhr: number;
}

export interface HeartHighlight {
  id: string;
  code: string;
  title: string;
  whenLabel: string;
  tone: HumanTone;
  statusLabel: string;
  plainSummary: string;
  metricSummary: string;
  baselineComparison: string;
  whyItHappened: string;
  nextStep: string;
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
  awake: { label: 'Tỉnh giấc', color: '#D9A45B', rowIndex: 0 },
  rem: { label: 'Ngủ mơ', color: '#58B894', rowIndex: 1 },
  light: { label: 'Ngủ nhẹ', color: '#7E8DA2', rowIndex: 2 },
  deep: { label: 'Ngủ sâu', color: '#4C7CA8', rowIndex: 3 },
};

export const PERSONAL_BASELINES = {
  sleepTargetMin: 450, // 7g 30p
  rhrLow: 52,
  rhrHigh: 57,
  hrvLow: 58,
  hrvHigh: 69,
};

export function formatDuration(totalMin: number): string {
  const abs = Math.abs(Math.round(totalMin));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h === 0) return `${m}p`;
  return `${h}g ${String(m).padStart(2, '0')}p`;
}

export function formatDeltaHuman(deltaMin: number): string {
  if (deltaMin === 0) return 'Đúng mục tiêu';
  if (deltaMin > 0) return `Dư ${formatDuration(deltaMin)}`;
  return `Thiếu ${formatDuration(Math.abs(deltaMin))}`;
}

export function formatClockFromOffset(startClockMin: number, offsetMin: number): string {
  const wrapped = (((startClockMin + offsetMin) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const DEFAULT_HABITS: HabitItem[] = [
  {
    id: 'no-caffeine',
    label: 'Ngừng cà phê sau 14:00',
    detail: 'Dễ chìm vào giấc hơn buổi tối',
    defaultDone: true,
  },
  {
    id: 'stretch-15',
    label: 'Giãn cơ nhẹ 15 phút',
    detail: 'Giúp cơ thể thả lỏng trước khi ngủ',
    defaultDone: true,
  },
  {
    id: 'cool-room',
    label: 'Giữ phòng mát khoảng 22°C',
    detail: 'Ngủ sâu lâu hơn trong nửa đầu đêm',
    defaultDone: false,
  },
];

export const NIGHT_RECORDS: NightRecord[] = [
  {
    id: '2026-12-24',
    selectorLabel: 'Đêm qua · 24/12',
    shortPillLabel: 'Đêm qua',
    shortDate: '24/12',
    dateFull: 'Thứ Năm, 24/12',
    readinessScore: 86,
    baselinePositionPct: 68,
    readinessBadge: 'Trong vùng ổn định',
    readinessTone: 'sage',
    verdictHeadline: 'Sáng nay cơ thể đủ sức',
    dailyGuidance: 'Phù hợp làm việc tập trung và vận động nhẹ nhàng.',
    baselineCaption: 'Nằm gọn trong vùng ổn định quen thuộc của bạn',
    sleepTakeaway: 'Ngủ sâu tốt, ít thức giấc giữa đêm',
    sleepQualityHeadline: 'Ngủ sâu đủ để phục hồi sức lực',
    sleepDurationMin: 462,
    sleepDurationVerdict: 'Đủ giấc',
    timeInBedMin: 465,
    bedtimeLabel: '22:45',
    waketimeLabel: '06:30',
    startClockMin: 22 * 60 + 45,
    efficiencyPct: 94,
    heartCalmLabel: 'Êm dịu',
    relaxLevelLabel: 'Thoải mái',
    hrvMs: 68,
    hrvDeltaMs: 6,
    rhrBpm: 54,
    rhrDeltaBpm: -2,
    tempDeltaC: -0.1,
    spo2Pct: 98,
    respiratoryRate: 13.8,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', roleHint: 'Hồi sức cơ thể', minutes: 114, percent: 25, statusNote: 'Rất tốt' },
      { stage: 'rem', label: 'Ngủ mơ', roleHint: 'Tốt cho trí nhớ', minutes: 108, percent: 23, statusNote: 'Cân đối' },
      { stage: 'light', label: 'Ngủ nhẹ', roleHint: 'Nghỉ ngơi đều', minutes: 222, percent: 48, statusNote: 'Bình thường' },
      { stage: 'awake', label: 'Tỉnh giấc', roleHint: 'Rất ngắn', minutes: 18, percent: 4, statusNote: 'Ít bị ngắt' },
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
        id: 'bedtime-rhythm',
        title: 'Đi ngủ sát giờ quen thuộc',
        metric: '22:45',
        summary: 'Bạn lên giường gần đúng khung giờ thường ngày nên chìm vào giấc khá nhanh.',
        guidance: 'Giữ thói quen ngủ khoảng 22:30–23:00 giúp sáng hôm sau dậy nhẹ đầu hơn.',
      },
      {
        id: 'deep-window',
        title: 'Ngủ sâu trọn nửa đầu đêm',
        metric: '1g 54p',
        summary: 'Phần lớn giấc ngủ sâu diễn ra trước 02:30, giúp cơ bắp và tinh thần được thả lỏng.',
        guidance: 'Hôm nay đủ sức cho một buổi chạy bộ nhẹ hoặc tập sức bền vừa phải.',
      },
      {
        id: 'quiet-night',
        title: 'Gần như không tỉnh giữa đêm',
        metric: '18p tỉnh',
        summary: 'Bạn chỉ tỉnh nhẹ khoảng 6 phút lúc gần 3 giờ sáng rồi ngủ tiếp ngay.',
        guidance: 'Nhiệt độ và không gian phòng hiện tại đang rất dễ chịu.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Nhịp tim khi ngủ',
        technicalTag: 'RHR',
        valueText: '54 nhịp/phút',
        comparisonText: 'Êm hơn thường lệ 2 nhịp',
        inRange: true,
        whyItMatters: 'Nhịp tim hạ thấp và đều khi ngủ cho thấy cơ thể thật sự được nghỉ ngơi, không phải gồng sức.',
      },
      {
        id: 'hrv',
        humanLabel: 'Độ thư giãn cơ thể',
        technicalTag: 'HRV',
        valueText: '68 ms',
        comparisonText: 'Trong vùng tốt của bạn (58–69 ms)',
        inRange: true,
        whyItMatters: 'Khoảng cách giữa các nhịp tim linh hoạt hơn khi bạn bớt căng thẳng và hồi sức nhanh.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Độ liền mạch giấc ngủ',
        technicalTag: 'Hiệu suất',
        valueText: '94%',
        comparisonText: 'Ngủ thật 7g 42p trên 7g 45p nằm giường',
        inRange: true,
        whyItMatters: 'Tỷ lệ thời gian thật sự ngủ trên tổng lúc nằm — trên 85% nghĩa là bạn ít trằn trọc.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Hơi thở & thân nhiệt da',
        technicalTag: 'Oxy 98%',
        valueText: '13.8 lần/phút · -0.1°C',
        comparisonText: 'Đều đặn suốt đêm',
        inRange: true,
        whyItMatters: 'Hơi thở đều và nhiệt độ ổn định giúp nhận biết sớm khi cơ thể sắp mệt hoặc cảm nhẹ.',
      },
    ],
    defaultNote: 'Đọc sách giấy 20 phút trước khi tắt đèn, sáng dậy tỉnh táo không cần báo thức phụ.',
  },
  {
    id: '2026-12-23',
    selectorLabel: 'Thứ Tư · 23/12',
    shortPillLabel: '23/12',
    shortDate: '23/12',
    dateFull: 'Thứ Tư, 23/12',
    readinessScore: 91,
    baselinePositionPct: 88,
    readinessBadge: 'Sung sức',
    readinessTone: 'sage',
    verdictHeadline: 'Bạn tràn đầy năng lượng',
    dailyGuidance: 'Cơ thể hồi phục rất tốt — phù hợp cho buổi tập mạnh hoặc việc cần tập trung sâu.',
    baselineCaption: 'Cao hơn mức trung bình hằng ngày của bạn',
    sleepTakeaway: 'Ngủ liền mạch suốt 8 tiếng, không tỉnh giữa đêm',
    sleepQualityHeadline: 'Giấc ngủ trọn vẹn nhất tuần qua',
    sleepDurationMin: 488,
    sleepDurationVerdict: 'Rất đủ giấc',
    timeInBedMin: 495,
    bedtimeLabel: '22:30',
    waketimeLabel: '06:45',
    startClockMin: 22 * 60 + 30,
    efficiencyPct: 96,
    heartCalmLabel: 'Rất êm',
    relaxLevelLabel: 'Thư thái',
    hrvMs: 74,
    hrvDeltaMs: 12,
    rhrBpm: 52,
    rhrDeltaBpm: -4,
    tempDeltaC: 0.0,
    spo2Pct: 99,
    respiratoryRate: 13.4,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', roleHint: 'Hồi sức cơ thể', minutes: 126, percent: 26, statusNote: 'Dồi dào' },
      { stage: 'rem', label: 'Ngủ mơ', roleHint: 'Tốt cho trí nhớ', minutes: 118, percent: 24, statusNote: 'Cân đối' },
      { stage: 'light', label: 'Ngủ nhẹ', roleHint: 'Nghỉ ngơi đều', minutes: 229, percent: 47, statusNote: 'Bình thường' },
      { stage: 'awake', label: 'Tỉnh giấc', roleHint: 'Hầu như không', minutes: 15, percent: 3, statusNote: 'Liền mạch' },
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
        id: 'peak-relax',
        title: 'Cơ thể thả lỏng tốt nhất tuần',
        metric: 'Rất êm',
        summary: 'Nhịp tim hạ sớm ngay sau khi ngủ và giữ trạng thái êm dịu suốt cả đêm.',
        guidance: 'Ngày lý tưởng để tập luyện sung sức hoặc xử lý việc quan trọng.',
      },
      {
        id: 'early-dinner',
        title: 'Ăn tối sớm giúp tim nghỉ nhanh',
        metric: '52 nhịp/p',
        summary: 'Bữa tối xong sớm trước 19:15 giúp dạ dày nhẹ nhàng trước khi lên giường.',
        guidance: 'Nên ăn tối xong cách giờ đi ngủ ít nhất 3 tiếng.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Nhịp tim khi ngủ',
        technicalTag: 'RHR',
        valueText: '52 nhịp/phút',
        comparisonText: 'Êm hơn thường lệ 4 nhịp',
        inRange: true,
        whyItMatters: 'Nhịp tim thấp hơn mức quen cho thấy tim được nghỉ ngơi sâu và hồi sức rất nhanh.',
      },
      {
        id: 'hrv',
        humanLabel: 'Độ thư giãn cơ thể',
        technicalTag: 'HRV',
        valueText: '74 ms',
        comparisonText: 'Cao hơn vùng quen (+12 ms)',
        inRange: true,
        whyItMatters: 'Mức thư giãn cao phản ánh cơ thể sẵn sàng tiếp nhận vận động hoặc áp lực công việc.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Độ liền mạch giấc ngủ',
        technicalTag: 'Hiệu suất',
        valueText: '96%',
        comparisonText: 'Ngủ thật 8g 08p, gần như không tỉnh',
        inRange: true,
        whyItMatters: 'Giấc ngủ liền mạch giúp bạn thức dậy sảng khoái dù không cần ngủ nướng thêm.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Hơi thở & thân nhiệt da',
        technicalTag: 'Oxy 99%',
        valueText: '13.4 lần/phút · 0.0°C',
        comparisonText: 'Rất ổn định',
        inRange: true,
        whyItMatters: 'Nhịp thở chậm đều và nhiệt độ cân bằng là dấu hiệu sức khỏe nền vững vàng.',
      },
    ],
    defaultNote: 'Ăn tối sớm lúc 19:00, đi bộ nhẹ 20 phút, ngủ một mạch tới sáng.',
  },
  {
    id: '2026-12-22',
    selectorLabel: 'Thứ Ba · 22/12',
    shortPillLabel: '22/12',
    shortDate: '22/12',
    dateFull: 'Thứ Ba, 22/12',
    readinessScore: 64,
    baselinePositionPct: 28,
    readinessBadge: 'Nên nghỉ thêm',
    readinessTone: 'accent',
    verdictHeadline: 'Hôm nay nên đi chậm lại',
    dailyGuidance: 'Đêm qua ngủ ít hơn thường lệ — ưu tiên việc nhẹ và lên giường sớm tối nay.',
    baselineCaption: 'Thấp hơn một chút so với vùng ổn định của bạn',
    sleepTakeaway: 'Ngủ muộn và tỉnh giữa chừng một lần',
    sleepQualityHeadline: 'Giấc ngủ ngắn, thiếu khoảng ngủ sâu',
    sleepDurationMin: 354,
    sleepDurationVerdict: 'Hơi thiếu ngủ',
    timeInBedMin: 375,
    bedtimeLabel: '00:15',
    waketimeLabel: '06:30',
    startClockMin: 15,
    efficiencyPct: 86,
    heartCalmLabel: 'Hơi nhanh',
    relaxLevelLabel: 'Hơi căng',
    hrvMs: 51,
    hrvDeltaMs: -11,
    rhrBpm: 61,
    rhrDeltaBpm: 5,
    tempDeltaC: 0.4,
    spo2Pct: 97,
    respiratoryRate: 15.1,
    stages: [
      { stage: 'deep', label: 'Ngủ sâu', roleHint: 'Hồi sức cơ thể', minutes: 66, percent: 19, statusNote: 'Hơi ít' },
      { stage: 'rem', label: 'Ngủ mơ', roleHint: 'Tốt cho trí nhớ', minutes: 64, percent: 18, statusNote: 'Hơi ít' },
      { stage: 'light', label: 'Ngủ nhẹ', roleHint: 'Nghỉ ngơi đều', minutes: 194, percent: 55, statusNote: 'Nhiều hơn thường' },
      { stage: 'awake', label: 'Tỉnh giấc', roleHint: 'Ngắt quãng nhẹ', minutes: 30, percent: 8, statusNote: 'Trằn trọc' },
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
        title: 'Đi ngủ trễ hơn thường lệ 1g 30p',
        metric: '00:15',
        summary: 'Lên giường sau nửa đêm làm rút ngắn khoảng ngủ sâu và khiến cơ thể hơi ấm hơn.',
        guidance: 'Tối nay thử tắt màn hình trước 22:00 để ngủ bù sớm khoảng 45 phút nhé.',
      },
      {
        id: 'heart-working',
        title: 'Tim đập hơi nhanh nửa đầu đêm',
        metric: '61 nhịp/p',
        summary: 'Làm việc khuya và uống trà buổi chiều khiến cơ thể mất nhiều thời gian để dịu lại.',
        guidance: 'Uống đủ nước trong ngày và chọn đi bộ nhẹ thay vì tập nặng.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Nhịp tim khi ngủ',
        technicalTag: 'RHR',
        valueText: '61 nhịp/phút',
        comparisonText: 'Nhanh hơn thường lệ 5 nhịp',
        inRange: false,
        whyItMatters: 'Khi ngủ muộn hoặc căng thẳng cuối ngày, tim cần làm việc nhiều hơn vào đầu giấc — hoàn toàn bình thường nếu chỉ diễn ra 1 đêm.',
      },
      {
        id: 'hrv',
        humanLabel: 'Độ thư giãn cơ thể',
        technicalTag: 'HRV',
        valueText: '51 ms',
        comparisonText: 'Thấp hơn vùng quen một chút',
        inRange: false,
        whyItMatters: 'Mức này chỉ nhắc bạn rằng cơ thể đang cần nghỉ ngơi thêm để hồi lại năng lượng.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Độ liền mạch giấc ngủ',
        technicalTag: 'Hiệu suất',
        valueText: '86%',
        comparisonText: 'Ngủ thật 5g 54p, trằn trọc đầu giấc',
        inRange: true,
        whyItMatters: 'Bạn vẫn ngủ tương đối sâu sau khi vào giấc, chỉ cần thêm tổng thời lượng ngủ.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Hơi thở & thân nhiệt da',
        technicalTag: 'Oxy 97%',
        valueText: '15.1 lần/phút · +0.4°C',
        comparisonText: 'Ấm nhẹ hơn mức thường ngày',
        inRange: false,
        whyItMatters: 'Thân nhiệt hơi nhích lên hay gặp sau đêm thức khuya — nếu ngủ bù đủ sẽ tự hạ lại.',
      },
    ],
    defaultNote: 'Hoàn tất việc muộn, uống trà đen lúc 16:30 nên khó chìm vào giấc.',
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
  { label: '18/12', fullDate: 'Thứ Hai, 18/12', hrvMs: 63, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: '19/12', fullDate: 'Thứ Ba, 19/12', hrvMs: 59, rhrBpm: 57, baselineHrv: 62, baselineRhr: 55 },
  { label: '20/12', fullDate: 'Thứ Tư, 20/12', hrvMs: 67, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: '21/12', fullDate: 'Thứ Năm, 21/12', hrvMs: 65, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: '22/12', fullDate: 'Thứ Sáu, 22/12', hrvMs: 51, rhrBpm: 61, baselineHrv: 62, baselineRhr: 55 },
  { label: '23/12', fullDate: 'Thứ Bảy, 23/12', hrvMs: 74, rhrBpm: 52, baselineHrv: 62, baselineRhr: 55 },
  { label: '24/12', fullDate: 'Chủ Nhật, 24/12', hrvMs: 68, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
];

export const HEART_TREND_30D: HeartTrendPoint[] = [
  { label: '25/11', fullDate: '25/11/2026', hrvMs: 58, rhrBpm: 58, baselineHrv: 61, baselineRhr: 56 },
  { label: '28/11', fullDate: '28/11/2026', hrvMs: 61, rhrBpm: 57, baselineHrv: 61, baselineRhr: 56 },
  { label: '01/12', fullDate: '01/12/2026', hrvMs: 64, rhrBpm: 56, baselineHrv: 61, baselineRhr: 56 },
  { label: '04/12', fullDate: '04/12/2026', hrvMs: 60, rhrBpm: 57, baselineHrv: 61, baselineRhr: 56 },
  { label: '07/12', fullDate: '07/12/2026', hrvMs: 66, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: '10/12', fullDate: '10/12/2026', hrvMs: 63, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: '13/12', fullDate: '13/12/2026', hrvMs: 69, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
  { label: '16/12', fullDate: '16/12/2026', hrvMs: 62, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: '19/12', fullDate: '19/12/2026', hrvMs: 59, rhrBpm: 57, baselineHrv: 62, baselineRhr: 55 },
  { label: '22/12', fullDate: '22/12/2026', hrvMs: 51, rhrBpm: 61, baselineHrv: 62, baselineRhr: 55 },
  { label: '23/12', fullDate: '23/12/2026', hrvMs: 74, rhrBpm: 52, baselineHrv: 62, baselineRhr: 55 },
  { label: '24/12', fullDate: '24/12/2026', hrvMs: 68, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
];

export const HEART_HIGHLIGHTS: HeartHighlight[] = [
  {
    id: 'hl-1',
    code: 'NS-2412-0155',
    title: 'Tim hạ nhịp sớm, ngủ rất êm',
    whenLabel: 'Đêm qua · 01:55',
    tone: 'sage',
    statusLabel: 'Rất êm',
    plainSummary: 'Nhịp tim hạ sớm sau khi vào giấc giúp sáng nay thức dậy nhẹ đầu.',
    metricSummary: '54 nhịp/phút · Thư giãn 75 ms',
    baselineComparison: 'Êm hơn thường lệ 2 nhịp/phút',
    whyItHappened: 'Bạn ăn tối sớm và đi ngủ đúng giờ nên cơ thể nhanh chóng bước vào chế độ nghỉ sâu.',
    nextStep: 'Tiếp tục giữ thói quen ăn tối trước 19:30 và giãn cơ nhẹ nhé.',
  },
  {
    id: 'hl-2',
    code: 'NS-2212-0048',
    title: 'Đêm ngủ muộn, tim đập hơi nhanh',
    whenLabel: '22/12 · 00:48',
    tone: 'accent',
    statusLabel: 'Cần nghỉ thêm',
    plainSummary: 'Tim cần thêm thời gian để dịu xuống sau một buổi tối làm việc khuya.',
    metricSummary: '61 nhịp/phút · Thư giãn 51 ms',
    baselineComparison: 'Nhanh hơn thường lệ 5 nhịp/phút',
    whyItHappened: 'Thức quá nửa đêm và uống trà chiều khiến cơ thể vẫn còn giữ nhịp tỉnh táo khi mới nằm.',
    nextStep: 'Không đáng lo — chỉ cần ngủ sớm hơn 45 phút vào tối hôm sau là tim dịu lại ngay.',
  },
  {
    id: 'hl-3',
    code: 'NS-2012-0412',
    title: 'Hơi thở đều đặn suốt cả đêm',
    whenLabel: '20/12 · 04:12',
    tone: 'sage',
    statusLabel: 'Bình thường',
    plainSummary: 'Nhịp thở nhẹ nhàng và oxy trong máu giữ ổn định liên tục.',
    metricSummary: '13.6 lần/phút · Oxy 99%',
    baselineComparison: 'Đúng trong vùng ổn định của bạn',
    whyItHappened: 'Đường thở thông thoáng và phòng ngủ đủ mát giúp bạn hít thở đều suốt giấc mơ.',
    nextStep: 'Mọi thứ đều tốt, bạn không cần thay đổi gì.',
  },
  {
    id: 'hl-4',
    code: 'NS-1912-0220',
    title: 'Cơ thể hồi chậm sau buổi chạy tối',
    whenLabel: '19/12 · 02:20',
    tone: 'neutral',
    statusLabel: 'Hơi mệt nhẹ',
    plainSummary: 'Tập thể dục sát giờ ngủ làm cơ thể mất thêm khoảng 45 phút để hạ nhiệt.',
    metricSummary: '57 nhịp/phút · Thư giãn 59 ms',
    baselineComparison: 'Sát rìa dưới vùng quen thuộc',
    whyItHappened: 'Vận động cường độ cao sau 18:30 vẫn giữ nhịp tim hơi cao trong giờ đầu đi ngủ.',
    nextStep: 'Thử dời giờ chạy lên trước 17:30 hoặc hít thở chậm 10 phút sau khi tập.',
  },
];

export const DEVICE_PROFILE = {
  userName: 'Trần Minh Khôi',
  memberTag: 'Mục tiêu ngủ 7g 30p · Ngủ khoảng 22:45',
  clinicianName: 'BS. Nguyễn Hoàng Bảo Châu — Phòng khám Giấc ngủ ĐH Y Dược',
  deviceName: 'Vòng tay Nhịp Sâu S2',
  batteryPct: 74,
  batteryDaysLabel: 'Còn khoảng 5 ngày',
  firmware: 'Phiên bản 3.4.2',
  lastSyncLabel: 'Cập nhật lúc 06:34 sáng nay',
  serialNumber: 'NS-S2-8841-VN',
  healthExportId: 'HLTH-2412-907K',
};
