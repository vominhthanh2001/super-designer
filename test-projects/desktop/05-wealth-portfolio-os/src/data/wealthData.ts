export type PeriodKey = '30d' | 'quarter' | '12m';
export type RoleKey = 'owner' | 'auditor';
export type ViewTabKey = 'overview' | 'ledger' | 'allocation';

export type TransactionStatus = 'reconciled' | 'pending' | 'escrow' | 'reversed' | 'internal';

export type AssetCategoryId = 'cash_reserves' | 'index_etfs' | 'dividend_equities' | 'treasuries';

export interface SubAccount {
  id: string;
  name: string;
  institution: string;
  accountCode: string;
  custodyRef: string;
  balanceUsd: number;
  yieldAnnualPct: number;
  liquidityLabel: string;
  spendableNow?: boolean;
}

export interface AssetGroup {
  id: AssetCategoryId;
  name: string;
  roleTag: string;
  targetPct: number;
  barColor: string;
  mandateNote: string;
  subAccounts: SubAccount[];
}

export interface WealthTransaction {
  id: string;
  category: string;
  fundOrCounterparty: string;
  assetGroup: AssetCategoryId;
  accountName: string;
  accountCode: string;
  recordedAt: string; // YYYY-MM-DD HH:mm
  isoDate: string; // YYYY-MM-DD
  amountUsd: number; // positive = inflow, negative = outflow
  feeUsd: number;
  status: TransactionStatus;
  taxDeductible: boolean;
  taxNote: string;
  bankRef: string;
  settlementChannel: string;
  auditTrail: { time: string; step: string }[];
}

export interface TimeSeriesPoint {
  label: string;
  fullDate: string;
  netWorthUsd: number;
  inflowUsd: number;
  outflowUsd: number;
  netCashflowUsd: number;
}

export interface PeriodBenchmark {
  periodLabel: string;
  shortPeriodLabel: string;
  netWorthTargetUsd: number;
  netWorthTargetLabel: string;
  outflowBudgetUsd: number;
  outflowBudgetLabel: string;
}

export const PERIOD_BENCHMARKS: Record<PeriodKey, PeriodBenchmark> = {
  '30d': {
    periodLabel: 'last 30 days',
    shortPeriodLabel: '30d',
    netWorthTargetUsd: 2_380_000,
    netWorthTargetLabel: 'Year-end plan · $2.38M',
    outflowBudgetUsd: 11_000,
    outflowBudgetLabel: 'Outflow cap · $11K/cycle',
  },
  quarter: {
    periodLabel: 'Q4 2026',
    shortPeriodLabel: 'Q4',
    netWorthTargetUsd: 2_400_000,
    netWorthTargetLabel: 'Q4 milestone · $2.40M',
    outflowBudgetUsd: 22_000,
    outflowBudgetLabel: 'Outflow cap · $22K/biweekly',
  },
  '12m': {
    periodLabel: 'last 12 months',
    shortPeriodLabel: '12m',
    netWorthTargetUsd: 2_350_000,
    netWorthTargetLabel: 'Annual plan · $2.35M',
    outflowBudgetUsd: 30_000,
    outflowBudgetLabel: 'Monthly ceiling · $30K',
  },
};

export const INITIAL_ASSET_GROUPS: AssetGroup[] = [
  {
    id: 'cash_reserves',
    name: 'Cash & Reserves',
    roleTag: 'Immediate liquidity',
    targetPct: 16,
    barColor: '#9AA5B4',
    mandateNote: 'Covers operating expenses and a 12 to 18 month household liquidity cushion.',
    subAccounts: [
      {
        id: 'acc-mercury-chk',
        name: 'Mercury Checking',
        institution: 'Mercury Private Banking',
        accountCode: '4082 9104 3318',
        custodyRef: 'ABA-021000021',
        balanceUsd: 184_200,
        yieldAnnualPct: 1.8,
        liquidityLabel: 'Instant access',
        spendableNow: true,
      },
      {
        id: 'acc-hysa',
        name: 'High-Yield Savings',
        institution: 'Marcus by Goldman Sachs',
        accountCode: '8840 2195 0412',
        custodyRef: 'FDIC-GSB-0412',
        balanceUsd: 253_800,
        yieldAnnualPct: 4.6,
        liquidityLabel: 'Same-day ACH',
      },
    ],
  },
  {
    id: 'index_etfs',
    name: 'Index ETFs',
    roleTag: 'Core compounding',
    targetPct: 40,
    barColor: '#D4A359',
    mandateNote: 'Low-cost broad US equity index allocation with automated monthly contributions.',
    subAccounts: [
      {
        id: 'acc-vanguard-voo',
        name: 'Vanguard S&P 500 ETF',
        institution: 'Vanguard Brokerage · VOO',
        accountCode: 'VGD-8824-1094',
        custodyRef: 'DTC-VOO-1094',
        balanceUsd: 1_018_500,
        yieldAnnualPct: 10.4,
        liquidityLabel: 'T+1 settlement',
      },
    ],
  },
  {
    id: 'dividend_equities',
    name: 'Dividend Equities',
    roleTag: 'Quarterly income',
    targetPct: 26,
    barColor: '#5DD39E',
    mandateNote: 'Cash-generative quality equities and dividend ETFs paying steady quarterly distributions.',
    subAccounts: [
      {
        id: 'acc-div-equities',
        name: 'Dividend Equities',
        institution: 'Fidelity Core · SCHD · MSFT · JNJ',
        accountCode: 'FID-4920-8173',
        custodyRef: 'DTC-FID-8173',
        balanceUsd: 592_000,
        yieldAnnualPct: 8.8,
        liquidityLabel: 'Intraday market',
      },
    ],
  },
  {
    id: 'treasuries',
    name: 'Treasury Bills',
    roleTag: 'Fixed income',
    targetPct: 18,
    barColor: '#7C93B3',
    mandateNote: 'State-tax-exempt 3-month and 6-month US Treasury ladder rolling automatically at auction.',
    subAccounts: [
      {
        id: 'acc-us-tbills',
        name: 'US Treasury Bills',
        institution: 'TreasuryDirect · 3M / 6M Ladder',
        accountCode: 'TDL-2026-0491',
        custodyRef: 'CUSIP-912797KL0',
        balanceUsd: 438_000,
        yieldAnnualPct: 4.9,
        liquidityLabel: 'Matures May 15',
      },
    ],
  },
];

export const INITIAL_TRANSACTIONS: WealthTransaction[] = [
  {
    id: 'LL-2612-084',
    category: 'Advisory Retainer & Year-End Distribution',
    fundOrCounterparty: 'Q4 Systems Architecture Advisory — Tranche 2',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-12-24 09:14',
    isoDate: '2026-12-24',
    amountUsd: 38_400,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: '1099-NEC advisory revenue · Q4 estimated tax set aside',
    bankRef: 'FED263589104281',
    settlementChannel: 'Fedwire incoming · Zero wire fee',
    auditTrail: [
      { time: '09:12', step: 'Incoming Fedwire cleared at Mercury Private Banking' },
      { time: '09:14', step: 'Matched against invoice #INV-2026-Q4B and posted' },
    ],
  },
  {
    id: 'LL-2612-083',
    category: 'Vanguard S&P 500 ETF Monthly Buy',
    fundOrCounterparty: 'Automated recurring purchase · 24.5 shares VOO',
    assetGroup: 'index_etfs',
    accountName: 'Vanguard S&P 500 ETF',
    accountCode: 'VGD-8824-1094',
    recordedAt: '2026-12-23 14:30',
    isoDate: '2026-12-23',
    amountUsd: -12_500,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Cost basis lot recorded · $0.00 commission',
    bankRef: 'VGD2612239014',
    settlementChannel: 'Automated ACH draft · Market fill',
    auditTrail: [
      { time: '10:05', step: 'ACH pull initiated from Mercury Checking' },
      { time: '14:30', step: 'Executed 24.50 shares VOO at $510.20 avg fill' },
    ],
  },
  {
    id: 'LL-2612-082',
    category: 'US Treasury Bill 6M Auction Hold',
    fundOrCounterparty: 'CUSIP 912797KL0 · Non-competitive tender escrow',
    assetGroup: 'treasuries',
    accountName: 'US Treasury Bills',
    accountCode: 'TDL-2026-0491',
    recordedAt: '2026-12-22 16:42',
    isoDate: '2026-12-22',
    amountUsd: -10_000,
    feeUsd: 0,
    status: 'escrow',
    taxDeductible: false,
    taxNote: 'Interest exempt from state & local income tax',
    bankRef: 'TDL2612224402',
    settlementChannel: 'TreasuryDirect auction escrow',
    auditTrail: [
      { time: '16:40', step: 'Funds earmarked in Mercury Checking for auction' },
      { time: '16:42', step: 'Held in escrow awaiting Tuesday Treasury issue date' },
    ],
  },
  {
    id: 'LL-2612-081',
    category: 'Quarterly Dividend Payout (SCHD · MSFT)',
    fundOrCounterparty: 'Q4 qualified dividend credited to core sweep',
    assetGroup: 'dividend_equities',
    accountName: 'Dividend Equities',
    accountCode: 'FID-4920-8173',
    recordedAt: '2026-12-20 10:08',
    isoDate: '2026-12-20',
    amountUsd: 6_850,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Qualified dividend income · Tracked for Form 1099-DIV',
    bankRef: 'FID2612207719',
    settlementChannel: 'Fidelity brokerage cash sweep',
    auditTrail: [
      { time: '09:50', step: 'DTC dividend distribution settled by issuer' },
      { time: '10:08', step: 'Credited to Fidelity Core dividend cash balance' },
    ],
  },
  {
    id: 'LL-2612-080',
    category: 'Family Health Plan & Spring Tuition',
    fundOrCounterparty: 'Annual preventative coverage and semester enrollment',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-12-18 08:25',
    isoDate: '2026-12-18',
    amountUsd: -8_400,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'HSA-eligible medical receipt & 529 statement archived',
    bankRef: 'ACH263521182034',
    settlementChannel: 'Same-day ACH · No fee',
    auditTrail: [
      { time: '08:24', step: 'Authorized dual-factor ACH disbursement' },
      { time: '08:25', step: 'Settled and linked to 2026 tax deduction folder' },
    ],
  },
  {
    id: 'LL-2612-079',
    category: 'High-Yield Savings Monthly Interest',
    fundOrCounterparty: 'December APY 4.60% interest distribution',
    assetGroup: 'cash_reserves',
    accountName: 'High-Yield Savings',
    accountCode: '8840 2195 0412',
    recordedAt: '2026-12-15 11:20',
    isoDate: '2026-12-15',
    amountUsd: 975,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Ordinary interest · Reported on Form 1099-INT',
    bankRef: 'MRC2612156028',
    settlementChannel: 'Automated interest credit',
    auditTrail: [
      { time: '11:15', step: 'Monthly accrued interest calculated by Marcus' },
      { time: '11:20', step: 'Reconciled with statement balance' },
    ],
  },
  {
    id: 'LL-2612-078',
    category: 'US Treasury Bill 3M Maturity Yield',
    fundOrCounterparty: 'Discount maturity payout credited at par value',
    assetGroup: 'treasuries',
    accountName: 'US Treasury Bills',
    accountCode: 'TDL-2026-0491',
    recordedAt: '2026-12-12 13:47',
    isoDate: '2026-12-12',
    amountUsd: 5_325,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Federal taxable only · Exempt from state income tax',
    bankRef: 'TDL2612128831',
    settlementChannel: 'TreasuryDirect redemption sweep',
    auditTrail: [
      { time: '13:45', step: '13-week T-Bill matured at par' },
      { time: '13:47', step: 'Net yield posted and principal rolled to next ladder rung' },
    ],
  },
  {
    id: 'LL-2612-077',
    category: 'Household Operating & Property Escrow',
    fundOrCounterparty: 'Mortgage, property tax escrow, and monthly utilities',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-12-09 19:05',
    isoDate: '2026-12-09',
    amountUsd: -7_250,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Core living expense within monthly budget ceiling',
    bankRef: 'ACH263437781209',
    settlementChannel: 'Scheduled ACH autopay',
    auditTrail: [{ time: '19:05', step: 'Auto-reconciled from Mercury Checking statement' }],
  },
  {
    id: 'LL-2612-076',
    category: 'Wire Reversal — Duplicate Vendor Draft',
    fundOrCounterparty: 'Intermediary clearing bank returned full principal',
    assetGroup: 'cash_reserves',
    accountName: 'High-Yield Savings',
    accountCode: '8840 2195 0412',
    recordedAt: '2026-12-06 15:18',
    isoDate: '2026-12-06',
    amountUsd: 3_200,
    feeUsd: 0,
    status: 'reversed',
    taxDeductible: false,
    taxNote: 'Reversal credit · Excluded from taxable income',
    bankRef: 'REV2634091845',
    settlementChannel: 'Interbank recall & credit adjustment',
    auditTrail: [
      { time: '11:02', step: 'Duplicate routing instruction flagged by compliance' },
      { time: '15:18', step: 'Principal credited back in full to High-Yield Savings' },
    ],
  },
  {
    id: 'LL-2612-075',
    category: 'Year-End CPA Tax Strategy Retainer',
    fundOrCounterparty: 'Federal & state quarterly tax projection review',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-12-03 10:40',
    isoDate: '2026-12-03',
    amountUsd: -2_400,
    feeUsd: 25,
    status: 'pending',
    taxDeductible: true,
    taxNote: 'Awaiting finalized PDF invoice for business expense deduction',
    bankRef: 'ACH263374512900',
    settlementChannel: 'Outbound domestic wire',
    auditTrail: [{ time: '10:40', step: 'Payment dispatched · Pending CPA receipt verification' }],
  },
  {
    id: 'LL-2611-074',
    category: 'Executive Payroll — November Net Deposit',
    fundOrCounterparty: 'Direct deposit net of 401(k) and federal withholding',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-11-28 08:30',
    isoDate: '2026-11-28',
    amountUsd: 24_600,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'W-2 net payroll settled · Withholding verified',
    bankRef: 'PAY263321008411',
    settlementChannel: 'Direct deposit ACH',
    auditTrail: [{ time: '08:30', step: 'Payroll direct deposit posted to Mercury Checking' }],
  },
  {
    id: 'LL-2611-073',
    category: 'Trimmed Cyclical Equity Allocation',
    fundOrCounterparty: 'Reduced consumer discretionary sleeve from 12% to 8%',
    assetGroup: 'dividend_equities',
    accountName: 'Dividend Equities',
    accountCode: 'FID-4920-8173',
    recordedAt: '2026-11-19 14:12',
    isoDate: '2026-11-19',
    amountUsd: 18_400,
    feeUsd: 14,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Long-term capital gain lot · Held > 24 months',
    bankRef: 'FID2611194022',
    settlementChannel: 'NYSE limit order execution',
    auditTrail: [{ time: '14:12', step: 'Sold 160 shares at limit price; proceeds settled T+1' }],
  },
  {
    id: 'LL-2611-072',
    category: 'Internal Liquidity Sweep to HYSA',
    fundOrCounterparty: 'Automated excess cash transfer to High-Yield Savings',
    assetGroup: 'cash_reserves',
    accountName: 'High-Yield Savings',
    accountCode: '8840 2195 0412',
    recordedAt: '2026-11-11 09:52',
    isoDate: '2026-11-11',
    amountUsd: 15_000,
    feeUsd: 0,
    status: 'internal',
    taxDeductible: false,
    taxNote: 'Self-transfer between owned accounts · Neutral to net worth',
    bankRef: 'INT2631582901',
    settlementChannel: 'Internal ACH liquidity transfer',
    auditTrail: [
      { time: '09:50', step: 'Initiated sweep from Mercury Checking' },
      { time: '09:52', step: 'Credited to Marcus High-Yield Savings' },
    ],
  },
  {
    id: 'LL-2610-071',
    category: 'Prior-Year State Tax Overpayment Refund',
    fundOrCounterparty: 'State treasury direct credit for amended return',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-10-21 15:04',
    isoDate: '2026-10-21',
    amountUsd: 4_820,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Filing reference #ST-2026-4182 archived',
    bankRef: 'TRS2610217720',
    settlementChannel: 'State Treasury ACH credit',
    auditTrail: [{ time: '15:04', step: 'Refund deposited and matched to CPA schedule' }],
  },
  {
    id: 'LL-2610-070',
    category: 'Donor-Advised Fund Charitable Grant',
    fundOrCounterparty: '501(c)(3) annual educational scholarship contribution',
    assetGroup: 'cash_reserves',
    accountName: 'Mercury Checking',
    accountCode: '4082 9104 3318',
    recordedAt: '2026-10-14 11:36',
    isoDate: '2026-10-14',
    amountUsd: -5_000,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Qualified charitable deduction receipt verified',
    bankRef: 'DAF262873301944',
    settlementChannel: 'Verified charitable ACH grant',
    auditTrail: [{ time: '11:36', step: 'Contribution settled and tax acknowledgment filed' }],
  },
  {
    id: 'LL-2609-069',
    category: 'Quarterly Brokerage Custody & ADR Fee',
    fundOrCounterparty: 'Automated pass-through depository fee for Q3',
    assetGroup: 'dividend_equities',
    accountName: 'Dividend Equities',
    accountCode: 'FID-4920-8173',
    recordedAt: '2026-09-30 17:00',
    isoDate: '2026-09-30',
    amountUsd: -85,
    feeUsd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Standard quarterly ADR pass-through charge',
    bankRef: 'FID2609300091',
    settlementChannel: 'Brokerage sweep auto-debit',
    auditTrail: [{ time: '17:00', step: 'Quarterly custody fee deducted from cash sweep' }],
  },
];

export const BASE_SERIES: Record<PeriodKey, TimeSeriesPoint[]> = {
  '30d': [
    { label: 'Nov 26', fullDate: 'Nov 26, 2026', netWorthUsd: 2_421_700, inflowUsd: 6_200, outflowUsd: 4_100, netCashflowUsd: 2_100 },
    { label: 'Nov 30', fullDate: 'Nov 30, 2026', netWorthUsd: 2_436_900, inflowUsd: 24_600, outflowUsd: 6_800, netCashflowUsd: 17_800 },
    { label: 'Dec 4', fullDate: 'Dec 4, 2026', netWorthUsd: 2_431_200, inflowUsd: 1_850, outflowUsd: 5_400, netCashflowUsd: -3_550 },
    { label: 'Dec 8', fullDate: 'Dec 8, 2026', netWorthUsd: 2_444_800, inflowUsd: 5_200, outflowUsd: 7_250, netCashflowUsd: -2_050 },
    { label: 'Dec 12', fullDate: 'Dec 12, 2026', netWorthUsd: 2_451_400, inflowUsd: 5_325, outflowUsd: 3_100, netCashflowUsd: 2_225 },
    { label: 'Dec 16', fullDate: 'Dec 16, 2026', netWorthUsd: 2_463_100, inflowUsd: 7_825, outflowUsd: 8_400, netCashflowUsd: -575 },
    { label: 'Dec 20', fullDate: 'Dec 20, 2026', netWorthUsd: 2_472_600, inflowUsd: 6_850, outflowUsd: 10_000, netCashflowUsd: -3_150 },
    { label: 'Dec 24', fullDate: 'Dec 24, 2026', netWorthUsd: 2_486_500, inflowUsd: 38_400, outflowUsd: 12_500, netCashflowUsd: 25_900 },
  ],
  quarter: [
    { label: 'Wk 40', fullDate: 'Oct 5, 2026', netWorthUsd: 2_318_000, inflowUsd: 26_400, outflowUsd: 14_200, netCashflowUsd: 12_200 },
    { label: 'Wk 42', fullDate: 'Oct 19, 2026', netWorthUsd: 2_342_500, inflowUsd: 31_200, outflowUsd: 17_800, netCashflowUsd: 13_400 },
    { label: 'Wk 44', fullDate: 'Nov 2, 2026', netWorthUsd: 2_369_400, inflowUsd: 38_600, outflowUsd: 20_100, netCashflowUsd: 18_500 },
    { label: 'Wk 46', fullDate: 'Nov 16, 2026', netWorthUsd: 2_394_800, inflowUsd: 43_000, outflowUsd: 19_400, netCashflowUsd: 23_600 },
    { label: 'Wk 48', fullDate: 'Nov 30, 2026', netWorthUsd: 2_436_900, inflowUsd: 34_800, outflowUsd: 15_600, netCashflowUsd: 19_200 },
    { label: 'Wk 50', fullDate: 'Dec 14, 2026', netWorthUsd: 2_458_200, inflowUsd: 22_900, outflowUsd: 18_750, netCashflowUsd: 4_150 },
    { label: 'Wk 52', fullDate: 'Dec 24, 2026', netWorthUsd: 2_486_500, inflowUsd: 46_225, outflowUsd: 23_400, netCashflowUsd: 22_825 },
  ],
  '12m': [
    { label: 'Jan', fullDate: 'Jan 2026', netWorthUsd: 2_015_000, inflowUsd: 44_200, outflowUsd: 24_800, netCashflowUsd: 19_400 },
    { label: 'Feb', fullDate: 'Feb 2026', netWorthUsd: 2_054_000, inflowUsd: 39_600, outflowUsd: 21_400, netCashflowUsd: 18_200 },
    { label: 'Mar', fullDate: 'Mar 2026', netWorthUsd: 2_098_500, inflowUsd: 48_900, outflowUsd: 23_200, netCashflowUsd: 25_700 },
    { label: 'Apr', fullDate: 'Apr 2026', netWorthUsd: 2_142_000, inflowUsd: 42_100, outflowUsd: 29_500, netCashflowUsd: 12_600 },
    { label: 'May', fullDate: 'May 2026', netWorthUsd: 2_181_500, inflowUsd: 45_400, outflowUsd: 22_100, netCashflowUsd: 23_300 },
    { label: 'Jun', fullDate: 'Jun 2026', netWorthUsd: 2_224_000, inflowUsd: 52_800, outflowUsd: 25_600, netCashflowUsd: 27_200 },
    { label: 'Jul', fullDate: 'Jul 2026', netWorthUsd: 2_258_000, inflowUsd: 41_500, outflowUsd: 26_400, netCashflowUsd: 15_100 },
    { label: 'Aug', fullDate: 'Aug 2026', netWorthUsd: 2_292_500, inflowUsd: 46_200, outflowUsd: 23_800, netCashflowUsd: 22_400 },
    { label: 'Sep', fullDate: 'Sep 2026', netWorthUsd: 2_326_000, inflowUsd: 53_400, outflowUsd: 24_100, netCashflowUsd: 29_300 },
    { label: 'Oct', fullDate: 'Oct 2026', netWorthUsd: 2_362_400, inflowUsd: 49_800, outflowUsd: 22_900, netCashflowUsd: 26_900 },
    { label: 'Nov', fullDate: 'Nov 2026', netWorthUsd: 2_436_900, inflowUsd: 58_000, outflowUsd: 21_500, netCashflowUsd: 36_500 },
    { label: 'Dec', fullDate: 'Dec 2026', netWorthUsd: 2_486_500, inflowUsd: 76_150, outflowUsd: 40_550, netCashflowUsd: 35_600 },
  ],
};

export const STATUS_META: Record<
  TransactionStatus,
  { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' }
> = {
  reconciled: { label: 'Reconciled', tone: 'ok' },
  pending: { label: 'Pending', tone: 'warn' },
  escrow: { label: 'In Escrow', tone: 'warn' },
  reversed: { label: 'Reversed', tone: 'bad' },
  internal: { label: 'Internal', tone: 'neutral' },
};

export function filterTransactionsByPeriod(
  transactions: WealthTransaction[],
  period: PeriodKey
): WealthTransaction[] {
  const cutoff = period === '30d' ? '2026-11-25' : period === 'quarter' ? '2026-10-01' : '2026-01-01';
  return transactions.filter((tx) => tx.isoDate >= cutoff);
}
