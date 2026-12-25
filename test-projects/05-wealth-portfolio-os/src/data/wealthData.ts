export type PeriodKey = '30d' | 'quarter' | '12m';
export type RoleKey = 'owner' | 'auditor';
export type SystemStateKey = 'populated' | 'loading' | 'empty' | 'error';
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
}

export interface AssetGroup {
  id: AssetCategoryId;
  name: string;
  shortCode: string;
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

export const INITIAL_ASSET_GROUPS: AssetGroup[] = [
  {
    id: 'stable_deposit',
    name: 'Tiền gửi ổn định',
    shortCode: 'LIQ-01',
    targetPct: 24,
    barColor: '#9AA5B4',
    mandateNote: 'Dự phòng thanh khoản 12–18 tháng và dòng tiền chi định kỳ.',
    subAccounts: [
      {
        id: 'acc-tcb-liq',
        name: 'Tài khoản thanh toán chính — Techcombank',
        institution: 'Techcombank CN Sài Gòn',
        accountCode: '1903 8421 0940 12',
        swiftOrCustody: 'VTCBVNVX',
        balanceVnd: 348_500_000,
        yieldAnnualPct: 3.2,
        liquidityLabel: 'T+0 tức thì',
      },
      {
        id: 'acc-vcb-term',
        name: 'Tiền gửi có kỳ hạn 6 tháng tái tục tự động',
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
    shortCode: 'OEF-02',
    targetPct: 32,
    barColor: '#D4A359',
    mandateNote: 'Tích lũy định kỳ DCA hàng tháng vào quỹ trái phiếu và cổ phiếu giá trị.',
    subAccounts: [
      {
        id: 'acc-vcbf-fif',
        name: 'Quỹ đầu tư trái phiếu ổn định VCBF-FIF',
        institution: 'VCBF · Lưu ký VSDC',
        accountCode: '002C 881420',
        swiftOrCustody: 'VSDC-VCBF-FIF',
        balanceVnd: 912_400_000,
        yieldAnnualPct: 7.8,
        liquidityLabel: 'T+2 định kỳ',
      },
      {
        id: 'acc-vcap-eq',
        name: 'Quỹ cổ phiếu tăng trưởng chọn lọc VESAF',
        institution: 'VinaCapital · Lưu ký VSDC',
        accountCode: '002C 881904',
        swiftOrCustody: 'VSDC-VESAF-09',
        balanceVnd: 664_250_000,
        yieldAnnualPct: 13.4,
        liquidityLabel: 'T+2 định kỳ',
      },
    ],
  },
  {
    id: 'dividend_equity',
    name: 'Cổ phiếu cổ tức',
    shortCode: 'EQD-03',
    targetPct: 28,
    barColor: '#5DD39E',
    mandateNote: 'Nhóm ngân hàng, hạ tầng điện nước và công nghệ trả cổ tức tiền mặt đều.',
    subAccounts: [
      {
        id: 'acc-ssi-core',
        name: 'Tài khoản chứng khoán lõi (ACB · FPT · REE)',
        institution: 'SSI · Tiểu khoản thường',
        accountCode: '003C 492180',
        swiftOrCustody: 'VSDC-SSI-003C',
        balanceVnd: 1_125_800_000,
        yieldAnnualPct: 11.2,
        liquidityLabel: 'T+2.5 sàn HOSE',
      },
      {
        id: 'acc-etf-vn30',
        name: 'Danh mục ETF mô phỏng chỉ số VN30',
        institution: 'TCBS · Tiểu khoản lưu ký',
        accountCode: '105C 774019',
        swiftOrCustody: 'VSDC-TCBS-105C',
        balanceVnd: 286_500_000,
        yieldAnnualPct: 9.6,
        liquidityLabel: 'T+2.5 sàn HOSE',
      },
    ],
  },
  {
    id: 'corp_bonds',
    name: 'Trái phiếu doanh nghiệp',
    shortCode: 'BND-04',
    targetPct: 16,
    barColor: '#7C93B3',
    mandateNote: 'Trái phiếu niêm yết có tài sản bảo đảm, kỳ trả lãi bán niên.',
    subAccounts: [
      {
        id: 'acc-bnd-infra',
        name: 'Trái phiếu hạ tầng năng lượng kỳ hạn 24T — AA',
        institution: 'TCBS · Lưu ký tập trung',
        accountCode: 'BND-2026-INF04',
        swiftOrCustody: 'VSDC-BND-24M',
        balanceVnd: 705_000_000,
        yieldAnnualPct: 8.9,
        liquidityLabel: 'Lãi định kỳ 6T',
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
    taxNote: 'Đã khấu trừ 10% tại nguồn — Chứng từ PIT-2026/12',
    bankRef: 'FT263589104281',
    settlementChannel: 'NAPAS 247 · Ghi có tự động',
    auditTrail: [
      { time: '09:12', step: 'Nhận lệnh ghi có từ ngân hàng đối tác' },
      { time: '09:14', step: 'Khớp sao kê tự động và ghi nhận sổ cái' },
    ],
  },
  {
    id: 'VL-2612-083',
    category: 'Quỹ đầu tư trái phiếu ổn định VCBF-FIF',
    fundOrCounterparty: 'Phân bổ định kỳ tháng 12 (DCA tự động)',
    assetGroup: 'open_funds',
    accountName: 'VCBF · 002C 881420',
    accountCode: '002C 881420',
    recordedAt: '2026-12-23 14:30',
    isoDate: '2026-12-23',
    amountVnd: -45_000_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Không chịu thuế đầu vào — Phí mua 0%',
    bankRef: 'VCBF2612239014',
    settlementChannel: 'Lệnh định kỳ VSDC · NAV cuối ngày',
    auditTrail: [
      { time: '10:05', step: 'Khởi tạo lệnh mua định kỳ từ Techcombank' },
      { time: '14:30', step: 'Khớp 2.842,15 chứng chỉ quỹ tại NAV 15.833 ₫' },
    ],
  },
  {
    id: 'VL-2612-082',
    category: 'Tạm giữ đối soát lệnh mua chứng chỉ quỹ',
    fundOrCounterparty: 'Quỹ cổ phiếu tăng trưởng chọn lọc VESAF',
    assetGroup: 'open_funds',
    accountName: 'VinaCapital · 002C 881904',
    accountCode: '002C 881904',
    recordedAt: '2026-12-22 16:42',
    isoDate: '2026-12-22',
    amountVnd: -32_000_000,
    feeVnd: 160_000,
    status: 'escrow',
    taxDeductible: false,
    taxNote: 'Chờ xác nhận phân bổ đơn vị quỹ kỳ T+2',
    bankRef: 'VINA2612224402',
    settlementChannel: 'Tài khoản phong tỏa ngân hàng giám sát',
    auditTrail: [
      { time: '16:40', step: 'Trích tiền từ tài khoản thanh toán chính' },
      { time: '16:42', step: 'Đang tạm giữ chờ chốt sổ NAV phiên kế tiếp' },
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
    taxNote: 'Thuế TNCN 5% cổ tức đã khấu trừ tại VSDC',
    bankRef: 'VSDC2612207719',
    settlementChannel: 'Thanh toán quyền cổ đông tập trung',
    auditTrail: [
      { time: '09:50', step: 'VSDC chuyển tiền cổ tức sau thuế' },
      { time: '10:08', step: 'Ghi có tiểu khoản thường SSI' },
    ],
  },
  {
    id: 'VL-2612-080',
    category: 'Chuyển khoản định kỳ quỹ giáo dục & gia đình',
    fundOrCounterparty: 'Học phí song ngữ học kỳ II + dự phòng y tế',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-18 08:25',
    isoDate: '2026-12-18',
    amountVnd: -38_400_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: true,
    taxNote: 'Hồ sơ giảm trừ gia cảnh & bảo hiểm y tế',
    bankRef: 'FT263521182034',
    settlementChannel: 'NAPAS 247 · Chuyển khoản định kỳ',
    auditTrail: [
      { time: '08:24', step: 'Xác thực chữ ký số chủ sở hữu' },
      { time: '08:25', step: 'Hoàn tất chuyển khoản và lưu chứng từ' },
    ],
  },
  {
    id: 'VL-2612-079',
    category: 'Lãi trái phiếu doanh nghiệp hạ tầng năng lượng',
    fundOrCounterparty: 'Kỳ thanh toán trái tức 6 tháng — Đợt 3',
    assetGroup: 'corp_bonds',
    accountName: 'TCBS · BND-2026-INF04',
    accountCode: 'BND-2026-INF04',
    recordedAt: '2026-12-15 11:20',
    isoDate: '2026-12-15',
    amountVnd: 31_372_500,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Đã khấu trừ thuế thu nhập trái tức 5%',
    bankRef: 'TCBS2612156028',
    settlementChannel: 'Thanh toán lãi định kỳ qua đại lý lưu ký',
    auditTrail: [
      { time: '11:15', step: 'Tổ chức phát hành giải ngân kỳ lãi 6T' },
      { time: '11:20', step: 'Đối soát số tiền thực nhận trên tài khoản' },
    ],
  },
  {
    id: 'VL-2612-078',
    category: 'Mua bổ sung chứng chỉ quỹ ETF VN30',
    fundOrCounterparty: 'Lệnh giới hạn khớp toàn bộ 1.200 đơn vị',
    assetGroup: 'dividend_equity',
    accountName: 'TCBS · 105C 774019',
    accountCode: '105C 774019',
    recordedAt: '2026-12-12 13:47',
    isoDate: '2026-12-12',
    amountVnd: -28_920_000,
    feeVnd: 43_380,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Phí giao dịch 0,15% sàn HOSE',
    bankRef: 'HOSE2612128831',
    settlementChannel: 'Khớp lệnh trực tuyến sàn HOSE',
    auditTrail: [
      { time: '13:46', step: 'Đặt lệnh LO giá 24.100 ₫/ccq' },
      { time: '13:47', step: 'Khớp toàn phần, dự kiến về tài khoản T+2.5' },
    ],
  },
  {
    id: 'VL-2612-077',
    category: 'Chi phí vận hành gia đình & tiện ích tháng 12',
    fundOrCounterparty: 'Điện, nước, quản lý căn hộ, thực phẩm tuần 1–2',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-09 19:05',
    isoDate: '2026-12-09',
    amountVnd: -21_650_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Chi tiêu sinh hoạt cốt lõi trong hạn mức 25tr',
    bankRef: 'FT263437781209',
    settlementChannel: 'Thanh toán hóa đơn tự động',
    auditTrail: [
      { time: '19:05', step: 'Ghi nhận tự động từ sao kê thẻ ghi nợ' },
    ],
  },
  {
    id: 'VL-2612-076',
    category: 'Hoàn trả lệnh chuyển lỗi sai mã chi nhánh',
    fundOrCounterparty: 'Hoàn tiền nguyên giá từ ngân hàng trung gian',
    assetGroup: 'stable_deposit',
    accountName: 'Vietcombank Kỳ hạn',
    accountCode: '0071 0014 8829 05',
    recordedAt: '2026-12-06 15:18',
    isoDate: '2026-12-06',
    amountVnd: 15_000_000,
    feeVnd: 0,
    status: 'reversed',
    taxDeductible: false,
    taxNote: 'Giao dịch hoàn trả đối soát — Không tính thu nhập',
    bankRef: 'REV2634091845',
    settlementChannel: 'Tra soát liên ngân hàng CITAD',
    auditTrail: [
      { time: '11:02', step: 'Phát hiện sai mã chi nhánh thụ hưởng' },
      { time: '15:18', step: 'Ngân hàng hoàn trả đầy đủ về tài khoản nguồn' },
    ],
  },
  {
    id: 'VL-2612-075',
    category: 'Thanh toán phí quản lý danh mục & kiểm toán thuế',
    fundOrCounterparty: 'Dịch vụ tư vấn kê khai quyết toán thuế năm',
    assetGroup: 'stable_deposit',
    accountName: 'Techcombank Thanh toán',
    accountCode: '1903 8421 0940 12',
    recordedAt: '2026-12-03 10:40',
    isoDate: '2026-12-03',
    amountVnd: -8_500_000,
    feeVnd: 11_000,
    status: 'pending',
    taxDeductible: true,
    taxNote: 'Chờ xuất hóa đơn GTGT điện tử để khấu trừ',
    bankRef: 'FT263374512900',
    settlementChannel: 'Chuyển khoản doanh nghiệp CITAD',
    auditTrail: [
      { time: '10:40', step: 'Đã chuyển tiền, chờ đối chiếu hóa đơn điện tử' },
    ],
  },
  {
    id: 'VL-2611-074',
    category: 'Thu nhập lương & thưởng hiệu suất tháng 11',
    fundOrCounterparty: 'Lương ròng sau bảo hiểm bắt buộc và thuế TNCN',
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
    auditTrail: [
      { time: '08:30', step: 'Ghi có tự động từ tài khoản chi lương' },
    ],
  },
  {
    id: 'VL-2611-073',
    category: 'Bán tái cân bằng cổ phiếu bán lẻ vượt tỷ trọng',
    fundOrCounterparty: 'Hạ tỷ trọng nhóm bán lẻ từ 14% về mục tiêu 9%',
    assetGroup: 'dividend_equity',
    accountName: 'SSI · 003C 492180',
    accountCode: '003C 492180',
    recordedAt: '2026-11-19 14:12',
    isoDate: '2026-11-19',
    amountVnd: 64_200_000,
    feeVnd: 160_500,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Thuế chuyển nhượng chứng khoán 0,1% trên giá trị bán',
    bankRef: 'HOSE2611194022',
    settlementChannel: 'Khớp lệnh trực tuyến sàn HOSE',
    auditTrail: [
      { time: '14:12', step: 'Khớp lệnh bán 1.000 cổ phiếu, tiền về T+2' },
    ],
  },
  {
    id: 'VL-2611-072',
    category: 'Chuyển nội bộ bổ sung quỹ dự phòng khẩn cấp',
    fundOrCounterparty: 'Tái tục sổ tiết kiệm kỳ hạn 6 tháng Vietcombank',
    assetGroup: 'stable_deposit',
    accountName: 'Vietcombank Kỳ hạn',
    accountCode: '0071 0014 8829 05',
    recordedAt: '2026-11-11 09:52',
    isoDate: '2026-11-11',
    amountVnd: 50_000_000,
    feeVnd: 0,
    status: 'internal',
    taxDeductible: false,
    taxNote: 'Điều chuyển nội bộ — Không làm thay đổi tài sản ròng',
    bankRef: 'INT2631582901',
    settlementChannel: 'Chuyển khoản nội bộ giữa hai tài khoản sở hữu',
    auditTrail: [
      { time: '09:50', step: 'Trích từ Techcombank sang Vietcombank' },
      { time: '09:52', step: 'Mở mới hợp đồng tiền gửi kỳ hạn 6 tháng' },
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
    settlementChannel: 'Hệ thống thanh toán Kho bạc Nhà nước',
    auditTrail: [
      { time: '15:04', step: 'Nhận tiền hoàn thuế TNCN vào tài khoản chính' },
    ],
  },
  {
    id: 'VL-2610-070',
    category: 'Đóng góp thiện nguyện quỹ học bổng vùng cao',
    fundOrCounterparty: 'Hội khuyến học địa phương — Biên lai khấu trừ thuế',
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
    settlementChannel: 'NAPAS 247 · Tài khoản quỹ được cấp phép',
    auditTrail: [
      { time: '11:36', step: 'Chuyển khoản và lưu biên nhận xác nhận' },
    ],
  },
  {
    id: 'VL-2609-069',
    category: 'Phí lưu ký chứng khoán VSDC định kỳ quý III',
    fundOrCounterparty: 'Phí lưu ký tập trung trên tổng khối lượng nắm giữ',
    assetGroup: 'dividend_equity',
    accountName: 'SSI · 003C 492180',
    accountCode: '003C 492180',
    recordedAt: '2026-09-30 17:00',
    isoDate: '2026-09-30',
    amountVnd: -420_000,
    feeVnd: 0,
    status: 'reconciled',
    taxDeductible: false,
    taxNote: 'Thu tự động cuối tháng theo biểu phí VSDC',
    bankRef: 'VSDC2609300091',
    settlementChannel: 'Khấu trừ tự động từ tiền mặt tiểu khoản',
    auditTrail: [
      { time: '17:00', step: 'Khấu trừ phí lưu ký cuối quý III' },
    ],
  },
];

// Historical baseline snapshots for the HiDPI <canvas> chart per period.
// The latest point dynamically incorporates mutations/imports made during the session.
export const BASE_SERIES: Record<PeriodKey, TimeSeriesPoint[]> = {
  '30d': [
    { label: '26/11', fullDate: '26/11/2026', netWorthVnd: 4_712_000_000, inflowVnd: 18_500_000, outflowVnd: 12_400_000, netCashflowVnd: 6_100_000 },
    { label: '30/11', fullDate: '30/11/2026', netWorthVnd: 4_745_800_000, inflowVnd: 142_000_000, outflowVnd: 108_200_000, netCashflowVnd: 33_800_000 },
    { label: '04/12', fullDate: '04/12/2026', netWorthVnd: 4_738_200_000, inflowVnd: 4_200_000, outflowVnd: 11_800_000, netCashflowVnd: -7_600_000 },
    { label: '08/12', fullDate: '08/12/2026', netWorthVnd: 4_754_900_000, inflowVnd: 22_500_000, outflowVnd: 5_800_000, netCashflowVnd: 16_700_000 },
    { label: '12/12', fullDate: '12/12/2026', netWorthVnd: 4_741_300_000, inflowVnd: 15_000_000, outflowVnd: 28_600_000, netCashflowVnd: -13_600_000 },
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
    { label: '12/26', fullDate: 'Tháng 12/2026', netWorthVnd: 4_862_450_000, inflowVnd: 239_572_500, outflowVnd: 166_470_000, netCashflowVnd: 73_102_500 },
  ],
};

export const STATUS_META: Record<
  TransactionStatus,
  { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' }
> = {
  reconciled: { label: 'Đã đối soát', tone: 'ok' },
  pending: { label: 'Chờ quyết toán', tone: 'warn' },
  escrow: { label: 'Tạm giữ đối soát', tone: 'warn' },
  reversed: { label: 'Hoàn trả', tone: 'bad' },
  internal: { label: 'Nội bộ', tone: 'neutral' },
};

export function filterTransactionsByPeriod(
  transactions: WealthTransaction[],
  period: PeriodKey
): WealthTransaction[] {
  const cutoff = period === '30d' ? '2026-11-25' : period === 'quarter' ? '2026-10-01' : '2026-01-01';
  return transactions.filter((tx) => tx.isoDate >= cutoff);
}
