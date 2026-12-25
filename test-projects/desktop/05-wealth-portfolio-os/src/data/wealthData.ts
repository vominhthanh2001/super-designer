export type PeriodKey = '30d' | 'quarter' | '12m';
export type RoleKey = 'owner' | 'auditor';
export type ViewTabKey = 'overview' | 'ledger' | 'allocation';

export type TransactionStatus = 'reconciled' | 'pending' | 'escrow' | 'reversed' | 'internal';

export type AssetCategoryId = 'stable_deposit' | 'open_funds' | 'dividend_equity' | 'corp_bonds';

export interface SubAccount {
  id: string;
  name: string;
  institution: string;
  accountCode: string;
  swiftOrCustody: string;
  balanceVnd: number;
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
  amountVnd: number; // positive = inflow, negative = outflow
  feeVnd: number;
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
  netWorthVnd: number;
  inflowVnd: number;
  outflowVnd: number;
  netCashflowVnd: number;
}

export interface PeriodBenchmark {
  periodLabel: string;
  netWorthTargetVnd: number;
  netWorthTargetLabel: string;
  outflowBudgetVnd: number;
  outflowBudgetLabel: string;
}

export const PERIOD_BENCHMARKS: Record<PeriodKey, PeriodBenchmark> = {
  '30d': {
    periodLabel: '30 ngày qua',
    netWorthTargetVnd: 4_800_000_000,
    netWorthTargetLabel: 'Mục tiêu cuối năm · 4,80 tỷ',
    outflowBudgetVnd: 45_000_000,
    outflowBudgetLabel: 'Mức chi dự kiến · 45 tr/đợt',
  },
  quarter: {
    periodLabel: 'Quý IV / 2026',
    netWorthTargetVnd: 4_750_000_000,
    netWorthTargetLabel: 'Mục tiêu quý IV · 4,75 tỷ',
    outflowBudgetVnd: 75_000_000,
    outflowBudgetLabel: 'Mức chi dự kiến · 75 tr/2 tuần',
  },
  '12m': {
    periodLabel: '12 tháng qua',
    netWorthTargetVnd: 4_500_000_000,
    netWorthTargetLabel: 'Mốc kế hoạch năm · 4,50 tỷ',
    outflowBudgetVnd: 100_000_000,
    outflowBudgetLabel: 'Hạn mức chi tháng · 100 tr',
  },
};

export const INITIAL_ASSET_GROUPS: AssetGroup[] = [
  {
    id: 'stable_deposit',
    name: 'Tiền mặt & Tiền gửi',
    roleTag: 'Thanh khoản ngay',
    targetPct: 24,
    barColor: '#9AA5B4',
    mandateNote: 'Giữ đủ chi tiêu hằng ngày và quỹ dự phòng gia đình 12–18 tháng.',
    subAccounts: [
      {
        id: 'acc-tcb-liq',
        name: 'Tài khoản thanh toán chính',
        institution: 'Techcombank CN Sài Gòn',
        accountCode: '1903 8421 0940 12',
        swiftOrCustody: 'VTCBVNVX',
        balanceVnd: 348_500_000,
        yieldAnnualPct: 3.2,
        liquidityLabel: 'Sẵn dùng ngay',
        spendableNow: true,
      },
      {
        id: 'acc-vcb-term',
        name: 'Sổ tiết kiệm kỳ hạn 6 tháng',
        institution: 'Vietcombank CN Bến Thành',
        accountCode: '0071 0014 8829 05',
        swiftOrCustody: 'BFTVVNVX',
        balanceVnd: 820_000_000,
        yieldAnnualPct: 5.4,
        liquidityLabel: 'Đáo hạn 18/05',
      },
    ],
  },
  {
    id: 'open_funds',
    name: 'Chứng chỉ quỹ mở',
    roleTag: 'Tích lũy định kỳ',
    targetPct: 32,
    barColor: '#D4A359',
    mandateNote: 'Góp đều hằng tháng vào quỹ trái phiếu ổn định và quỹ cổ phiếu giá trị.',
    subAccounts: [
      {
        id: 'acc-vcbf-fif',
        name: 'Quỹ trái phiếu ổn định VCBF-FIF',
        institution: 'VCBF · Lưu ký tập trung',
        accountCode: '002C 881420',
        swiftOrCustody: 'VSDC-VCBF-FIF',
        balanceVnd: 912_400_000,
        yieldAnnualPct: 7.8,
        liquidityLabel: 'Nhận tiền sau 2 ngày',
      },
      {
        id: 'acc-vcap-eq',
        name: 'Quỹ cổ phiếu tăng trưởng VESAF',
        institution: 'VinaCapital · Lưu ký tập trung',
        accountCode: '002C 881904',
        swiftOrCustody: 'VSDC-VESAF-09',
        balanceVnd: 664_250_000,
        yieldAnnualPct: 13.4,
        liquidityLabel: 'Nhận tiền sau 2 ngày',
      },
    ],
  },
  {
    id: 'dividend_equity',
    name: 'Cổ phiếu cổ tức',
    roleTag: 'Tạo cổ tức đều',
    targetPct: 28,
    barColor: '#5DD39E',
    mandateNote: 'Doanh nghiệp ngân hàng, hạ tầng điện nước và công nghệ trả cổ tức tiền mặt.',
    subAccounts: [
      {
        id: 'acc-ssi-core',
        name: 'Danh mục lõi (ACB · FPT · REE)',
        institution: 'Chứng khoán SSI',
        accountCode: '003C 492180',
        swiftOrCustody: 'VSDC-SSI-003C',
        balanceVnd: 1_125_800_000,
        yieldAnnualPct: 11.2,
        liquidityLabel: 'Bán khớp trong phiên',
      },
      {
        id: 'acc-etf-vn30',
        name: 'Quỹ chỉ số ETF VN30',
        institution: 'Chứng khoán TCBS',
        accountCode: '105C 774019',
        swiftOrCustody: 'VSDC-TCBS-105C',
        balanceVnd: 286_500_000,
        yieldAnnualPct: 9.6,
        liquidityLabel: 'Bán khớp trong phiên',
      },
    ],
  },
  {
    id: 'corp_bonds',
    name: 'Trái phiếu doanh nghiệp',
    roleTag: 'Thu nhập cố định',
    targetPct: 16,
    barColor: '#7C93B3',
    mandateNote: 'Trái phiếu niêm yết có tài sản bảo đảm, nhận lãi định kỳ 6 tháng/lần.',
    subAccounts: [
      {
        id: 'acc-bnd-infra',
        name: 'Trái phiếu hạ tầng năng lượng 24 tháng',
        institution: 'TCBS · Lưu ký tập trung',
        accountCode: 'BND-2026-INF04',
        swiftOrCustody: 'VSDC-BND-24M',
        balanceVnd: 705_000_000,
        yieldAnnualPct: 8.9,
        liquidityLabel: 'Trả lãi mỗi 6 tháng',
      },
    ],
  },
];

export const INITIAL_TRANSACTIONS: WealthTransaction[] = [
  {
    id: 'VL-2612-084',
    category: 'Thu nhập tư vấn kiến trúc hệ thống',
    fundOrCounterparty: 'Hợp đồng dịch vụ kỹ thuật quý IV — Đợt 2',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-24 09:14',
    isoDate: '2026-12-24',
    amountVnd: 168_500_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Đã khấu trừ 10% tại nguồn — Chứng từ thuế tháng 12',
    bankRef: 'FT263589104281',
    settlementChannel: 'Chuyển khoản nhanh 24/7 · Ghi có tự động',
    auditTrail: [
      { time: '09:12', step: 'Nhận tiền từ ngân hàng đối tác' },
      { time: '09:14', step: 'Tự động khớp sao kê và ghi nhận vào sổ' },
    ],
  },
  {
    id: 'VL-2612-083',
    category: 'Góp quỹ trái phiếu ổn định VCBF-FIF',
    fundOrCounterparty: 'Mua định kỳ tháng 12 theo kế hoạch tích lũy',
    assetGroup: 'open_funds',
    accountName: 'Quỹ VCBF · 002C 881420',
    accountCode: '002C 881420',
    recordedAt: '2026-12-23 14:30',
    isoDate: '2026-12-23',
    amountVnd: -45_000_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Không chịu thuế đầu vào · Phí mua 0 ₫',
    bankRef: 'VCBF2612239014',
    settlementChannel: 'Lệnh góp định kỳ · Khớp giá cuối ngày',
    auditTrail: [
      { time: '10:05', step: 'Trích tiền từ Techcombank theo lịch tháng 12' },
      { time: '14:30', step: 'Khớp 2.842,15 chứng chỉ quỹ giá 15.833 ₫' },
    ],
  },
  {
    id: 'VL-2612-082',
    category: 'Tạm giữ lệnh mua quỹ tăng trưởng VESAF',
    fundOrCounterparty: 'Quỹ cổ phiếu tăng trưởng chọn lọc VinaCapital',
    assetGroup: 'open_funds',
    accountName: 'VinaCapital · 002C 881904',
    accountCode: '002C 881904',
    recordedAt: '2026-12-22 16:42',
    isoDate: '2026-12-22',
    amountVnd: -32_000_000,
    feeVnd: 160_000,
    status: 'escrow',
    taxDeductible: false,
    taxNote: 'Đang chờ xác nhận số đơn vị quỹ phân bổ sau 2 ngày',
    bankRef: 'VINA2612224402',
    settlementChannel: 'Tài khoản phong tỏa ngân hàng giám sát',
    auditTrail: [
      { time: '16:40', step: 'Đã trừ tiền từ tài khoản thanh toán chính' },
      { time: '16:42', step: 'Đang tạm giữ chờ chốt giá chứng chỉ quỹ phiên kế tiếp' },
    ],
  },
  {
    id: 'VL-2612-081',
    category: 'Cổ tức tiền mặt ngân hàng Á Châu (ACB)',
    fundOrCounterparty: 'Đợt tạm ứng cổ tức năm tài chính 2026',
    assetGroup: 'dividend_equity',
    accountName: 'SSI · 003C 492180',
    accountCode: '003C 492180',
    recordedAt: '2026-12-20 10:08',
    isoDate: '2026-12-20',
    amountVnd: 24_700_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Đã khấu trừ sẵn 5% thuế cổ tức trước khi chuyển',
    bankRef: 'VSDC2612207719',
    settlementChannel: 'Chi trả cổ tức tự động vào tiểu khoản',
    auditTrail: [
      { time: '09:50', step: 'Trung tâm lưu ký chuyển tiền cổ tức sau thuế' },
      { time: '10:08', step: 'Đã cộng vào tiền mặt tài khoản chứng khoán SSI' },
    ],
  },
  {
    id: 'VL-2612-080',
    category: 'Đóng học phí song ngữ & dự phòng y tế gia đình',
    fundOrCounterparty: 'Học kỳ II năm học 2026–2027 và gói khám định kỳ',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-18 08:25',
    isoDate: '2026-12-18',
    amountVnd: -38_400_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Lưu hóa đơn giảm trừ gia cảnh & bảo hiểm y tế',
    bankRef: 'FT263521182034',
    settlementChannel: 'Chuyển khoản nhanh 24/7 · Miễn phí',
    auditTrail: [
      { time: '08:24', step: 'Xác thực chuyển khoản chủ tài khoản' },
      { time: '08:25', step: 'Hoàn tất thanh toán và lưu chứng từ gốc' },
    ],
  },
  {
    id: 'VL-2612-079',
    category: 'Nhận lãi trái phiếu hạ tầng năng lượng 6 tháng',
    fundOrCounterparty: 'Kỳ trả lãi trái tức bán niên — Đợt 3',
    assetGroup: 'corp_bonds',
    accountName: 'TCBS · BND-2026-INF04',
    accountCode: 'BND-2026-INF04',
    recordedAt: '2026-12-15 11:20',
    isoDate: '2026-12-15',
    amountVnd: 31_372_500,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Đã khấu trừ 5% thuế thu nhập từ trái tức',
    bankRef: 'TCBS2612156028',
    settlementChannel: 'Trả lãi định kỳ qua đại lý thanh toán',
    auditTrail: [
      { time: '11:15', step: 'Tổ chức phát hành giải ngân kỳ lãi 6 tháng' },
      { time: '11:20', step: 'Đã khớp đủ số tiền thực nhận trên tài khoản' },
    ],
  },
  {
    id: 'VL-2612-078',
    category: 'Mua thêm chứng chỉ quỹ chỉ số ETF VN30',
    fundOrCounterparty: 'Khớp trọn 1.200 đơn vị giá 24.100 ₫/đơn vị',
    assetGroup: 'dividend_equity',
    accountName: 'TCBS · 105C 774019',
    accountCode: '105C 774019',
    recordedAt: '2026-12-12 13:47',
    isoDate: '2026-12-12',
    amountVnd: -28_920_000,
    feeVnd: 43_380,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Phí giao dịch 0,15% theo biểu phí sàn',
    bankRef: 'HOSE2612128831',
    settlementChannel: 'Khớp lệnh trực tuyến sàn HOSE',
    auditTrail: [
      { time: '13:46', step: 'Đặt mua giới hạn 1.200 chứng chỉ quỹ' },
      { time: '13:47', step: 'Khớp toàn phần, đã ghi nhận vào danh mục' },
    ],
  },
  {
    id: 'VL-2612-077',
    category: 'Chi tiêu sinh hoạt gia đình & hóa đơn tháng 12',
    fundOrCounterparty: 'Điện, nước, phí căn hộ và thực phẩm 2 tuần đầu',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-09 19:05',
    isoDate: '2026-12-09',
    amountVnd: -21_650_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Chi tiêu cốt lõi nằm trong hạn mức 25 triệu',
    bankRef: 'FT263437781209',
    settlementChannel: 'Thanh toán hóa đơn tự động',
    auditTrail: [{ time: '19:05', step: 'Ghi nhận tự động từ sao kê tài khoản chính' }],
  },
  {
    id: 'VL-2612-076',
    category: 'Hoàn tiền lệnh chuyển nhầm mã chi nhánh',
    fundOrCounterparty: 'Ngân hàng trung gian hoàn đủ nguyên giá',
    assetGroup: 'stable_deposit',
    accountName: 'Vietcombank Kỳ hạn',
    accountCode: '0071 0014 8829 05',
    recordedAt: '2026-12-06 15:18',
    isoDate: '2026-12-06',
    amountVnd: 15_000_000,
    feeVnd: 0,
    status: 'reversed',
    taxDeductible: false,
    taxNote: 'Tiền hoàn trả đối soát — không tính vào thu nhập',
    bankRef: 'REV2634091845',
    settlementChannel: 'Tra soát hoàn tiền liên ngân hàng',
    auditTrail: [
      { time: '11:02', step: 'Phát hiện sai mã chi nhánh thụ hưởng' },
      { time: '15:18', step: 'Ngân hàng hoàn đủ tiền về tài khoản nguồn' },
    ],
  },
  {
    id: 'VL-2612-075',
    category: 'Phí tư vấn quyết toán thuế thu nhập cá nhân',
    fundOrCounterparty: 'Gói rà soát hồ sơ giảm trừ và kê khai cuối năm',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-03 10:40',
    isoDate: '2026-12-03',
    amountVnd: -8_500_000,
    feeVnd: 11_000,
    status: 'pending',
    taxDeductible: true,
    taxNote: 'Chờ nhận hóa đơn điện tử để đối chiếu khấu trừ',
    bankRef: 'FT263374512900',
    settlementChannel: 'Chuyển khoản liên ngân hàng',
    auditTrail: [{ time: '10:40', step: 'Đã chuyển tiền, chờ đối chiếu hóa đơn điện tử' }],
  },
  {
    id: 'VL-2611-074',
    category: 'Thu nhập lương & thưởng hiệu suất tháng 11',
    fundOrCounterparty: 'Thực nhận sau bảo hiểm bắt buộc và thuế TNCN',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-11-28 08:30',
    isoDate: '2026-11-28',
    amountVnd: 142_000_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Thu nhập chịu thuế đã quyết toán tháng 11',
    bankRef: 'FT263321008411',
    settlementChannel: 'Chi lương doanh nghiệp tự động',
    auditTrail: [{ time: '08:30', step: 'Ghi có tự động từ tài khoản chi lương' }],
  },
  {
    id: 'VL-2611-073',
    category: 'Bán bớt cổ phiếu bán lẻ để hạ tỷ trọng về mức chuẩn',
    fundOrCounterparty: 'Giảm nhóm bán lẻ từ 14% về mục tiêu 9%',
    assetGroup: 'dividend_equity',
    accountName: 'SSI · 003C 492180',
    accountCode: '003C 492180',
    recordedAt: '2026-11-19 14:12',
    isoDate: '2026-11-19',
    amountVnd: 64_200_000,
    feeVnd: 160_500,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Đã trừ thuế chuyển nhượng 0,1% trên giá trị bán',
    bankRef: 'HOSE2611194022',
    settlementChannel: 'Khớp lệnh trực tuyến sàn HOSE',
    auditTrail: [{ time: '14:12', step: 'Khớp bán 1.000 cổ phiếu, tiền đã về tài khoản' }],
  },
  {
    id: 'VL-2611-072',
    category: 'Chuyển nội bộ bổ sung sổ tiết kiệm dự phòng',
    fundOrCounterparty: 'Tái tục sổ tiết kiệm 6 tháng Vietcombank',
    assetGroup: 'stable_deposit',
    accountName: 'Vietcombank Kỳ hạn',
    accountCode: '0071 0014 8829 05',
    recordedAt: '2026-11-11 09:52',
    isoDate: '2026-11-11',
    amountVnd: 50_000_000,
    feeVnd: 0,
    status: 'internal',
    taxDeductible: false,
    taxNote: 'Chuyển giữa tài khoản cá nhân — không đổi tài sản ròng',
    bankRef: 'INT2631582901',
    settlementChannel: 'Chuyển khoản nội bộ giữa hai ngân hàng',
    auditTrail: [
      { time: '09:50', step: 'Chuyển từ Techcombank sang Vietcombank' },
      { time: '09:52', step: 'Mở mới sổ tiết kiệm kỳ hạn 6 tháng' },
    ],
  },
  {
    id: 'VL-2610-071',
    category: 'Hoàn thuế thu nhập cá nhân kỳ quyết toán trước',
    fundOrCounterparty: 'Kho bạc Nhà nước TP.HCM chuyển khoản hoàn thuế',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-10-21 15:04',
    isoDate: '2026-10-21',
    amountVnd: 19_480_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Quyết định hoàn thuế số 4182/QĐ-CTHCM',
    bankRef: 'KBNN2610217720',
    settlementChannel: 'Chuyển khoản từ Kho bạc Nhà nước',
    auditTrail: [{ time: '15:04', step: 'Nhận tiền hoàn thuế vào tài khoản thanh toán chính' }],
  },
  {
    id: 'VL-2610-070',
    category: 'Đóng góp thiện nguyện quỹ học bổng vùng cao',
    fundOrCounterparty: 'Hội khuyến học địa phương — Có biên lai khấu trừ',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-10-14 11:36',
    isoDate: '2026-10-14',
    amountVnd: -15_000_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Đủ điều kiện giảm trừ đóng góp nhân đạo hợp lệ',
    bankRef: 'FT262873301944',
    settlementChannel: 'Chuyển khoản nhanh 24/7 · Tài khoản quỹ được cấp phép',
    auditTrail: [{ time: '11:36', step: 'Chuyển khoản và lưu biên nhận xác nhận' }],
  },
  {
    id: 'VL-2609-069',
    category: 'Phí lưu ký chứng khoán định kỳ quý III',
    fundOrCounterparty: 'Thu tự động theo khối lượng cổ phiếu nắm giữ',
    assetGroup: 'dividend_equity',
    accountName: 'SSI · 003C 492180',
    accountCode: '003C 492180',
    recordedAt: '2026-09-30 17:00',
    isoDate: '2026-09-30',
    amountVnd: -420_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Khấu trừ tự động cuối quý theo biểu phí lưu ký',
    bankRef: 'VSDC2609300091',
    settlementChannel: 'Trừ tự động từ tiền mặt tiểu khoản SSI',
    auditTrail: [{ time: '17:00', step: 'Khấu trừ phí lưu ký cuối quý III' }],
  },
];

export const BASE_SERIES: Record<PeriodKey, TimeSeriesPoint[]> = {
  '30d': [
    { label: '26/11', fullDate: '26/11/2026', netWorthVnd: 4_712_000_000, inflowVnd: 18_500_000, outflowVnd: 12_400_000, netCashflowVnd: 6_100_000 },
    { label: '30/11', fullDate: '30/11/2026', netWorthVnd: 4_745_800_000, inflowVnd: 142_000_000, outflowVnd: 34_200_000, netCashflowVnd: 107_800_000 },
    { label: '04/12', fullDate: '04/12/2026', netWorthVnd: 4_738_200_000, inflowVnd: 4_200_000, outflowVnd: 11_800_000, netCashflowVnd: -7_600_000 },
    { label: '08/12', fullDate: '08/12/2026', netWorthVnd: 4_754_900_000, inflowVnd: 22_500_000, outflowVnd: 21_650_000, netCashflowVnd: 850_000 },
    { label: '12/12', fullDate: '12/12/2026', netWorthVnd: 4_741_300_000, inflowVnd: 15_000_000, outflowVnd: 28_920_000, netCashflowVnd: -13_920_000 },
    { label: '16/12', fullDate: '16/12/2026', netWorthVnd: 4_786_400_000, inflowVnd: 56_800_000, outflowVnd: 11_700_000, netCashflowVnd: 45_100_000 },
    { label: '20/12', fullDate: '20/12/2026', netWorthVnd: 4_809_100_000, inflowVnd: 61_100_000, outflowVnd: 38_400_000, netCashflowVnd: 22_700_000 },
    { label: '24/12', fullDate: '24/12/2026', netWorthVnd: 4_862_450_000, inflowVnd: 168_500_000, outflowVnd: 77_000_000, netCashflowVnd: 91_500_000 },
  ],
  quarter: [
    { label: 'Tuần 40', fullDate: '05/10/2026', netWorthVnd: 4_498_000_000, inflowVnd: 68_000_000, outflowVnd: 34_500_000, netCashflowVnd: 33_500_000 },
    { label: 'Tuần 42', fullDate: '19/10/2026', netWorthVnd: 4_546_200_000, inflowVnd: 88_480_000, outflowVnd: 40_280_000, netCashflowVnd: 48_200_000 },
    { label: 'Tuần 44', fullDate: '02/11/2026', netWorthVnd: 4_602_500_000, inflowVnd: 148_000_000, outflowVnd: 91_700_000, netCashflowVnd: 56_300_000 },
    { label: 'Tuần 46', fullDate: '16/11/2026', netWorthVnd: 4_639_400_000, inflowVnd: 82_600_000, outflowVnd: 45_700_000, netCashflowVnd: 36_900_000 },
    { label: 'Tuần 48', fullDate: '30/11/2026', netWorthVnd: 4_745_800_000, inflowVnd: 196_200_000, outflowVnd: 89_800_000, netCashflowVnd: 106_400_000 },
    { label: 'Tuần 50', fullDate: '14/12/2026', netWorthVnd: 4_778_300_000, inflowVnd: 84_500_000, outflowVnd: 52_000_000, netCashflowVnd: 32_500_000 },
    { label: 'Tuần 52', fullDate: '24/12/2026', netWorthVnd: 4_862_450_000, inflowVnd: 193_200_000, outflowVnd: 109_050_000, netCashflowVnd: 84_150_000 },
  ],
  '12m': [
    { label: '01/26', fullDate: 'Tháng 01/2026', netWorthVnd: 3_790_000_000, inflowVnd: 182_000_000, outflowVnd: 118_000_000, netCashflowVnd: 64_000_000 },
    { label: '02/26', fullDate: 'Tháng 02/2026', netWorthVnd: 3_848_500_000, inflowVnd: 146_000_000, outflowVnd: 87_500_000, netCashflowVnd: 58_500_000 },
    { label: '03/26', fullDate: 'Tháng 03/2026', netWorthVnd: 3_932_000_000, inflowVnd: 174_500_000, outflowVnd: 91_000_000, netCashflowVnd: 83_500_000 },
    { label: '04/26', fullDate: 'Tháng 04/2026', netWorthVnd: 4_018_400_000, inflowVnd: 168_400_000, outflowVnd: 82_000_000, netCashflowVnd: 86_400_000 },
    { label: '05/26', fullDate: 'Tháng 05/2026', netWorthVnd: 4_096_000_000, inflowVnd: 158_600_000, outflowVnd: 81_000_000, netCashflowVnd: 77_600_000 },
    { label: '06/26', fullDate: 'Tháng 06/2026', netWorthVnd: 4_195_200_000, inflowVnd: 192_200_000, outflowVnd: 93_000_000, netCashflowVnd: 99_200_000 },
    { label: '07/26', fullDate: 'Tháng 07/2026', netWorthVnd: 4_252_000_000, inflowVnd: 161_800_000, outflowVnd: 105_000_000, netCashflowVnd: 56_800_000 },
    { label: '08/26', fullDate: 'Tháng 08/2026', netWorthVnd: 4_346_500_000, inflowVnd: 184_500_000, outflowVnd: 90_000_000, netCashflowVnd: 94_500_000 },
    { label: '09/26', fullDate: 'Tháng 09/2026', netWorthVnd: 4_462_000_000, inflowVnd: 204_500_000, outflowVnd: 89_000_000, netCashflowVnd: 115_500_000 },
    { label: '10/26', fullDate: 'Tháng 10/2026', netWorthVnd: 4_568_200_000, inflowVnd: 196_200_000, outflowVnd: 90_000_000, netCashflowVnd: 106_200_000 },
    { label: '11/26', fullDate: 'Tháng 11/2026', netWorthVnd: 4_745_800_000, inflowVnd: 238_600_000, outflowVnd: 61_000_000, netCashflowVnd: 177_600_000 },
    { label: '12/26', fullDate: 'Tháng 12/2026', netWorthVnd: 4_862_450_000, inflowVnd: 239_572_500, outflowVnd: 145_470_000, netCashflowVnd: 94_102_500 },
  ],
};

export const STATUS_META: Record<
  TransactionStatus,
  { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' }
> = {
  reconciled: { label: 'Đã đối soát', tone: 'ok' },
  pending: { label: 'Chờ đối soát', tone: 'warn' },
  escrow: { label: 'Đang tạm giữ', tone: 'warn' },
  reversed: { label: 'Đã hoàn tiền', tone: 'bad' },
  internal: { label: 'Chuyển nội bộ', tone: 'neutral' },
};

export function filterTransactionsByPeriod(
  transactions: WealthTransaction[],
  period: PeriodKey
): WealthTransaction[] {
  const cutoff = period === '30d' ? '2026-11-25' : period === 'quarter' ? '2026-10-01' : '2026-01-01';
  return transactions.filter((tx) => tx.isoDate >= cutoff);
}
