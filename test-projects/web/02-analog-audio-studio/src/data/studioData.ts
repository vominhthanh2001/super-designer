import macroTubesImg from '../assets/macro-tubes.jpg';
import macroRibbonMicImg from '../assets/macro-ribbon-mic.jpg';

export type MasteringFormatId = 'vinyl-180g' | 'hires-24-96' | 'tape-quarter';
export type MasteringModeId = 'tube-class-a' | 'studio-neutral' | 'tape-comp';

export interface MasteringFormat {
  id: MasteringFormatId;
  label: string;
  shortLabel: string;
  spec: string;
  targetLufs: number;
  subContourDb: number;
  airRollDb: number;
  headroomDb: number;
}

export interface MasteringMode {
  id: MasteringModeId;
  label: string;
  harmonicThd: number;
  phaseCorr: number;
  lowWarmthDb: number;
  midPresenceDb: number;
  highShelfDb: number;
  circuitNote: string;
}

export interface HardwareSpec {
  label: string;
  value: string;
}

export interface HardwareItem {
  id: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  mediaType: 'photo' | 'schematic-transformer' | 'schematic-room';
  imageSrc?: string;
  imageAlt: string;
  aspectClass: 'aspect-[3/4]' | 'aspect-[3/2]';
  specs: HardwareSpec[];
  circuitNotes: string[];
  pairingNotes: string[];
}

export interface SignalStage {
  index: number;
  code: string;
  title: string;
  subtitle: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
  hardwareTag: string;
}

export type AvailabilityTone = 'open' | 'scheduled' | 'full';

export interface SessionPackage {
  id: string;
  name: string;
  category: 'mastering' | 'craft';
  durationNote: string;
  signalPathNote: string;
  availabilityLabel: string;
  availabilityTone: AvailabilityTone;
  priceVnd: number;
  defaultFormat: MasteringFormatId;
  deliverables: string[];
}

export const MASTERING_FORMATS: MasteringFormat[] = [
  {
    id: 'vinyl-180g',
    label: 'Vinyl 180g',
    shortLabel: 'Vinyl 180g',
    spec: 'RIAA · Cắt thử Lacquer 33⅓ RPM',
    targetLufs: -12.5,
    subContourDb: -1.4,
    airRollDb: -0.9,
    headroomDb: -1.5,
  },
  {
    id: 'hires-24-96',
    label: 'Hi-Res 24-bit/96kHz',
    shortLabel: 'Hi-Res 24/96',
    spec: 'PCM chuẩn phòng thu · Apple Digital Masters',
    targetLufs: -14.0,
    subContourDb: 0.0,
    airRollDb: 0.3,
    headroomDb: -1.0,
  },
  {
    id: 'tape-quarter',
    label: 'Băng từ 1/4"',
    shortLabel: 'Băng từ 1/4"',
    spec: '15 ips NAB · Băng SM900 cân chỉnh thủ công',
    targetLufs: -11.8,
    subContourDb: 0.8,
    airRollDb: -0.6,
    headroomDb: -0.8,
  },
];

export const MASTERING_MODES: MasteringMode[] = [
  {
    id: 'tube-class-a',
    label: 'Ấm đèn Lớp A',
    harmonicThd: 0.24,
    phaseCorr: 0.94,
    lowWarmthDb: 1.1,
    midPresenceDb: 0.4,
    highShelfDb: 0.6,
    circuitNote: 'Bóng 300B phân cực đơn không hồi tiếp âm, giàu hài bậc 2 tự nhiên.',
  },
  {
    id: 'studio-neutral',
    label: 'Trung tính phòng thu',
    harmonicThd: 0.04,
    phaseCorr: 0.99,
    lowWarmthDb: 0.0,
    midPresenceDb: 0.0,
    highShelfDb: 0.0,
    circuitNote: 'Đường dẫn biến áp cân bằng trực tiếp, giữ nguyên dải động bản phối gốc.',
  },
  {
    id: 'tape-comp',
    label: 'Nén băng từ',
    harmonicThd: 0.36,
    phaseCorr: 0.91,
    lowWarmthDb: 1.5,
    midPresenceDb: -0.3,
    highShelfDb: -0.7,
    circuitNote: 'Bão hòa đầu từ mềm ở đỉnh xung, gom chặt dải trung trầm bản thu.',
  },
];

export const HARDWARE_ITEMS: HardwareItem[] = [
  {
    id: 'va-300b',
    code: 'VA-300B',
    name: 'Tiền khuếch đại đèn Lớp A',
    category: 'Khuếch đại đầu vào',
    summary: 'Khung nhôm phay CNC anốt đen mờ, hai cặp bóng đốt trực tiếp cân chỉnh thủ công.',
    mediaType: 'photo',
    imageSrc: macroTubesImg,
    imageAlt: 'Ba bóng đèn điện tử Lớp A phát ánh hổ phách ấm trên khung nhôm phay tối màu',
    aspectClass: 'aspect-[3/4]',
    specs: [
      { label: 'THD+N @ +4 dBu', value: '0.18% (bậc 2 chủ đạo)' },
      { label: 'Dải động', value: '116 dB (A-weighted)' },
      { label: 'Trở kháng vào / ra', value: '10 kΩ / 600 Ω cân bằng' },
      { label: 'Đáp tuyến tần số', value: '14 Hz – 48 kHz (±0.3 dB)' },
      { label: 'Số hiệu xưởng', value: 'VAL-PRE-042' },
    ],
    circuitNotes: [
      'Dùng nguồn đốt tim ổn áp tuyến tính độc lập cho từng kênh trái/phải, loại bỏ nền ù 50Hz.',
      'Đi dây điểm-tới-điểm bằng đồng mạ bạc OCC, không sử dụng tụ nối tầng điện phân.',
    ],
    pairingNotes: [
      'Phù hợp giọng hát acoustic, bộ dây và bản thu jazz cần độ dày trung trầm.',
      'Hoạt động ổn định sau 18 phút làm nóng bóng trước phiên cắt đĩa thử.',
    ],
  },
  {
    id: 'tx-600',
    code: 'TX-600',
    name: 'Mạch cân bằng biến áp',
    category: 'Sơ đồ khối biến áp',
    summary: 'Cặp biến áp xuyến lõi permalloy 80% nickel quấn đối xứng hai lớp chống nhiễu.',
    mediaType: 'schematic-transformer',
    imageAlt: 'Sơ đồ kỹ thuật mạch cân bằng biến áp TX-600 với lõi permalloy và điểm tiếp đất hình sao',
    aspectClass: 'aspect-[3/2]',
    specs: [
      { label: 'THD+N @ 20 Hz', value: '0.032% (+18 dBu)' },
      { label: 'Dải động', value: '124 dB' },
      { label: 'Trở kháng định danh', value: '600 Ω : 600 Ω (1:1)' },
      { label: 'Suy hao xuyên âm', value: '-98 dB @ 10 kHz' },
      { label: 'Mã hiệu linh kiện', value: 'TX-PERM-600B' },
    ],
    circuitNotes: [
      'Cách ly điện hoàn toàn giữa khối chuyển đổi số và tầng đèn analog, triệt vòng lặp đất.',
      'Vỏ chụp hợp kim mu-metal hai lớp chặn từ trường rò từ biến áp nguồn.',
    ],
    pairingNotes: [
      'Đảm bảo ổn định pha tần số dưới 35Hz cho các bản master chuẩn cắt đĩa Vinyl 180g.',
      'Có công tắc gạt bỏ mạch biến áp tức thời để so sánh A/B với đường dẫn trung tính.',
    ],
  },
  {
    id: 'room-r02',
    code: 'R-02',
    name: 'Buồng tiêu âm gỗ tuyết tùng',
    category: 'Kiến trúc âm học',
    summary: 'Tường tán âm QRD bậc 7 bằng gỗ tuyết tùng đỏ ghép cùng bẫy trầm màng rung phía sau.',
    mediaType: 'schematic-room',
    imageAlt: 'Mặt cắt âm học buồng nghe R-02 với tường tán âm gỗ tuyết tùng và góc loa đồng trục',
    aspectClass: 'aspect-[3/2]',
    specs: [
      { label: 'Thời gian vang RT60', value: '0.24 giây (125Hz–4kHz)' },
      { label: 'Độ phẳng phòng nghe', value: '±1.6 dB tại điểm ngọt' },
      { label: 'Nền ồn phòng đo', value: 'NC-14 (18.5 dBA)' },
      { label: 'Khoảng cách loa', value: '2.45 m tam giác đều' },
      { label: 'Phòng tiêu chuẩn', value: 'Đà Nẵng · Phòng A' },
    ],
    circuitNotes: [
      'Hệ thanh gỗ tuyết tùng tính toán theo dãy số nguyên tố giúp giữ độ mở tự nhiên ở dải cao.',
      'Sàn nổi giảm chấn cao su kỹ thuật tách rời kết cấu tòa nhà khỏi rung động dưới 18Hz.',
    ],
    pairingNotes: [
      'Cho phép nghệ sĩ nghe thử trực tiếp bản master trên hệ loa kiểm âm toàn dải không loa siêu trầm.',
      'Đo hiệu chuẩn định kỳ mỗi quý bằng micro đo trường tự do.',
    ],
  },
  {
    id: 'rb-14',
    code: 'RB-14',
    name: 'Micro ruy-băng lưới đồng',
    category: 'Thu âm tham chiếu',
    summary: 'Màng nhôm dập gợn 1.8 micron đặt trong lưới đồng đen và giá treo chống rung CNC.',
    mediaType: 'photo',
    imageSrc: macroRibbonMicImg,
    imageAlt: 'Micro ruy-băng lưới đồng đen lắp trong giá treo chống rung kim loại phay chính xác',
    aspectClass: 'aspect-[3/4]',
    specs: [
      { label: 'THD+N @ 132 dB SPL', value: '< 0.12%' },
      { label: 'Dải động', value: '119 dB' },
      { label: 'Trở kháng ra', value: '270 Ω cân bằng' },
      { label: 'Hướng thu', value: 'Hình số 8 đối xứng' },
      { label: 'Số hiệu xưởng', value: 'VAL-MIC-014' },
    ],
    circuitNotes: [
      'Lưới đồng hai lớp dệt thưa hạn chế cộng hưởng buồng đầu và giữ đáp tuyến dải cao mượt.',
      'Nam châm neodymium bố trí hở luồng khí giúp giảm hiện tượng méo cận âm ở cự ly gần.',
    ],
    pairingNotes: [
      'Thu trực tiếp đàn guitar thùng, kèn đồng và trống phòng cho các album thu sống analog.',
      'Kết hợp trực tiếp cùng VA-300B với độ lợi sạch 62 dB.',
    ],
  },
];

export const SIGNAL_STAGES: SignalStage[] = [
  {
    index: 0,
    code: 'TẦNG 01',
    title: 'Tiền khuếch đại đèn',
    subtitle: 'Định hình mật độ âm sắc & hài bậc 2',
    detail:
      'Tín hiệu đi qua biến áp vào cân bằng rồi vào cặp bóng 300B phân cực Lớp A, mở rộng chiều sâu trường âm mà không nén gắt đỉnh xung.',
    metricLabel: 'Độ lợi sạch',
    metricValue: '+14.0 dBu',
    hardwareTag: 'VA-300B · Triode Lớp A',
  },
  {
    index: 1,
    code: 'TẦNG 02',
    title: 'Cân chỉnh EQ thụ động',
    subtitle: 'Ổn định pha tần số bằng cuộn cảm lõi permalloy',
    detail:
      'Mạch lọc RLC bước nhảy 0.5 dB cho phép nâng trầm 60Hz và mở độ thoáng 12kHz đồng thời giữ lệch pha toàn dải dưới 3 độ.',
    metricLabel: 'Độ chính xác bước',
    metricValue: '±0.05 dB',
    hardwareTag: 'EQ-P2 · Bước gạt cơ khí',
  },
  {
    index: 2,
    code: 'TẦNG 03',
    title: 'Chuyển đổi DAC / Băng từ',
    subtitle: 'Cân chỉnh băng từ 1/4" & xuất chuẩn phát hành',
    detail:
      'Bản thu đi qua đầu từ Studer 15 ips để chốt độ kết dính analog trước khi chuyển đổi 24-bit/96kHz hoặc xuất master cắt đĩa Vinyl 180g.',
    metricLabel: 'Chuẩn đầu ra',
    metricValue: '15 ips · 96kHz',
    hardwareTag: 'TX-600 · Đầu băng 1/4"',
  },
];

export const SESSION_PACKAGES: SessionPackage[] = [
  {
    id: 'mastering-single',
    name: 'Mastering Single',
    category: 'mastering',
    durationNote: '1 bản thu · Thời lượng tối đa 6 phút',
    signalPathNote: 'Đèn Lớp A + EQ thụ động · Xuất 24-bit/96kHz & Streaming',
    availabilityLabel: 'Còn lịch tuần này',
    availabilityTone: 'open',
    priceVnd: 2400000,
    defaultFormat: 'hires-24-96',
    deliverables: ['Master WAV 24-bit/96kHz', 'Bản tối ưu streaming -14 LUFS', '2 lượt tinh chỉnh miễn phí'],
  },
  {
    id: 'mastering-album',
    name: 'Mastering Album 10 bài',
    category: 'mastering',
    durationNote: '8–12 bản thu · Cân chỉnh liền mạch toàn đĩa',
    signalPathNote: 'Chuỗi analog toàn phần + Cân chỉnh băng từ 1/4" + DDP',
    availabilityLabel: 'Đặt trước 5 ngày',
    availabilityTone: 'scheduled',
    priceVnd: 18500000,
    defaultFormat: 'tape-quarter',
    deliverables: ['Bộ master Hi-Res + DDP CD', 'Bản băng từ 1/4" lưu trữ', '1 buổi nghe duyệt tại phòng R-02'],
  },
  {
    id: 'lacquer-cut',
    name: 'Cắt đĩa thử Lacquer',
    category: 'craft',
    durationNote: 'Đĩa mẫu 12 inch · 33⅓ hoặc 45 RPM',
    signalPathNote: 'Tối ưu rãnh cắt RIAA · Kiểm tra ổn định pha tần số vùng trầm',
    availabilityLabel: 'Kín lịch tháng 12',
    availabilityTone: 'full',
    priceVnd: 6800000,
    defaultFormat: 'vinyl-180g',
    deliverables: ['1 đĩa thử Reference Lacquer', 'Báo cáo biên độ rãnh cắt', 'Bản master pre-cutting 24-bit/96kHz'],
  },
  {
    id: 'tube-calibration',
    name: 'Hiệu chuẩn Đèn Lớp A & Biến áp',
    category: 'craft',
    durationNote: 'Bảo dưỡng thiết bị phòng thu · 48 giờ tại xưởng',
    signalPathNote: 'Đo kiểm THD+N, cân cặp bóng triode và hiệu chỉnh thiên áp',
    availabilityLabel: 'Đặt trước 5 ngày',
    availabilityTone: 'scheduled',
    priceVnd: 3200000,
    defaultFormat: 'hires-24-96',
    deliverables: ['Biên bản đo đáp tuyến & THD+N', 'Cân chỉnh bias theo cặp bóng', 'Vệ sinh tiếp điểm mạ vàng'],
  },
];

export const STUDIO_CONTACT = {
  phone: '+84 236 389 4120',
  email: 'booking@vangamlab.vn',
  address: '48 Bạch Đằng, Hải Châu, Đà Nẵng',
  bookingCode: 'VAL-2026-CL0A',
  hanoiBranch: '19 Tràng Thi, Hoàn Kiếm, Hà Nội',
  hours: 'Thứ 2 – Thứ 7 · 09:00 – 20:00',
};
