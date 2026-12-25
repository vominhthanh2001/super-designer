import macroTubesImg from '../assets/macro-tubes.jpg';
import macroRibbonMicImg from '../assets/macro-ribbon-mic.jpg';

export type MasteringFormatId = 'hires-24-96' | 'vinyl-180g' | 'tape-quarter';
export type MasteringModeId = 'tube-class-a' | 'studio-neutral' | 'tape-comp';
export type StudioBranchId = 'all' | 'danang' | 'hanoi';

export interface MasteringFormat {
  id: MasteringFormatId;
  label: string;
  shortLabel: string;
  spec: string;
  humanAudienceHint: string;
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
  sensorySummary: string;
  craftNote: string;
}

export interface HardwareSpec {
  label: string;
  value: string;
  humanMeaning: string;
}

export interface HardwareItem {
  id: string;
  code: string;
  name: string;
  category: string;
  branchTag: string;
  sensoryHook: string;
  signatureFact: string;
  listeningOutcome: string;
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
  sensoryEffect: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
  metricMeaning: string;
  hardwareTag: string;
}

export type AvailabilityTone = 'open' | 'scheduled' | 'full';
export type PackageCategory = 'recording' | 'mastering' | 'craft';

export interface SessionPackage {
  id: string;
  name: string;
  category: PackageCategory;
  branches: ('danang' | 'hanoi')[];
  branchLabel: string;
  durationNote: string;
  outcomeNote: string;
  signalPathNote: string;
  availabilityLabel: string;
  availabilityTone: AvailabilityTone;
  priceVnd: number;
  defaultFormat: MasteringFormatId;
  deliverables: string[];
}

export interface StudioBranch {
  id: 'danang' | 'hanoi';
  city: string;
  roomName: string;
  address: string;
  specialty: string;
  acousticHighlight: string;
  hours: string;
  defaultRoomOption: string;
}

export const MASTERING_FORMATS: MasteringFormat[] = [
  {
    id: 'hires-24-96',
    label: 'Phát hành số & Hi-Res',
    shortLabel: 'Hi-Res 24/96',
    spec: 'Spotify · Apple Digital Masters · 24-bit/96kHz',
    humanAudienceHint: 'phát hành Spotify & Apple Music',
    targetLufs: -14.0,
    subContourDb: 0.0,
    airRollDb: 0.3,
    headroomDb: -1.0,
  },
  {
    id: 'vinyl-180g',
    label: 'Đĩa than Vinyl 180g',
    shortLabel: 'Vinyl 180g',
    spec: 'Chuẩn RIAA · Cắt thử Lacquer 33⅓ RPM',
    humanAudienceHint: 'cắt đĩa than Vinyl 180g',
    targetLufs: -12.5,
    subContourDb: -1.4,
    airRollDb: -0.9,
    headroomDb: -1.5,
  },
  {
    id: 'tape-quarter',
    label: 'Băng từ 1/4"',
    shortLabel: 'Băng từ 1/4"',
    spec: '15 ips NAB · Băng SM900 cân chỉnh thủ công',
    humanAudienceHint: 'lưu trữ băng từ analog 1/4"',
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
    sensorySummary: 'Giọng hát và nhạc cụ mộc dày ấm hơn, dải cao dịu tai và thoáng chiều sâu.',
    craftNote: 'Bóng 300B phân cực đơn không hồi tiếp âm · hài bậc 2 tự nhiên',
  },
  {
    id: 'studio-neutral',
    label: 'Trung tính',
    harmonicThd: 0.04,
    phaseCorr: 0.99,
    lowWarmthDb: 0.0,
    midPresenceDb: 0.0,
    highShelfDb: 0.0,
    sensorySummary: 'Giữ nguyên độ trong trẻo và khoảng thở của bản phối gốc, không thêm màu âm.',
    craftNote: 'Đường dẫn biến áp cân bằng trực tiếp · giữ trọn dải động gốc',
  },
  {
    id: 'tape-comp',
    label: 'Nén băng từ',
    harmonicThd: 0.36,
    phaseCorr: 0.91,
    lowWarmthDb: 1.5,
    midPresenceDb: -0.3,
    highShelfDb: -0.7,
    sensorySummary: 'Gom chặt trống và bass thành một khối chắc tay, bo tròn các đỉnh gắt.',
    craftNote: 'Bão hòa đầu từ 15 ips mềm ở đỉnh xung · độ gắn kết cao',
  },
];

export const HARDWARE_ITEMS: HardwareItem[] = [
  {
    id: 'va-300b',
    code: 'VA-300B',
    name: 'Tiền khuếch đại đèn Lớp A',
    category: 'Khuếch đại đầu vào',
    branchTag: 'Đà Nẵng & Hà Nội',
    sensoryHook: 'Giọng hát và guitar thùng dày ấm tự nhiên, giữ trọn hơi thở mà không chói gắt.',
    signatureFact: 'Hài ấm 0.18% · Dải động 116 dB',
    listeningOutcome:
      'Phù hợp cho ca sĩ và ban nhạc acoustic muốn bản thu có chiều sâu gần gũi như đang nghe trực tiếp trong phòng gỗ, không bị khô cứng như mạch bán dẫn thông thường.',
    mediaType: 'photo',
    imageSrc: macroTubesImg,
    imageAlt: 'Ba bóng đèn điện tử Lớp A phát ánh hổ phách ấm trên khung nhôm phay tối màu',
    aspectClass: 'aspect-[3/4]',
    specs: [
      {
        label: 'Méo hài đèn (THD+N)',
        value: '0.18% @ +4 dBu',
        humanMeaning: 'Hài bậc 2 dịu tai giúp trung trầm tròn và êm hơn',
      },
      {
        label: 'Dải động đo được',
        value: '116 dB (A-weighted)',
        humanMeaning: 'Nền âm cực tĩnh, rõ từng tiếng lấy hơi nhẹ nhất',
      },
      {
        label: 'Trở kháng vào / ra',
        value: '10 kΩ / 600 Ω cân bằng',
        humanMeaning: 'Phối ghép ổn định với mọi micro tụ và ruy-băng',
      },
      {
        label: 'Đáp tuyến tần số',
        value: '14 Hz – 48 kHz (±0.3 dB)',
        humanMeaning: 'Độ mở tự nhiên từ trầm sâu đến hơi thở dải cao',
      },
      {
        label: 'Số hiệu chế tác',
        value: 'VAL-PRE-042',
        humanMeaning: 'Lắp tay điểm-tới-điểm tại xưởng Đà Nẵng',
      },
    ],
    circuitNotes: [
      'Nguồn đốt tim ổn áp tuyến tính độc lập cho từng kênh trái/phải, triệt hoàn toàn nền ù 50Hz.',
      'Đi dây điểm-tới-điểm bằng đồng mạ bạc OCC, không dùng tụ nối tầng điện phân trên đường tiếng.',
    ],
    pairingNotes: [
      'Rất hợp giọng hát trữ tình, indie acoustic, bộ dây và jazz trio cần độ đầy ở vùng trung trầm.',
      'Kỹ sư luôn làm nóng bóng 18 phút trước khi bắt đầu thu hoặc cắt đĩa thử.',
    ],
  },
  {
    id: 'tx-600',
    code: 'TX-600',
    name: 'Mạch cân bằng biến áp',
    category: 'Cách ly & giữ pha trầm',
    branchTag: 'Đà Nẵng & Hà Nội',
    sensoryHook: 'Giữ dải trầm chắc gọn và tách lớp nhạc cụ rõ nét ngay cả khi mở lớn.',
    signatureFact: 'Lõi permalloy 80% · Dải động 124 dB',
    listeningOutcome:
      'Loại bỏ cảm giác ồn nền điện tử khi chuyển đổi từ máy tính sang bàn analog, giúp tiếng bass đứng vững giữa khung âm thay vì bị rỗng hay mờ khi phát trên loa lớn.',
    mediaType: 'schematic-transformer',
    imageAlt: 'Sơ đồ kỹ thuật mạch cân bằng biến áp TX-600 với lõi permalloy và điểm tiếp đất hình sao',
    aspectClass: 'aspect-[3/2]',
    specs: [
      {
        label: 'Độ sạch vùng trầm (20 Hz)',
        value: '0.032% (+18 dBu)',
        humanMeaning: 'Bass sâu xuống sát 20 Hz vẫn gọn, không vỡ tiếng',
      },
      {
        label: 'Dải động tuyến tính',
        value: '124 dB',
        humanMeaning: 'Chịu được cao trào mạnh của dàn nhạc mà không nghẹt',
      },
      {
        label: 'Tỷ lệ biến áp',
        value: '600 Ω : 600 Ω (1:1)',
        humanMeaning: 'Truyền tải trọn năng lượng tín hiệu giữa các tầng',
      },
      {
        label: 'Độ tách kênh trái/phải',
        value: '-98 dB @ 10 kHz',
        humanMeaning: 'Âm hình stereo rộng và rõ vị trí từng nhạc cụ',
      },
      {
        label: 'Mã linh kiện xưởng',
        value: 'TX-PERM-600B',
        humanMeaning: 'Quấn đối xứng hai lớp chống nhiễu từ trường',
      },
    ],
    circuitNotes: [
      'Cách ly điện hoàn toàn giữa khối chuyển đổi số và tầng đèn analog, triệt vòng lặp đất gây rè.',
      'Vỏ chụp hợp kim mu-metal hai lớp chặn nhiễu từ trường rò từ biến áp nguồn.',
    ],
    pairingNotes: [
      'Giữ ổn định pha tần số dưới 35Hz — điều kiện bắt buộc cho bản master cắt đĩa Vinyl 180g.',
      'Có công tắc gạt A/B tức thời để nghệ sĩ nghe so sánh trực tiếp với đường tiếng trung tính.',
    ],
  },
  {
    id: 'room-r02',
    code: 'R-02',
    name: 'Buồng tiêu âm gỗ tuyết tùng',
    category: 'Phòng nghe kiểm âm',
    branchTag: '48 Bạch Đằng · Đà Nẵng',
    sensoryHook: 'Nghe chuẩn từng chi tiết nhỏ mà không mệt tai hay bị dội vang giả.',
    signatureFact: 'Độ vang 0.24s · Nền ồn NC-14',
    listeningOutcome:
      'Không gian kiểm âm cân bằng giúp ca sĩ và nhà sản xuất chốt bản master tự tin chỉ sau một buổi nghe duyệt — nghe chuẩn tại phòng R-02 thì phát ra tai nghe, xe hơi hay sân khấu đều đều tiếng.',
    mediaType: 'schematic-room',
    imageAlt: 'Mặt cắt âm học buồng nghe R-02 với tường tán âm gỗ tuyết tùng và góc loa đồng trục',
    aspectClass: 'aspect-[3/2]',
    specs: [
      {
        label: 'Thời gian vang (RT60)',
        value: '0.24 giây',
        humanMeaning: 'Tiếng gọn sạch, không ù trầm hay dội vang giả',
      },
      {
        label: 'Độ phẳng tại ghế nghe',
        value: '±1.6 dB',
        humanMeaning: 'Nghe đúng cân bằng thật của bản phối, không nịnh bass',
      },
      {
        label: 'Độ tĩnh nền phòng',
        value: 'NC-14 (18.5 dBA)',
        humanMeaning: 'Yên tĩnh hơn thư viện lúc nửa đêm, nghe rõ từng đuôi reverb',
      },
      {
        label: 'Bố trí loa kiểm âm',
        value: '2.45 m tam giác đều',
        humanMeaning: 'Âm hình cân đối cho cả kỹ sư lẫn nghệ sĩ ngồi cạnh',
      },
      {
        label: 'Vị trí phòng thu',
        value: 'Đà Nẵng · Phòng R-02',
        humanMeaning: 'Tương đồng tiêu chuẩn đo với Phòng B tại Hà Nội',
      },
    ],
    circuitNotes: [
      'Tường tán âm gỗ tuyết tùng đỏ tính theo dãy số nguyên tố giữ độ mở tự nhiên ở dải cao.',
      'Sàn nổi giảm chấn cao su tách rời hoàn toàn rung động giao thông dưới 18Hz.',
    ],
    pairingNotes: [
      'Nghệ sĩ có thể ngồi nghe duyệt trực tiếp cùng kỹ sư và so sánh A/B ngay trên bàn điều khiển.',
      'Đo hiệu chuẩn định kỳ mỗi quý bằng micro đo trường tự do để đảm bảo đồng nhất hai miền.',
    ],
  },
  {
    id: 'rb-14',
    code: 'RB-14',
    name: 'Micro ruy-băng lưới đồng',
    category: 'Thu giọng & nhạc cụ mộc',
    branchTag: 'Đà Nẵng & Hà Nội',
    sensoryHook: 'Ghi lại giọng hát và guitar mộc mượt như tai người nghe trực tiếp.',
    signatureFact: 'Màng nhôm 1.8µm · Hướng thu số 8',
    listeningOutcome:
      'Khác với micro tụ đôi khi làm gắt âm gió "s/ch", micro ruy-băng RB-14 bắt trọn sắc thái tình cảm của giọng hát, kèn đồng và trống phòng với độ tự nhiên rất dễ hòa vào bản phối.',
    mediaType: 'photo',
    imageSrc: macroRibbonMicImg,
    imageAlt: 'Micro ruy-băng lưới đồng đen lắp trong giá treo chống rung kim loại phay chính xác',
    aspectClass: 'aspect-[3/4]',
    specs: [
      {
        label: 'Chịu áp suất âm cực đại',
        value: '132 dB SPL (< 0.12% THD)',
        humanMeaning: 'Đặt sát kèn đồng hay ampli guitar vẫn sạch, không bể tiếng',
      },
      {
        label: 'Dải động thu nhận',
        value: '119 dB',
        humanMeaning: 'Giữ nguyên từ đoạn hát thì thầm đến điệp khúc cao trào',
      },
      {
        label: 'Trở kháng đầu ra',
        value: '270 Ω cân bằng',
        humanMeaning: 'Ghép trực tiếp cùng tiền khuếch đại VA-300B không suy hao',
      },
      {
        label: 'Hướng thu âm',
        value: 'Hình số 8 đối xứng',
        humanMeaning: 'Thu song ca đối diện hoặc loại bỏ tiếng vọng hai bên cực tốt',
      },
      {
        label: 'Số hiệu xưởng',
        value: 'VAL-MIC-014',
        humanMeaning: 'Giá treo chống rung phay CNC giảm chấn sàn phòng thu',
      },
    ],
    circuitNotes: [
      'Lưới đồng hai lớp dệt thưa hạn chế cộng hưởng đầu micro và giữ dải cao mềm mượt.',
      'Bố trí nam châm neodymium hở luồng khí giúp giảm hiện tượng ù cận âm khi ca sĩ hát gần.',
    ],
    pairingNotes: [
      'Lựa chọn chủ lực cho các phiên thu giọng hát acoustic, guitar thùng, violin và kèn đồng.',
      'Ghép trực tiếp với tầng VA-300B đạt độ lợi sạch 62 dB không cần tăng gain số.',
    ],
  },
];

export const SIGNAL_STAGES: SignalStage[] = [
  {
    index: 0,
    code: 'TẦNG 01',
    title: 'Tiền khuếch đại đèn Lớp A',
    sensoryEffect: 'Làm dày giọng hát & mở chiều sâu sân khấu',
    detail:
      'Bản phối đi qua biến áp cân bằng vào cặp bóng 300B phân cực Lớp A, bổ sung độ ấm hài bậc 2 để giọng hát đứng gần người nghe hơn mà vẫn giữ trọn lực đánh tự nhiên.',
    metricLabel: 'Độ lợi sạch',
    metricValue: '+14.0 dBu',
    metricMeaning: 'Đủ dư địa cho đoạn cao trào không nén gắt',
    hardwareTag: 'VA-300B · Triode Lớp A',
  },
  {
    index: 1,
    code: 'TẦNG 02',
    title: 'Cân chỉnh EQ thụ động',
    sensoryEffect: 'Tách lớp nhạc cụ gọn gàng, sáng thoáng dịu tai',
    detail:
      'Mạch lọc cuộn cảm lõi permalloy bước gạt 0.5 dB giúp nâng trầm 60Hz chắc tay và mở độ thoáng 12kHz đồng đều hai kênh, không gây cảm giác gắt hay lệch pha.',
    metricLabel: 'Độ chính xác bước',
    metricValue: '±0.05 dB',
    metricMeaning: 'Cân bằng trái/phải tuyệt đối, lệch pha dưới 2.8°',
    hardwareTag: 'EQ-P2 · Bước gạt cơ khí',
  },
  {
    index: 2,
    code: 'TẦNG 03',
    title: 'Băng từ 1/4" & Xuất Master',
    sensoryEffect: 'Gắn kết toàn bản phối, sẵn sàng phát hành',
    detail:
      'Tín hiệu đi qua đầu băng từ Studer 15 ips để gom chặt các lớp âm thanh trước khi chuyển đổi 24-bit/96kHz cho Spotify, Apple Music hoặc chuẩn cắt đĩa Vinyl 180g.',
    metricLabel: 'Chuẩn xuất bản',
    metricValue: '15 ips · 96kHz',
    metricMeaning: 'Đồng nhất từ tai nghe cá nhân đến đĩa than vật lý',
    hardwareTag: 'TX-600 · Đầu băng 1/4"',
  },
];

export const STUDIO_BRANCHES: StudioBranch[] = [
  {
    id: 'danang',
    city: 'Đà Nẵng',
    roomName: 'Phòng R-02 & Xưởng chế tác',
    address: '48 Bạch Đằng, Hải Châu, Đà Nẵng',
    specialty: 'Thu âm mộc · Mastering toàn phần · Cắt đĩa thử Lacquer · Hiệu chuẩn thiết bị đèn',
    acousticHighlight: 'Buồng gỗ tuyết tùng RT60 0.24s · Nền ồn NC-14',
    hours: 'Thứ 2 – Thứ 7 · 09:00 – 20:00',
    defaultRoomOption: 'danang-r02',
  },
  {
    id: 'hanoi',
    city: 'Hà Nội',
    roomName: 'Phòng nghe B · Hoàn Kiếm',
    address: '19 Tràng Thi, Hoàn Kiếm, Hà Nội',
    specialty: 'Thu giọng hát & nhạc cụ mộc · Mastering đèn Lớp A · Nghe duyệt trực tiếp cùng kỹ sư',
    acousticHighlight: 'Chuỗi đèn VA-300B & băng từ 1/4" đồng nhất chuẩn Đà Nẵng',
    hours: 'Thứ 2 – Thứ 7 · 09:30 – 20:30',
    defaultRoomOption: 'hanoi-b',
  },
];

export const SESSION_PACKAGES: SessionPackage[] = [
  {
    id: 'mastering-single',
    name: 'Mastering Single',
    category: 'mastering',
    branches: ['danang', 'hanoi'],
    branchLabel: 'Đà Nẵng & Hà Nội',
    durationNote: '1 bản thu · Tối đa 6 phút · Bàn giao trong 48 giờ',
    outcomeNote: 'Giọng hát nổi rõ, âm lượng đều chuẩn Spotify & Apple Music',
    signalPathNote: 'Đèn Lớp A VA-300B + EQ thụ động · Xuất 24-bit/96kHz & Streaming',
    availabilityLabel: 'Còn lịch tuần này',
    availabilityTone: 'open',
    priceVnd: 2400000,
    defaultFormat: 'hires-24-96',
    deliverables: [
      'Bản Master WAV 24-bit/96kHz gốc phòng thu',
      'Bản tối ưu riêng cho Spotify & Apple Digital Masters (-14 LUFS)',
      '2 lượt tinh chỉnh miễn phí theo phản hồi của nghệ sĩ',
    ],
  },
  {
    id: 'analog-vocal-session',
    name: 'Thu âm Giọng hát & Nhạc cụ Mộc',
    category: 'recording',
    branches: ['danang', 'hanoi'],
    branchLabel: 'Đà Nẵng & Hà Nội',
    durationNote: 'Ca thu 4 giờ · Kèm kỹ sư thu âm & phòng tiêu âm',
    outcomeNote: 'Bắt trọn cảm xúc hát sống qua micro ruy-băng & đèn Lớp A',
    signalPathNote: 'Micro RB-14 + Tiền khuếch đại VA-300B + Chuyển đổi 96kHz',
    availabilityLabel: 'Còn lịch tuần này',
    availabilityTone: 'open',
    priceVnd: 3600000,
    defaultFormat: 'hires-24-96',
    deliverables: [
      '4 giờ thu âm trọn gói cùng kỹ sư tại phòng R-02 hoặc Phòng B',
      'Toàn bộ track gốc 24-bit/96kHz đã chọn lọc take sạch',
      '1 bản nghe nháp (rough mix) gửi ngay cuối buổi thu',
    ],
  },
  {
    id: 'mastering-album',
    name: 'Mastering Album 8–12 bài',
    category: 'mastering',
    branches: ['danang', 'hanoi'],
    branchLabel: 'Đà Nẵng & Hà Nội',
    durationNote: '8–12 bản thu · Đồng bộ âm sắc liền mạch cả album',
    outcomeNote: 'Mạch cảm xúc và độ lớn đồng nhất từ bài mở đầu đến bài cuối',
    signalPathNote: 'Chuỗi analog toàn phần + Băng từ 1/4" 15 ips + Master DDP CD',
    availabilityLabel: 'Đặt trước 5 ngày',
    availabilityTone: 'scheduled',
    priceVnd: 18500000,
    defaultFormat: 'tape-quarter',
    deliverables: [
      'Bộ Master Hi-Res 24/96 + bản Streaming + tệp DDP in CD',
      '1 cuộn băng từ 1/4" lưu trữ bản thu hoàn chỉnh',
      '1 buổi nghe duyệt trực tiếp cùng kỹ sư tại Đà Nẵng hoặc Hà Nội',
    ],
  },
  {
    id: 'lacquer-cut',
    name: 'Cắt đĩa thử Lacquer 12"',
    category: 'craft',
    branches: ['danang'],
    branchLabel: 'Xưởng Đà Nẵng',
    durationNote: 'Đĩa mẫu 12 inch · 33⅓ hoặc 45 RPM',
    outcomeNote: 'Kiểm chứng âm thanh đĩa than thực tế trước khi gửi nhà máy ép đĩa',
    signalPathNote: 'Cân chỉnh đường cong RIAA + Giữ pha trầm chuẩn rãnh cắt',
    availabilityLabel: 'Kín lịch tháng này',
    availabilityTone: 'full',
    priceVnd: 6800000,
    defaultFormat: 'vinyl-180g',
    deliverables: [
      '1 đĩa mẫu Reference Lacquer 12 inch kiểm tra trực tiếp trên mâm than',
      'Biên bản đo biên độ rãnh cắt và độ ổn định pha trầm',
      'Bản Master pre-cutting 24-bit/96kHz sẵn sàng gửi xưởng ép',
    ],
  },
  {
    id: 'tube-calibration',
    name: 'Hiệu chuẩn Đèn Lớp A & Biến áp',
    category: 'craft',
    branches: ['danang'],
    branchLabel: 'Xưởng Đà Nẵng',
    durationNote: 'Bảo dưỡng thiết bị phòng thu · 48 giờ tại xưởng',
    outcomeNote: 'Khôi phục độ tĩnh nền âm và sự cân bằng hai kênh cho thiết bị đèn',
    signalPathNote: 'Đo kiểm THD+N, ghép cặp bóng triode và hiệu chỉnh thiên áp',
    availabilityLabel: 'Đặt trước 5 ngày',
    availabilityTone: 'scheduled',
    priceVnd: 3200000,
    defaultFormat: 'hires-24-96',
    deliverables: [
      'Biên bản đo đáp tuyến tần số & méo hài trước/sau hiệu chuẩn',
      'Cân chỉnh dòng thiên áp theo cặp bóng đồng bộ trái/phải',
      'Vệ sinh toàn bộ chân đèn và tiếp điểm giắc cân bằng mạ vàng',
    ],
  },
];

export const STUDIO_CONTACT = {
  phone: '+84 236 389 4120',
  email: 'booking@vangamlab.vn',
  danangAddress: '48 Bạch Đằng, Hải Châu, Đà Nẵng',
  hanoiAddress: '19 Tràng Thi, Hoàn Kiếm, Hà Nội',
  hours: 'Thứ 2 – Thứ 7 · 09:00 – 20:00',
};
