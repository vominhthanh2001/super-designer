import plateConcrete from '../assets/plate-concrete.jpg';
import plateCourtyard from '../assets/plate-courtyard.jpg';
import plateRammedEarth from '../assets/plate-rammed-earth.jpg';

export type IssueId = 'so-14' | 'so-13' | 'so-12';
export type FontScaleMode = 'chuan' | 'rong';
export type MaterialCategory =
  | 'tat-ca'
  | 'khoang-dat'
  | 'be-tong'
  | 'go-ban-dia'
  | 'gom-mat-dung';

export interface JournalIssue {
  id: IssueId;
  code: string;
  selectLabel: string;
  seasonLabel: string;
  title: string;
  standfirst: string;
  authors: string;
  photography: string;
  surveyLocations: string;
  readMinutes: string;
  featuredChapterId: string;
  featuredChapterNote: string;
  citationText: string;
}

export interface ArchivalPlate {
  id: 'plate-01' | 'plate-02' | 'plate-03';
  number: string;
  src: string;
  aspect: '3/2' | '3/4';
  title: string;
  alt: string;
  subtitle: string;
  coordinates: string;
  architect: string;
  photographer: string;
  year: string;
  focalLength: string;
  lightOrientation: string;
  thermalSpec: string;
  surfaceNote: string;
}

export interface FootnoteEntry {
  id: '1' | '2' | '3';
  chapterId: string;
  anchorLabel: string;
  heading: string;
  body: string;
  sourceRef: string;
}

export interface MaterialRecord {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: Exclude<MaterialCategory, 'tat-ca'>;
  density: string;
  conductivity: string;
  origin: string;
  application: string;
  archivalNote: string;
  weatheringBehavior: string;
  fieldSample: string;
}

export interface ChapterNavItem {
  id: string;
  ordinal: string;
  title: string;
  shortTitle: string;
}

export const CHAPTER_NAV: ChapterNavItem[] = [
  {
    id: 'chuong-1',
    ordinal: '01',
    title: 'Đá ong Sơn Tây và trí nhớ nhiệt ẩm',
    shortTitle: 'Đá ong & nhiệt ẩm',
  },
  {
    id: 'chuong-2',
    ordinal: '02',
    title: 'Ánh sáng khe mái trong bê tông trần',
    shortTitle: 'Khe sáng bê tông',
  },
  {
    id: 'chuong-3',
    ordinal: '03',
    title: 'Tường trình đất nện vùng cao',
    shortTitle: 'Tường trình đất nện',
  },
  {
    id: 'ho-so-vat-lieu',
    ordinal: '04',
    title: 'Hồ sơ vật liệu & thông số kỹ thuật',
    shortTitle: 'Hồ sơ vật liệu',
  },
];

export const ISSUES: JournalIssue[] = [
  {
    id: 'so-14',
    code: 'SỐ 14',
    selectLabel: 'Số 14 · Đá Ong & Ánh Sáng',
    seasonLabel: 'SỐ 14 · MÙA ĐÔNG 2025 · CHUYÊN ĐỀ VẬT LIỆU BẢN ĐỊA',
    title: 'Không Gian, Đá Ong & Ánh Sáng',
    standfirst:
      'Khảo sát ba cấu trúc vật liệu giàu khối nhiệt tại miền Bắc Việt Nam: nơi tường đá ong xốp, vách bê tông ván khuôn và đất nện trình tường điều tiết ánh sáng mùa đông cùng độ ẩm gió mùa.',
    authors: 'KTS. Nguyễn Minh Quân · Lê Thảo Vy',
    photography: 'Trần Hữu Nghĩa · Vũ Đình An',
    surveyLocations: 'Sơn Tây · Hòa Lạc · Phó Bảng',
    readMinutes: '12 phút đọc',
    featuredChapterId: 'chuong-1',
    featuredChapterNote: 'Ấn bản chuyên đề đầy đủ gồm 3 chương tiểu luận và 4 hồ sơ vật liệu đối chiếu.',
    citationText:
      'Nguyễn, M. Q., & Lê, T. V. (2025). Không gian, đá ong và ánh sáng. Tạp chí Dáng Việt, (14), 18–41.',
  },
  {
    id: 'so-13',
    code: 'SỐ 13',
    selectLabel: 'Số 13 · Gỗ Lim & Mái Hiên',
    seasonLabel: 'SỐ 13 · MÙA THU 2025 · CHUYÊN ĐỀ CẤU TRÚC HIÊN GỖ',
    title: 'Gỗ Lim, Lam Nắng & Khoảng Đệm Mái Hiên',
    standfirst:
      'Trích lục chuyên đề số lưu trữ về hệ hiên gỗ lim tái sinh và tỷ lệ bóng đổ trung gian trước khi chuyển sang bộ khảo sát đá ong, bê tông trần và tường đất nện.',
    authors: 'KTS. Hoàng Gia Bảo · Lê Thảo Vy',
    photography: 'Trần Hữu Nghĩa',
    surveyLocations: 'Đường Lâm · Bắc Ninh · Thanh Hóa',
    readMinutes: '10 phút đọc',
    featuredChapterId: 'chuong-1',
    featuredChapterNote:
      'Chế độ lưu trữ Số 13 — đối chiếu cùng Chương I (hệ lam gỗ hiên sân trong) và Hồ sơ gỗ lim xanh tái sinh.',
    citationText:
      'Hoàng, G. B., & Lê, T. V. (2025). Gỗ lim, lam nắng và khoảng đệm mái hiên. Tạp chí Dáng Việt, (13), 10–33.',
  },
  {
    id: 'so-12',
    code: 'SỐ 12',
    selectLabel: 'Số 12 · Bê Tông Trần',
    seasonLabel: 'SỐ 12 · MÙA HẠ 2025 · CHUYÊN ĐỀ KHỐI ĐÚC TẠI CHỖ',
    title: 'Bê Tông Trần & Kỷ Luật Ván Khuôn Mộc',
    standfirst:
      'Chuyên khảo về bề mặt bê tông không tô trát dưới khí hậu nhiệt đới ẩm, cách khe sáng thiên đỉnh cắt dọc không gian trưng bày và độ lão hóa ổn định theo mùa mưa.',
    authors: 'KTS. Lê Thảo Vy · Đặng Quốc Hưng',
    photography: 'Trần Hữu Nghĩa',
    surveyLocations: 'Hòa Lạc · Quảng Ninh · Huế',
    readMinutes: '11 phút đọc',
    featuredChapterId: 'chuong-2',
    featuredChapterNote:
      'Chế độ lưu trữ Số 12 — trọng tâm khảo cứu tại Chương II (khe sáng bê tông trần) và Mặt cắt kết cấu 1:50.',
    citationText:
      'Lê, T. V., & Đặng, Q. H. (2025). Bê tông trần và kỷ luật ván khuôn mộc. Tạp chí Dáng Việt, (12), 22–47.',
  },
];

export const PLATES: ArchivalPlate[] = [
  {
    id: 'plate-01',
    number: 'Bản ảnh 01',
    src: plateCourtyard,
    aspect: '3/2',
    title: 'Nhà sân trong đá ong Sơn Tây',
    alt: 'Sân trong nhà kiến trúc Việt xây bằng tường đá ong nâu đỏ, hệ cửa lam gỗ lim và hồ nước phản chiếu dưới bầu trời dịu sáng',
    subtitle: 'Tường đá ong xẻ tay, hành lang hiên gỗ lim và mặt nước đối lưu nhiệt.',
    coordinates: '21°08′B 105°27′Đ',
    architect: 'KTS. Nguyễn Minh Quân & Xưởng Địa Phương',
    photographer: 'Trần Hữu Nghĩa',
    year: '2024',
    focalLength: '35 mm Tilt-Shift · f/8 · ISO 100',
    lightOrientation: 'Bắc — Đông Bắc · 09:40 · Mây khuếch tán đều',
    thermalSpec: 'Độ dày tường 420 mm · Trễ pha nhiệt 10,5 giờ · Độ ẩm cân bằng 58–64%',
    surfaceNote:
      'Đá ong khai thác tại tầng sâu 3,5 m ở Thạch Thất, cắt viên 400 × 200 × 150 mm, mạch vữa vôi cát thụt 8 mm để giữ bóng rãnh tự nhiên.',
  },
  {
    id: 'plate-02',
    number: 'Bản ảnh 02',
    src: plateConcrete,
    aspect: '3/4',
    title: 'Phòng trưng bày bê tông ván khuôn Hòa Lạc',
    alt: 'Không gian trưng bày bằng bê tông đổ tại chỗ in vân ván gỗ ngang với vệt ánh sáng tự nhiên xiên từ khe mái hẹp xuống sàn đá bazan tối màu',
    subtitle: 'Khe sáng thiên đỉnh hẹp dọc vách bê tông in vân gỗ thông bào nhám.',
    coordinates: '21°00′B 105°31′Đ',
    architect: 'KTS. Lê Thảo Vy & Xưởng Tĩnh',
    photographer: 'Trần Hữu Nghĩa',
    year: '2025',
    focalLength: '28 mm · f/11 · ISO 200',
    lightOrientation: 'Khe mái hướng Đông Nam · 10:15 · Góc chiếu 28° mùa đông',
    thermalSpec: 'Vách kết cấu 320 mm · Khối lượng riêng 2.420 kg/m³ · Độ dẫn nhiệt 1,65 W/m·K',
    surfaceNote:
      'Ván khuôn gỗ thông rộng 115 mm xếp ngang đều nhịp, lỗ ty giằng chia mô-đun 600 × 1.200 mm để trần không bả matit; sàn lát đá bazan khò nhám chống lóa.',
  },
  {
    id: 'plate-03',
    number: 'Bản ảnh 03',
    src: plateRammedEarth,
    aspect: '3/4',
    title: 'Tường trình đất nện Phó Bảng',
    alt: 'Cận cảnh bức tường trình đất nện nhiều tầng màu đất son và cát vàng cùng ô cửa sổ khung gỗ tối màu đặt lùi sâu vào bề dày tường',
    subtitle: 'Các lớp đầm đất thủ công dày 120 mm ôm trọn hốc cửa khung gỗ lùi sâu.',
    coordinates: '23°16′B 105°11′Đ',
    architect: 'KTS. Phạm Quang Khải & Thợ Trình Tường Bản Địa',
    photographer: 'Vũ Đình An',
    year: '2024',
    focalLength: '50 mm · f/5.6 · ISO 160',
    lightOrientation: 'Tây Bắc khuếch tán · 15:20 · Ánh sáng dịu sau mưa phùn',
    thermalSpec: 'Bề dày tường 500 mm · Độ dẫn nhiệt 0,88 W/m·K · Chênh nhiệt ngày đêm giảm 7,4 °C',
    surfaceNote:
      'Cấp phối đất thịt địa phương pha sạn đá vôi phong hóa, đầm tay theo từng lượt khuôn gỗ cao 120 mm; khung cửa gỗ dầu xử lý sáp ong thụt âm 240 mm tránh hắt mưa.',
  },
];

export const FOOTNOTES: FootnoteEntry[] = [
  {
    id: '1',
    chapterId: 'chuong-1',
    anchorLabel: '[1]',
    heading: 'Trễ pha nhiệt của đá ong Thạch Thất',
    body: 'Chuỗi đo cảm biến đặt tại công trình Đường Lâm (tháng 11/2024 – 01/2025) ghi nhận bức tường đá ong dày 420 mm làm chậm đỉnh bức xạ mặt trời 10,5 giờ và giảm biên độ dao động nhiệt trong phòng xuống dưới 2,6 °C.',
    sourceRef: 'Nhật ký đo đạc khí hậu Dáng Việt · Mẫu ĐO-24B.',
  },
  {
    id: '2',
    chapterId: 'chuong-2',
    anchorLabel: '[2]',
    heading: 'Hệ số phản xạ & kỷ luật lỗ ty giằng',
    body: 'Bề mặt bê tông mộc sử dụng cốt liệu cát vàng sông Đà đạt độ phản xạ ánh sáng (LRV) khoảng 34, đủ để giữ vệt sáng khe mái rõ ranh giới mà không gây chói gắt trên trục nhìn ngang tầm mắt.',
    sourceRef: 'Ghi chép ánh sáng xưởng Tĩnh · Trắc đạc ngày Đông chí.',
  },
  {
    id: '3',
    chapterId: 'chuong-3',
    anchorLabel: '[3]',
    heading: 'Cấp phối đất trình không phụ gia xi măng',
    body: 'Tỷ lệ trộn thực địa tại Phó Bảng gồm 62% đất thịt pha cát, 24% sạn đá phong hóa cỡ 3–12 mm và 14% sét dẻo tự nhiên, đầm ở độ ẩm tối ưu 11% nhằm giữ khả năng “thở” ẩm suốt mùa nồm.',
    sourceRef: 'Phỏng vấn nghệ nhân Vàng Mí Sính · Xã Phó Bảng, 2024.',
  },
];

export const MATERIALS: MaterialRecord[] = [
  {
    id: 'vl-01',
    code: 'VL-01',
    name: 'Đá ong tự nhiên',
    subtitle: 'Laterite nguyên khối xẻ tay',
    category: 'khoang-dat',
    density: '1.850 kg/m³',
    conductivity: '0,72 W/m·K',
    origin: 'Sơn Tây · Thạch Thất',
    application: 'Tường bao chịu lực 400 mm, bậc thềm sân đối lưu',
    archivalNote:
      'Mạng lưới lỗ rỗng mao dẫn giàu ô-xít sắt giúp đá ong hấp phụ ẩm khi trời nồm và giải phóng hơi mát khi gió khô thổi qua sân trong.',
    weatheringBehavior: 'Cứng hóa dần khi tiếp xúc không khí; rêu mỏng bám ở chân tường ẩm sau 3–4 mùa mưa.',
    fieldSample: 'Mẫu lưu trữ ĐO-24B · Độ hút nước khối lượng 11,4%.',
  },
  {
    id: 'vl-02',
    code: 'VL-02',
    name: 'Bê tông ván khuôn',
    subtitle: 'Ván gỗ thông bào nhám 115 mm',
    category: 'be-tong',
    density: '2.420 kg/m³',
    conductivity: '1,65 W/m·K',
    origin: 'Trộn tại chỗ · Cốt liệu sông Đà',
    application: 'Vách trưng bày monolithic, mái đua khe sáng thiên đỉnh',
    archivalNote:
      'Độ nhám thớ gỗ in ngược vào lớp hồ xi măng giúp tán xạ nguồn sáng xiên và làm dịu cảm giác lạnh khối của tường bê tông cao 6,4 m.',
    weatheringBehavior: 'Giữ màu xám ấm ổn định trong nội thất; phủ silane thấm sâu tại các mép máng xối ngoài trời.',
    fieldSample: 'Mẫu lưu trữ BT-25A · Mác B30, tỷ lệ nước/xi măng 0,44.',
  },
  {
    id: 'vl-03',
    code: 'VL-03',
    name: 'Đất nện trình tường',
    subtitle: 'Đất thịt pha sạn đầm tay 120 mm/lớp',
    category: 'khoang-dat',
    density: '1.980 kg/m³',
    conductivity: '0,88 W/m·K',
    origin: 'Đồng Văn · Hoàng Su Phì',
    application: 'Tường trình nguyên khối 500 mm, hốc cửa sổ sâu 240 mm',
    archivalNote:
      'Mỗi lớp đầm mang sắc độ khoáng thổ khác nhau tùy tầng đào, tạo thành biểu đồ địa tầng tự nhiên ngay trên mặt đứng công trình.',
    weatheringBehavior: 'Yêu cầu chân móng đá hộc cao tối thiểu 450 mm và mái đua rộng 750 mm tránh xói chân tường.',
    fieldSample: 'Mẫu lưu trữ ĐN-24C · Cường độ nén khô 2,4 MPa.',
  },
  {
    id: 'vl-04',
    code: 'VL-04',
    name: 'Gỗ lim xanh tái sinh',
    subtitle: 'Tháo dỡ khung nhà cũ, lau dầu trẩu',
    category: 'go-ban-dia',
    density: '920 kg/m³',
    conductivity: '0,17 W/m·K',
    origin: 'Tháo dỡ nhà cổ · Thanh Hóa',
    application: 'Hệ lam chắn nắng di động, cửa lùa hành lang hiên',
    archivalNote:
      'Độ co ngót gần như triệt tiêu sau nhiều thập kỷ sử dụng giúp thanh lam mảnh 28 × 45 mm giữ thẳng trục suốt biên độ ẩm miền Bắc.',
    weatheringBehavior: 'Ngả sắc nâu trầm ánh xám bạc dưới hiên bán mở; bảo dưỡng dầu trẩu nguội 2 năm/lần.',
    fieldSample: 'Mẫu lưu trữ GL-24A · Độ ẩm cân bằng lõi gỗ 12,8%.',
  },
];

export const MATERIAL_FILTER_OPTIONS: { value: MaterialCategory; label: string; meta: string }[] = [
  { value: 'tat-ca', label: 'Tất cả vật liệu', meta: '04 mẫu lưu trữ' },
  { value: 'khoang-dat', label: 'Khoáng đá & đất', meta: '02 mẫu lưu trữ' },
  { value: 'be-tong', label: 'Bê tông kết cấu', meta: '01 mẫu lưu trữ' },
  { value: 'go-ban-dia', label: 'Gỗ bản địa tái sinh', meta: '01 mẫu lưu trữ' },
  { value: 'gom-mat-dung', label: 'Gốm nung mặt đứng', meta: 'Đang khảo sát · 00 mẫu' },
];
