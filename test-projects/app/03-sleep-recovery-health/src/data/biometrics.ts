export type SleepStage = 'awake' | 'rem' | 'light' | 'deep';

export type SyncState = 'synced' | 'syncing' | 'unworn' | 'disconnected';

export type NavTab = 'today' | 'sleep' | 'heart' | 'profile';

export type HumanTone = 'sage' | 'accent' | 'neutral';

export type PeriodId = 'last-night' | '7d' | '30d';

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
  id: PeriodId;
  selectorLabel: string;
  selectorMeta: string;
  shortPillLabel: string;
  shortDate: string;
  dateFull: string;
  summaryDurationLabel: string;
  readinessScore: number;
  /** Position along personal range track: 0..100 (steady band is 44..78) */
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
  { label: string; color: string; colorTop: string; rowIndex: number }
> = {
  awake: { label: 'Awake', color: '#D9A45B', colorTop: '#E9BC7B', rowIndex: 0 },
  rem: { label: 'REM', color: '#5CC49E', colorTop: '#78D7B4', rowIndex: 1 },
  light: { label: 'Light', color: '#8596AE', colorTop: '#9FB0C8', rowIndex: 2 },
  deep: { label: 'Deep', color: '#4E86B8', colorTop: '#6BA2D4', rowIndex: 3 },
};

export const PERSONAL_BASELINES = {
  sleepTargetMin: 450, // 7h 30m
  rhrLow: 52,
  rhrHigh: 57,
  hrvLow: 58,
  hrvHigh: 69,
};

export function formatDuration(totalMin: number): string {
  const abs = Math.abs(Math.round(totalMin));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatDeltaHuman(deltaMin: number): string {
  if (deltaMin === 0) return 'On goal';
  if (deltaMin > 0) return `+${formatDuration(deltaMin)}`;
  return `-${formatDuration(Math.abs(deltaMin))}`;
}

export function formatClockFromOffset(startClockMin: number, offsetMin: number): string {
  const wrapped = (((startClockMin + offsetMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export const DEFAULT_HABITS: HabitItem[] = [
  {
    id: 'no-caffeine',
    label: 'No caffeine after 2:00 PM',
    detail: 'Keeps evening sleep onset effortless',
    defaultDone: true,
  },
  {
    id: 'stretch-15',
    label: '15-minute evening unwind',
    detail: 'Helps resting heart rate settle earlier',
    defaultDone: true,
  },
  {
    id: 'cool-room',
    label: 'Keep bedroom cool (~68°F)',
    detail: 'Supports deeper first-half sleep cycles',
    defaultDone: false,
  },
];

export const NIGHT_RECORDS: NightRecord[] = [
  {
    id: 'last-night',
    selectorLabel: 'Last Night',
    selectorMeta: 'Thu, Dec 24',
    shortPillLabel: 'Last Night',
    shortDate: 'Dec 24',
    dateFull: 'Thu, Dec 24',
    summaryDurationLabel: 'Last night',
    readinessScore: 86,
    baselinePositionPct: 66,
    readinessBadge: 'In your steady zone',
    readinessTone: 'sage',
    verdictHeadline: 'Body restored & ready today',
    dailyGuidance: 'Great window for deep focus and steady training.',
    baselineCaption: 'Comfortably inside your personal steady zone',
    sleepTakeaway: 'Deep sleep restored, minimal wakeups',
    sleepQualityHeadline: 'Deep sleep restored physical recovery',
    sleepDurationMin: 462,
    sleepDurationVerdict: 'Full rest',
    timeInBedMin: 465,
    bedtimeLabel: '10:45 PM',
    waketimeLabel: '6:30 AM',
    startClockMin: 22 * 60 + 45,
    efficiencyPct: 94,
    heartCalmLabel: 'Calm',
    relaxLevelLabel: 'Relaxed',
    hrvMs: 68,
    hrvDeltaMs: 6,
    rhrBpm: 54,
    rhrDeltaBpm: -2,
    tempDeltaC: -0.1,
    spo2Pct: 98,
    respiratoryRate: 13.8,
    stages: [
      { stage: 'deep', label: 'Deep', roleHint: 'Physical repair', minutes: 114, percent: 25, statusNote: 'Strong' },
      { stage: 'rem', label: 'REM', roleHint: 'Memory & mood', minutes: 108, percent: 23, statusNote: 'Balanced' },
      { stage: 'light', label: 'Light', roleHint: 'Steady rest', minutes: 222, percent: 48, statusNote: 'Normal' },
      { stage: 'awake', label: 'Awake', roleHint: 'Brief stirrings', minutes: 18, percent: 4, statusNote: 'Minimal' },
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
        title: 'Consistent lights-out timing',
        metric: '10:45 PM',
        summary: 'You turned in right inside your usual bedtime window, helping you fall asleep in 12 minutes.',
        guidance: 'Holding bedtime between 10:30 PM and 11:00 PM keeps morning alertness steady.',
      },
      {
        id: 'deep-window',
        title: 'Strong first-half deep sleep',
        metric: '1h 54m',
        summary: 'Most of your restorative deep sleep landed before 2:30 AM, easing muscular fatigue.',
        guidance: 'You are well recovered for focused work or a steady endurance session today.',
      },
      {
        id: 'quiet-night',
        title: 'Nearly uninterrupted night',
        metric: '18m awake',
        summary: 'Only one brief 6-minute stirring near 2:55 AM before drifting straight back into light sleep.',
        guidance: 'Your current bedroom temperature and evening routine are working well.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Resting heart rate',
        technicalTag: 'RHR',
        valueText: '54 bpm',
        comparisonText: '2 bpm calmer than usual',
        inRange: true,
        whyItMatters: 'A low, steady overnight heart rate shows your body genuinely rested without extra strain.',
      },
      {
        id: 'hrv',
        humanLabel: 'Heart rate variability',
        technicalTag: 'HRV',
        valueText: '68 ms',
        comparisonText: 'Inside your steady band (58–69 ms)',
        inRange: true,
        whyItMatters: 'Higher beat-to-beat flexibility reflects a relaxed nervous system ready to handle stress.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Sleep continuity',
        technicalTag: 'Efficiency',
        valueText: '94%',
        comparisonText: '7h 42m asleep across 7h 45m in bed',
        inRange: true,
        whyItMatters: 'Anything above 85% means you spent most of the night genuinely asleep rather than tossing.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Blood oxygen & breathing',
        technicalTag: 'SpO2 98%',
        valueText: '13.8 br/min · -0.1°C',
        comparisonText: 'Even throughout the night',
        inRange: true,
        whyItMatters: 'Steady overnight oxygen, breathing rate, and skin temperature confirm calm baseline health.',
      },
    ],
    defaultNote: 'Read a paperback for 20 minutes before lights out and woke up clear-headed before my alarm.',
  },
  {
    id: '7d',
    selectorLabel: '7 Days',
    selectorMeta: 'Dec 18 – Dec 24',
    shortPillLabel: '7 Days',
    shortDate: '7-Day Avg',
    dateFull: 'Dec 18 – Dec 24',
    summaryDurationLabel: 'Nightly avg',
    readinessScore: 84,
    baselinePositionPct: 61,
    readinessBadge: 'Steady 7-day rhythm',
    readinessTone: 'sage',
    verdictHeadline: 'Recovery stayed steady all week',
    dailyGuidance: 'Six strong nights easily absorbed one late Tuesday bedtime.',
    baselineCaption: 'Balanced inside your 7-day steady recovery band',
    sleepTakeaway: 'Steady deep sleep across 7 nights',
    sleepQualityHeadline: 'Consistent weekly sleep architecture',
    sleepDurationMin: 449,
    sleepDurationVerdict: '7-night avg',
    timeInBedMin: 460,
    bedtimeLabel: '10:55 PM',
    waketimeLabel: '6:35 AM',
    startClockMin: 22 * 60 + 55,
    efficiencyPct: 92,
    heartCalmLabel: 'Calm',
    relaxLevelLabel: 'Balanced',
    hrvMs: 64,
    hrvDeltaMs: 2,
    rhrBpm: 55,
    rhrDeltaBpm: -1,
    tempDeltaC: 0.0,
    spo2Pct: 98,
    respiratoryRate: 14.0,
    stages: [
      { stage: 'deep', label: 'Deep', roleHint: 'Physical repair', minutes: 104, percent: 23, statusNote: 'Steady' },
      { stage: 'rem', label: 'REM', roleHint: 'Memory & mood', minutes: 99, percent: 22, statusNote: 'Balanced' },
      { stage: 'light', label: 'Light', roleHint: 'Steady rest', minutes: 222, percent: 50, statusNote: 'Normal' },
      { stage: 'awake', label: 'Awake', roleHint: 'Brief stirrings', minutes: 24, percent: 5, statusNote: 'Low' },
    ],
    hypnogram: [
      { startMin: 0, endMin: 14, stage: 'awake', hr: 64, hrv: 47 },
      { startMin: 14, endMin: 42, stage: 'light', hr: 59, hrv: 55 },
      { startMin: 42, endMin: 82, stage: 'deep', hr: 53, hrv: 69 },
      { startMin: 82, endMin: 108, stage: 'light', hr: 56, hrv: 62 },
      { startMin: 108, endMin: 132, stage: 'rem', hr: 59, hrv: 60 },
      { startMin: 132, endMin: 162, stage: 'light', hr: 56, hrv: 64 },
      { startMin: 162, endMin: 204, stage: 'deep', hr: 52, hrv: 72 },
      { startMin: 204, endMin: 234, stage: 'light', hr: 55, hrv: 66 },
      { startMin: 234, endMin: 262, stage: 'rem', hr: 58, hrv: 63 },
      { startMin: 262, endMin: 270, stage: 'awake', hr: 63, hrv: 51 },
      { startMin: 270, endMin: 308, stage: 'light', hr: 55, hrv: 67 },
      { startMin: 308, endMin: 330, stage: 'deep', hr: 53, hrv: 70 },
      { startMin: 330, endMin: 368, stage: 'light', hr: 55, hrv: 66 },
      { startMin: 368, endMin: 400, stage: 'rem', hr: 58, hrv: 63 },
      { startMin: 400, endMin: 432, stage: 'light', hr: 56, hrv: 65 },
      { startMin: 432, endMin: 450, stage: 'rem', hr: 60, hrv: 62 },
      { startMin: 450, endMin: 460, stage: 'awake', hr: 65, hrv: 54 },
    ],
    insights: [
      {
        id: 'week-rebound',
        title: 'Quick midweek recovery bounce',
        metric: '+27 pts',
        summary: 'After Tuesday night dropped to 64/100, two earlier nights lifted readiness back to 86–91.',
        guidance: 'Protect your bedtime anchor whenever a single late evening pops up.',
      },
      {
        id: 'week-consistency',
        title: 'Consistent wake time all week',
        metric: '6:35 AM',
        summary: 'Six of seven mornings stayed within a 20-minute wake window, stabilizing circadian energy.',
        guidance: 'Keeping a regular wake time matters even more than perfection at bedtime.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Resting heart rate',
        technicalTag: 'RHR 7d',
        valueText: '55 bpm',
        comparisonText: 'Right on your 7-day baseline',
        inRange: true,
        whyItMatters: 'Tracking the 7-day average filters out single-night noise and highlights true fatigue.',
      },
      {
        id: 'hrv',
        humanLabel: 'Heart rate variability',
        technicalTag: 'HRV 7d',
        valueText: '64 ms',
        comparisonText: 'Balanced across 7 nights (58–69 ms)',
        inRange: true,
        whyItMatters: 'A stable weekly HRV average indicates healthy training load and manageable daytime stress.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Sleep continuity',
        technicalTag: 'Efficiency',
        valueText: '92%',
        comparisonText: '7h 29m average sleep per night',
        inRange: true,
        whyItMatters: 'Consistently staying over 90% shows reliable sleep quality across workdays and weekends.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Blood oxygen & breathing',
        technicalTag: 'SpO2 98%',
        valueText: '14.0 br/min · 0.0°C',
        comparisonText: 'No multi-night elevation',
        inRange: true,
        whyItMatters: 'Flat 7-day temperature and oxygen curves confirm smooth physiological stability.',
      },
    ],
    defaultNote: 'Earlier dinners on Wednesday and Thursday noticeably deepened first-half sleep.',
  },
  {
    id: '30d',
    selectorLabel: '30 Days',
    selectorMeta: 'Nov 25 – Dec 24',
    shortPillLabel: '30 Days',
    shortDate: '30-Day Avg',
    dateFull: 'Nov 25 – Dec 24',
    summaryDurationLabel: 'Nightly avg',
    readinessScore: 88,
    baselinePositionPct: 76,
    readinessBadge: 'Trending calmer',
    readinessTone: 'sage',
    verdictHeadline: 'Calmer baseline over 30 nights',
    dailyGuidance: 'Earlier lights-out lowered your resting heart rate by 2 bpm.',
    baselineCaption: 'Upper end of your personal 30-day steady band',
    sleepTakeaway: 'Steadier deep cycles over 30 nights',
    sleepQualityHeadline: 'Sustained 30-day recovery momentum',
    sleepDurationMin: 458,
    sleepDurationVerdict: '30-night avg',
    timeInBedMin: 468,
    bedtimeLabel: '10:48 PM',
    waketimeLabel: '6:36 AM',
    startClockMin: 22 * 60 + 48,
    efficiencyPct: 94,
    heartCalmLabel: 'Very calm',
    relaxLevelLabel: 'Relaxed',
    hrvMs: 67,
    hrvDeltaMs: 5,
    rhrBpm: 54,
    rhrDeltaBpm: -2,
    tempDeltaC: -0.1,
    spo2Pct: 99,
    respiratoryRate: 13.7,
    stages: [
      { stage: 'deep', label: 'Deep', roleHint: 'Physical repair', minutes: 112, percent: 24, statusNote: 'Strong' },
      { stage: 'rem', label: 'REM', roleHint: 'Memory & mood', minutes: 106, percent: 23, statusNote: 'Balanced' },
      { stage: 'light', label: 'Light', roleHint: 'Steady rest', minutes: 221, percent: 49, statusNote: 'Normal' },
      { stage: 'awake', label: 'Awake', roleHint: 'Brief stirrings', minutes: 19, percent: 4, statusNote: 'Minimal' },
    ],
    hypnogram: [
      { startMin: 0, endMin: 10, stage: 'awake', hr: 62, hrv: 50 },
      { startMin: 10, endMin: 34, stage: 'light', hr: 57, hrv: 58 },
      { startMin: 34, endMin: 82, stage: 'deep', hr: 51, hrv: 74 },
      { startMin: 82, endMin: 104, stage: 'light', hr: 54, hrv: 66 },
      { startMin: 104, endMin: 128, stage: 'rem', hr: 57, hrv: 63 },
      { startMin: 128, endMin: 154, stage: 'light', hr: 54, hrv: 68 },
      { startMin: 154, endMin: 204, stage: 'deep', hr: 50, hrv: 76 },
      { startMin: 204, endMin: 234, stage: 'light', hr: 53, hrv: 70 },
      { startMin: 234, endMin: 266, stage: 'rem', hr: 57, hrv: 66 },
      { startMin: 266, endMin: 306, stage: 'light', hr: 53, hrv: 71 },
      { startMin: 306, endMin: 326, stage: 'deep', hr: 51, hrv: 75 },
      { startMin: 326, endMin: 364, stage: 'light', hr: 53, hrv: 70 },
      { startMin: 364, endMin: 398, stage: 'rem', hr: 56, hrv: 67 },
      { startMin: 398, endMin: 436, stage: 'light', hr: 54, hrv: 69 },
      { startMin: 436, endMin: 459, stage: 'rem', hr: 58, hrv: 65 },
      { startMin: 459, endMin: 468, stage: 'awake', hr: 63, hrv: 57 },
    ],
    insights: [
      {
        id: 'month-rhr',
        title: 'Resting heart rate drifted 2 bpm lower',
        metric: '54 bpm',
        summary: 'Over the past month, earlier bedtimes and afternoon caffeine cutoffs lowered overnight heart rate.',
        guidance: 'Keep your 2:00 PM caffeine cutoff — it correlates with your highest recovery weeks.',
      },
      {
        id: 'month-deep',
        title: 'Deep sleep climbed by 14 minutes',
        metric: '1h 52m',
        summary: 'Cooler bedroom nights helped sustain two full deep-sleep cycles before 2:30 AM.',
        guidance: 'You are entering the new year with a resilient aerobic and recovery baseline.',
      },
    ],
    metricDetails: [
      {
        id: 'rhr',
        humanLabel: 'Resting heart rate',
        technicalTag: 'RHR 30d',
        valueText: '54 bpm',
        comparisonText: 'Down from 56 bpm last month',
        inRange: true,
        whyItMatters: 'A gradual 30-day drop in resting heart rate signals stronger cardiovascular recovery.',
      },
      {
        id: 'hrv',
        humanLabel: 'Heart rate variability',
        technicalTag: 'HRV 30d',
        valueText: '67 ms',
        comparisonText: 'Up +5 ms over 30 nights',
        inRange: true,
        whyItMatters: 'Rising monthly HRV points to improved stress resilience and consistent restorative sleep.',
      },
      {
        id: 'efficiency',
        humanLabel: 'Sleep continuity',
        technicalTag: 'Efficiency',
        valueText: '94%',
        comparisonText: '7h 38m average sleep over 30 nights',
        inRange: true,
        whyItMatters: 'High monthly continuity confirms your sleep rhythm is anchored rather than catch-up driven.',
      },
      {
        id: 'breath-temp',
        humanLabel: 'Blood oxygen & breathing',
        technicalTag: 'SpO2 99%',
        valueText: '13.7 br/min · -0.1°C',
        comparisonText: 'Calm across all 30 nights',
        inRange: true,
        whyItMatters: 'Steady long-term respiratory and oxygen readings provide a reliable personal health baseline.',
      },
    ],
    defaultNote: 'Cutting afternoon caffeine and cooling the bedroom made the biggest difference this month.',
  },
];

export const SEVEN_DAY_SLEEP: SevenDaySleepPoint[] = [
  { id: '2026-12-18', dayShort: 'Fri', dateLabel: 'Dec 18', durationMin: 445, targetMin: 450, debtDeltaMin: -5, readiness: 82, deepMin: 102, remMin: 98 },
  { id: '2026-12-19', dayShort: 'Sat', dateLabel: 'Dec 19', durationMin: 428, targetMin: 450, debtDeltaMin: -22, readiness: 78, deepMin: 94, remMin: 92 },
  { id: '2026-12-20', dayShort: 'Sun', dateLabel: 'Dec 20', durationMin: 470, targetMin: 450, debtDeltaMin: 20, readiness: 87, deepMin: 118, remMin: 110 },
  { id: '2026-12-21', dayShort: 'Mon', dateLabel: 'Dec 21', durationMin: 456, targetMin: 450, debtDeltaMin: 6, readiness: 84, deepMin: 108, remMin: 104 },
  { id: '2026-12-22', dayShort: 'Tue', dateLabel: 'Dec 22', durationMin: 354, targetMin: 450, debtDeltaMin: -96, readiness: 64, deepMin: 66, remMin: 64 },
  { id: '2026-12-23', dayShort: 'Wed', dateLabel: 'Dec 23', durationMin: 488, targetMin: 450, debtDeltaMin: 38, readiness: 91, deepMin: 126, remMin: 118 },
  { id: '2026-12-24', dayShort: 'Thu', dateLabel: 'Dec 24', durationMin: 462, targetMin: 450, debtDeltaMin: 12, readiness: 86, deepMin: 114, remMin: 108 },
];

export const HEART_TREND_7D: HeartTrendPoint[] = [
  { label: 'Dec 18', fullDate: 'Fri, Dec 18', hrvMs: 63, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 19', fullDate: 'Sat, Dec 19', hrvMs: 59, rhrBpm: 57, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 20', fullDate: 'Sun, Dec 20', hrvMs: 67, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 21', fullDate: 'Mon, Dec 21', hrvMs: 65, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 22', fullDate: 'Tue, Dec 22', hrvMs: 51, rhrBpm: 61, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 23', fullDate: 'Wed, Dec 23', hrvMs: 74, rhrBpm: 52, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 24', fullDate: 'Thu, Dec 24', hrvMs: 68, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
];

export const HEART_TREND_30D: HeartTrendPoint[] = [
  { label: 'Nov 25', fullDate: 'Nov 25, 2026', hrvMs: 58, rhrBpm: 58, baselineHrv: 61, baselineRhr: 56 },
  { label: 'Nov 28', fullDate: 'Nov 28, 2026', hrvMs: 61, rhrBpm: 57, baselineHrv: 61, baselineRhr: 56 },
  { label: 'Dec 1', fullDate: 'Dec 1, 2026', hrvMs: 64, rhrBpm: 56, baselineHrv: 61, baselineRhr: 56 },
  { label: 'Dec 4', fullDate: 'Dec 4, 2026', hrvMs: 60, rhrBpm: 57, baselineHrv: 61, baselineRhr: 56 },
  { label: 'Dec 7', fullDate: 'Dec 7, 2026', hrvMs: 66, rhrBpm: 55, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 10', fullDate: 'Dec 10, 2026', hrvMs: 63, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 13', fullDate: 'Dec 13, 2026', hrvMs: 69, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 16', fullDate: 'Dec 16, 2026', hrvMs: 62, rhrBpm: 56, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 19', fullDate: 'Dec 19, 2026', hrvMs: 59, rhrBpm: 57, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 22', fullDate: 'Dec 22, 2026', hrvMs: 51, rhrBpm: 61, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 23', fullDate: 'Dec 23, 2026', hrvMs: 74, rhrBpm: 52, baselineHrv: 62, baselineRhr: 55 },
  { label: 'Dec 24', fullDate: 'Dec 24, 2026', hrvMs: 68, rhrBpm: 54, baselineHrv: 62, baselineRhr: 55 },
];

export const HEART_HIGHLIGHTS: HeartHighlight[] = [
  {
    id: 'hl-1',
    code: 'DL-2412-0155',
    title: 'Heart rate settled early overnight',
    whenLabel: 'Last Night · 1:55 AM',
    tone: 'sage',
    statusLabel: 'Very calm',
    plainSummary: 'Your pulse dropped quickly after lights out, supporting deep morning clarity.',
    metricSummary: '54 bpm · HRV 75 ms',
    baselineComparison: '2 bpm calmer than usual',
    whyItHappened: 'Finishing dinner early and heading to bed on time let recovery begin right away.',
    nextStep: 'Keep wrapping up dinner before 7:30 PM and taking a short evening unwind.',
  },
  {
    id: 'hl-2',
    code: 'DL-2212-0048',
    title: 'Late bedtime kept heart rate elevated',
    whenLabel: 'Dec 22 · 12:48 AM',
    tone: 'accent',
    statusLabel: 'Take it easy',
    plainSummary: 'Your heart needed extra time to wind down after a late evening at the desk.',
    metricSummary: '61 bpm · HRV 51 ms',
    baselineComparison: '5 bpm above your usual band',
    whyItHappened: 'Turning in past midnight alongside late afternoon tea kept your pulse alert early on.',
    nextStep: 'Nothing to worry about — one earlier night usually brings everything right back.',
  },
  {
    id: 'hl-3',
    code: 'DL-2012-0412',
    title: 'Steady breathing through REM cycles',
    whenLabel: 'Dec 20 · 4:12 AM',
    tone: 'sage',
    statusLabel: 'Steady',
    plainSummary: 'Breathing stayed smooth and blood oxygen held flat across every sleep cycle.',
    metricSummary: '13.6 br/min · SpO2 99%',
    baselineComparison: 'Right inside your steady band',
    whyItHappened: 'A cool bedroom and calm evening routine kept overnight respiration effortless.',
    nextStep: 'Everything looks balanced — no changes needed.',
  },
  {
    id: 'hl-4',
    code: 'DL-1912-0220',
    title: 'Slower cooldown after an evening run',
    whenLabel: 'Dec 19 · 2:20 AM',
    tone: 'neutral',
    statusLabel: 'Mild strain',
    plainSummary: 'Training close to bedtime added roughly 45 minutes to your overnight cooldown.',
    metricSummary: '57 bpm · HRV 59 ms',
    baselineComparison: 'Near the edge of your baseline',
    whyItHappened: 'Higher-intensity running after 6:30 PM leaves core temperature slightly elevated.',
    nextStep: 'Try shifting harder workouts before 5:30 PM or adding 10 minutes of slow breathing.',
  },
];

export const DEVICE_PROFILE = {
  userName: 'Claire Donovan',
  memberTag: 'Sleep goal 7h 30m · Bedtime ~10:45 PM',
  clinicianName: 'Dr. Maya Patel — Pacific Sleep & Recovery Clinic',
  deviceName: 'Duskline Band S2',
  batteryPct: 74,
  batteryDaysLabel: '~5 days left',
  firmware: 'Firmware 3.4.2',
  lastSyncLabel: 'Synced at 6:34 AM today',
  serialNumber: 'DL-S2-8841-US',
  healthExportId: 'HLTH-2412-907K',
};
