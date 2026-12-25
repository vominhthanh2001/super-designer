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

export type PlateId = 'plate-01' | 'plate-02' | 'plate-03';

export interface JournalIssue {
  id: IssueId;
  code: string;
  selectLabel: string;
  seasonLabel: string;
  title: string;
  standfirst: string;
  sensoryPromise: string;
  coverPlateId: PlateId;
  authors: string;
  photography: string;
  surveyLocations: string;
  readMinutes: string;
  featuredChapterId: string;
  featuredChapterLabel: string;
  featuredChapterNote: string;
  citationText: string;
}

export interface ArchivalPlate {
  id: PlateId;
  number: string;
  src: string;
  aspect: '3/2' | '3/4';
  title: string;
  alt: string;
  locationShort: string;
  sensoryCue: string;
  subtitle: string;
  livedAtmosphere: string;
  coordinates: string;
  architect: string;
  photographer: string;
  year: string;
  focalLength: string;
  lightOrientation: string;
  lightHumanMeaning: string;
  thermalSpec: string;
  thermalHumanMeaning: string;
  surfaceNote: string;
  relatedChapterId: string;
  relatedChapterLabel: string;
}

export interface FootnoteEntry {
  id: '1' | '2' | '3';
  chapterId: string;
  anchorLabel: string;
  heading: string;
  plainSummary: string;
  body: string;
  sourceRef: string;
}

export interface MaterialRecord {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: Exclude<MaterialCategory, 'tat-ca'>;
  sensoryFeeling: string;
  thermalVerdict: string;
  coolingEffect: string;
  density: string;
  densityNum: number;
  conductivity: string;
  conductivityNum: number;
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

export const THERMAL_BENCHMARK_WMK = 0.81;
export const THERMAL_CHART_MAX_WMK = 1.8;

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
    id: 'bo-anh',
    ordinal: '04',
    title: 'Bộ ảnh khảo sát công trình',
    shortTitle: 'Bộ ảnh công trình',
  },
  {
    id: 'ho-so-vat-lieu',
    ordinal: '05',
    title: 'Hồ sơ vật liệu & so sánh giữ mát',
    shortTitle: 'Hồ sơ vật liệu',
  },
];

export const MASTHEAD_SECTIONS = [
  { id: 'chuong-1', label: 'Tiểu luận' },
  { id: 'bo-anh', label: 'Bộ ảnh' },
  { id: 'ho-so-vat-lieu', label: 'Hồ sơ vật liệu' },
] as const;

export const ISSUES: JournalIssue[] = [
  {
    id: 'so-14',
    code: 'SỐ 14',
    selectLabel: 'Số 14 · Đá Ong & Ánh Sáng',
    seasonLabel: 'SỐ 14 · MÙA ĐÔNG 2025 · CHUYÊN ĐỀ VẬT LIỆU BẢN ĐỊA',
    title: 'Không Gian, Đá Ong & Ánh Sáng',
    standfirst:
      'Bước qua bức tường đá ong dày bốn tấc giữa trưa hè Sơn Tây, cái nóng dịu xuống ngay ba bốn độ mà không cần điều hòa. Chuyên đề Số 14 khảo sát ba công trình dùng đá ong, bê tông mộc và đất nện để giữ mát, lọc nắng và thở cùng mùa nồm miền Bắc.',
    sensoryPromise:
      'Tường dày 420–500 mm giữ phòng mát hơn ngoài trời 3–7°C · 03 bản vẽ mặt cắt · 03 bản ảnh hiện trường',
    coverPlateId: 'plate-01',
    authors: 'KTS. Nguyễn Minh Quân · Lê Thảo Vy',
    photography: 'Trần Hữu Nghĩa · Vũ Đình An',
    surveyLocations: 'Sơn Tây · Hòa Lạc · Phó Bảng',
    readMinutes: '12 phút đọc',
    featuredChapterId: 'chuong-1',
    featuredChapterLabel: 'Đọc từ Chương I',
    featuredChapterNote:
      'Ấn bản chuyên đề đầy đủ gồm 3 chương tiểu luận, bộ ảnh thực địa và 4 hồ sơ vật liệu đối chiếu.',
    citationText:
      'Nguyễn, M. Q., & Lê, T. V. (2025). Không gian, đá ong và ánh sáng. Tạp chí Dáng Việt, (14), 18–41.',
  },
  {
    id: 'so-13',
    code: 'SỐ 13',
    selectLabel: 'Số 13 · Đất Nện & Vùng Cao',
    seasonLabel: 'SỐ 13 · MÙA THU 2025 · LƯU TRỮ CHỌN LỌC',
    title: 'Đất Nện Trình Tường & Hốc Cửa Vùng Cao',
    standfirst:
      'Giữa những đêm đông Đồng Văn lạnh dưới 5°C, đất đào tại chỗ nện thành tường dày nửa mét giữ ấm dịu cho gian nhà mà không đọng ẩm mùa mưa phùn. Bản trích lưu Số 13 tập trung vào kỹ thuật đầm tay và hốc cửa gỗ lùi sâu.',
    sensoryPromise:
      'Tường đất 500 mm giảm biên độ lạnh đêm tới 7,4°C · Chân đá chống hắt mưa · Mái đua 750 mm',
    coverPlateId: 'plate-03',
    authors: 'KTS. Phạm Quang Khải · Lê Thảo Vy',
    photography: 'Vũ Đình An',
    surveyLocations: 'Phó Bảng · Đồng Văn · Hoàng Su Phì',
    readMinutes: '10 phút đọc',
    featuredChapterId: 'chuong-3',
    featuredChapterLabel: 'Mở Chương III · Đất nện',
    featuredChapterNote:
      'Bản lưu trữ chọn lọc Số 13 — toàn văn bản in dành cho bạn đọc đặt ấn phẩm giấy; Chương III và hồ sơ đất nện mở đọc trực tiếp bên dưới.',
    citationText:
      'Phạm, Q. K., & Lê, T. V. (2025). Đất nện trình tường và hốc cửa vùng cao. Tạp chí Dáng Việt, (13), 10–33.',
  },
  {
    id: 'so-12',
    code: 'SỐ 12',
    selectLabel: 'Số 12 · Bê Tông Trần',
    seasonLabel: 'SỐ 12 · MÙA HẠ 2025 · LƯU TRỮ CHỌN LỌC',
    title: 'Bê Tông Trần & Khe Sáng Thiên Đỉnh',
    standfirst:
      'Không cần cửa sổ lớn gây chói mắt, chỉ một khe mái rộng gần bảy tấc dọc vách bê tông in vân gỗ thông đủ dẫn vệt nắng mùa đông trượt êm trên sàn đá tối màu suốt năm tiếng đồng hồ.',
    sensoryPromise:
      'Khe sáng 680 mm lọc chói gắt · Vân gỗ thông 115 mm làm dịu bề mặt vách cao 6,4 m',
    coverPlateId: 'plate-02',
    authors: 'KTS. Lê Thảo Vy · Đặng Quốc Hưng',
    photography: 'Trần Hữu Nghĩa',
    surveyLocations: 'Hòa Lạc · Quảng Ninh · Huế',
    readMinutes: '11 phút đọc',
    featuredChapterId: 'chuong-2',
    featuredChapterLabel: 'Mở Chương II · Khe sáng',
    featuredChapterNote:
      'Bản lưu trữ chọn lọc Số 12 — toàn văn bản in lưu tại thư viện tòa soạn; Chương II và mặt cắt khe sáng 1:50 mở đọc trực tiếp bên dưới.',
    citationText:
      'Lê, T. V., & Đặng, Q. H. (2025). Bê tông trần và khe sáng thiên đỉnh. Tạp chí Dáng Việt, (12), 22–47.',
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
    locationShort: 'Sơn Tây · Hà Nội',
    sensoryCue: 'Mát hơn sân ~3,2°C · Hiên gỗ lim lọc nắng qua mặt hồ',
    subtitle: 'Tường đá ong xẻ tay, hành lang hiên gỗ lim và mặt nước đối lưu nhiệt.',
    livedAtmosphere:
      'Đứng dưới hiên gỗ sâu gần hai mét nhìn ra mặt hồ phẳng lặng, hơi gió trượt qua nước mang theo mùi đá ẩm nhẹ và dịu hẳn cái oi nắng giữa trưa xứ Đoài.',
    coordinates: '21°08′B 105°27′Đ',
    architect: 'KTS. Nguyễn Minh Quân & Xưởng Địa Phương',
    photographer: 'Trần Hữu Nghĩa',
    year: '2024',
    focalLength: 'Ống kính chỉnh trục 35 mm · f/8 · ISO 100',
    lightOrientation: 'Bắc – Đông Bắc · 09:40 · Mây khuếch tán đều',
    lightHumanMeaning:
      'Ánh sáng mây dịu làm nổi rõ bề mặt đá ong xốp và rãnh vữa thụt mà không gây bóng gắt.',
    thermalSpec: 'Tường đá ong 420 mm · Trễ pha nhiệt 10,5 giờ · Độ ẩm 58–64%',
    thermalHumanMeaning:
      'Cái nắng đỉnh điểm lúc 13 giờ phải tới tận đêm mới truyền qua tường — phòng ở luôn mát hơn sân khoảng 3,2°C.',
    surfaceNote:
      'Đá ong khai thác tại tầng sâu 3,5 m ở Thạch Thất, cắt viên 400 × 200 × 150 mm, mạch vữa vôi cát thụt 8 mm để giữ bóng rãnh tự nhiên.',
    relatedChapterId: 'chuong-1',
    relatedChapterLabel: 'Đọc Chương I',
  },
  {
    id: 'plate-02',
    number: 'Bản ảnh 02',
    src: plateConcrete,
    aspect: '3/4',
    title: 'Phòng trưng bày bê tông ván khuôn Hòa Lạc',
    alt: 'Không gian trưng bày bằng bê tông đổ tại chỗ in vân ván gỗ ngang với vệt ánh sáng tự nhiên xiên từ khe mái hẹp xuống sàn đá bazan tối màu',
    locationShort: 'Hòa Lạc · Hà Nội',
    sensoryCue: 'Vệt nắng khe mái trượt êm · Không chói mắt trên sàn đá tối',
    subtitle: 'Khe sáng thiên đỉnh hẹp dọc vách bê tông in vân gỗ thông bào nhám.',
    livedAtmosphere:
      'Bước vào gian phòng cao hơn sáu mét, tiếng vọng dịu xuống trên thớ gỗ in ngang dọc bức tường xám ấm; chỉ một dải sáng chéo đánh dấu giờ giấc trôi qua trong tĩnh lặng.',
    coordinates: '21°00′B 105°31′Đ',
    architect: 'KTS. Lê Thảo Vy & Xưởng Tĩnh',
    photographer: 'Trần Hữu Nghĩa',
    year: '2025',
    focalLength: '28 mm · f/11 · ISO 200',
    lightOrientation: 'Khe mái Đông Nam · 10:15 · Góc chiếu 28° mùa đông',
    lightHumanMeaning:
      'Nắng xiên quét dọc bức tường nhám thay vì rọi thẳng vào mắt người xem tranh.',
    thermalSpec: 'Vách kết cấu 320 mm · Khối lượng 2.420 kg/m³ · Dẫn nhiệt 1,65 W/m·K',
    thermalHumanMeaning:
      'Bê tông truyền nhiệt nhanh hơn đá ong nên công trình mở khe mái hẹp và dùng sàn đá bazan sẫm để giảm chói và giữ nhịp độ ánh sáng ổn định.',
    surfaceNote:
      'Ván khuôn gỗ thông rộng 115 mm xếp ngang đều nhịp, lỗ ty giằng chia mô-đun 600 × 1.200 mm để trần không bả; sàn lát đá bazan khò nhám chống lóa.',
    relatedChapterId: 'chuong-2',
    relatedChapterLabel: 'Đọc Chương II',
  },
  {
    id: 'plate-03',
    number: 'Bản ảnh 03',
    src: plateRammedEarth,
    aspect: '3/4',
    title: 'Tường trình đất nện Phó Bảng',
    alt: 'Cận cảnh bức tường trình đất nện nhiều tầng màu đất son và cát vàng cùng ô cửa sổ khung gỗ tối màu đặt lùi sâu vào bề dày tường',
    locationShort: 'Phó Bảng · Hà Giang',
    sensoryCue: 'Giảm chênh lạnh ngày đêm 7,4°C · Ô cửa gỗ lùi sâu chắn mưa',
    subtitle: 'Các lớp đầm đất thủ công dày 120 mm ôm trọn hốc cửa khung gỗ lùi sâu.',
    livedAtmosphere:
      'Chạm tay lên vách đất xếp lớp màu son và cát vàng thấy bề mặt khô ráo, ấm nhẹ dù ngoài sân sương mù bảng lảng; bệ cửa sâu hai tấc rưỡi vừa đủ ngồi tựa đọc sách.',
    coordinates: '23°16′B 105°11′Đ',
    architect: 'KTS. Phạm Quang Khải & Thợ Trình Tường Bản Địa',
    photographer: 'Vũ Đình An',
    year: '2024',
    focalLength: '50 mm · f/5.6 · ISO 160',
    lightOrientation: 'Tây Bắc khuếch tán · 15:20 · Ánh sáng dịu sau mưa phùn',
    lightHumanMeaning:
      'Ánh chiều sau mưa làm nổi bật ranh giới từng tầng đất nện và bóng đổ sâu bên trong khuôn cửa gỗ.',
    thermalSpec: 'Tường trình 500 mm · Dẫn nhiệt 0,88 W/m·K · Chênh nhiệt giảm 7,4°C',
    thermalHumanMeaning:
      'Đêm đông cao nguyên hạ dưới 5°C nhưng trong phòng vẫn giữ ấm ổn định, tường không bị đọng nước khi trời nồm.',
    surfaceNote:
      'Cấp phối đất thịt địa phương pha sạn đá vôi phong hóa, đầm tay theo từng lượt khuôn gỗ cao 120 mm; khung cửa gỗ dầu lau sáp ong thụt âm 240 mm tránh hắt mưa.',
    relatedChapterId: 'chuong-3',
    relatedChapterLabel: 'Đọc Chương III',
  },
];

export const FOOTNOTES: FootnoteEntry[] = [
  {
    id: '1',
    chapterId: 'chuong-1',
    anchorLabel: '[1]',
    heading: 'Vì sao tường đá ong làm nhà mát vào buổi trưa?',
    plainSummary: 'Nắng trưa mất hơn 10 giờ mới đi qua tường — lúc đó trời ngoài sân đã mát.',
    body: 'Chuỗi đo cảm biến đặt tại công trình Đường Lâm (tháng 11/2024 – 01/2025) ghi nhận bức tường đá ong dày 420 mm làm chậm đỉnh bức xạ mặt trời 10,5 giờ và giảm dao động nhiệt trong phòng xuống dưới 2,6°C.',
    sourceRef: 'Nhật ký đo đạc khí hậu Dáng Việt · Mẫu ĐO-24B.',
  },
  {
    id: '2',
    chapterId: 'chuong-2',
    anchorLabel: '[2]',
    heading: 'Độ phản sáng dịu trên bề mặt bê tông mộc',
    plainSummary: 'Mặt tường chỉ hắt lại khoảng 34% ánh sáng nên vệt nắng rõ mà không lóa mắt.',
    body: 'Bề mặt bê tông mộc dùng cốt liệu cát vàng sông Đà đạt độ phản sáng khoảng 34%, đủ để giữ vệt sáng khe mái rõ ranh giới mà không gây chói gắt trên trục nhìn ngang tầm mắt.',
    sourceRef: 'Ghi chép ánh sáng xưởng Tĩnh · Trắc đạc ngày Đông chí.',
  },
  {
    id: '3',
    chapterId: 'chuong-3',
    anchorLabel: '[3]',
    heading: 'Tường đất không pha xi măng tự “thở” ẩm',
    plainSummary: 'Nhờ không trộn xi măng, tường hút bớt hơi ẩm mùa nồm và nhả ra khi trời hanh.',
    body: 'Tỷ lệ trộn thực địa tại Phó Bảng gồm 62% đất thịt pha cát, 24% sạn đá phong hóa cỡ 3–12 mm và 14% sét dẻo tự nhiên, đầm ở độ ẩm tối ưu 11% nhằm giữ khả năng cân bằng ẩm suốt bốn mùa.',
    sourceRef: 'Phỏng vấn nghệ nhân Vàng Mí Sính · Xã Phó Bảng, 2024.',
  },
];

export const MATERIALS: MaterialRecord[] = [
  {
    id: 'vl-04',
    code: 'VL-04',
    name: 'Gỗ lim xanh tái sinh',
    subtitle: 'Tháo dỡ khung nhà cũ, lau dầu trẩu',
    category: 'go-ban-dia',
    sensoryFeeling: 'Chặn nắng gắt ngay ngoài hiên, chạm tay không nóng rát buổi chiều',
    thermalVerdict:
      'Cách nhiệt tốt nhất trong bốn vật liệu (0,17 W/m·K) — cản nhiệt gấp gần 5 lần tường gạch ống, lý tưởng làm lớp lam lọc nắng vòng ngoài.',
    coolingEffect: 'Cản bức xạ trực tiếp tại mái hiên',
    density: '920 kg/m³',
    densityNum: 920,
    conductivity: '0,17 W/m·K',
    conductivityNum: 0.17,
    origin: 'Nhà cổ tái sinh · Thanh Hóa',
    application: 'Hệ lam chắn nắng di động, cửa lùa hành lang hiên',
    archivalNote:
      'Độ co ngót gần như triệt tiêu sau nhiều thập kỷ sử dụng giúp thanh lam mảnh 28 × 45 mm giữ thẳng trục suốt biên độ ẩm miền Bắc.',
    weatheringBehavior:
      'Ngả sắc nâu trầm ánh xám bạc dưới hiên bán mở; bảo dưỡng dầu trẩu nguội 2 năm/lần.',
    fieldSample: 'Mẫu lưu trữ GL-24A · Độ ẩm cân bằng lõi gỗ 12,8%.',
  },
  {
    id: 'vl-01',
    code: 'VL-01',
    name: 'Đá ong tự nhiên',
    subtitle: 'Đá ong nguyên khối xẻ tay',
    category: 'khoang-dat',
    sensoryFeeling: 'Giữ phòng mát hơn ngoài sân ~3,2°C · Tự hút bớt hơi ẩm mùa nồm',
    thermalVerdict:
      'Dẫn nhiệt thấp hơn gạch ống (0,72 so với 0,81 W/m·K) kết hợp bề dày 420 mm giúp chậm nhiệt 10,5 giờ — trưa hè vẫn mát dịu.',
    coolingEffect: 'Hạ nhiệt phòng ~3,2°C vào trưa hè',
    density: '1.850 kg/m³',
    densityNum: 1850,
    conductivity: '0,72 W/m·K',
    conductivityNum: 0.72,
    origin: 'Sơn Tây · Thạch Thất',
    application: 'Tường bao chịu lực 400–420 mm, bậc thềm sân đối lưu',
    archivalNote:
      'Mạng lưới lỗ rỗng mao dẫn giàu ô-xít sắt giúp đá ong hấp phụ ẩm khi trời nồm và giải phóng hơi mát khi gió khô thổi qua sân trong.',
    weatheringBehavior:
      'Cứng hóa dần khi tiếp xúc không khí; rêu mỏng bám ở chân tường ẩm sau 3–4 mùa mưa.',
    fieldSample: 'Mẫu lưu trữ ĐO-24B · Độ hút nước khối lượng 11,4%.',
  },
  {
    id: 'vl-03',
    code: 'VL-03',
    name: 'Đất nện trình tường',
    subtitle: 'Đất thịt pha sạn đầm tay 120 mm/lớp',
    category: 'khoang-dat',
    sensoryFeeling: 'Ấm dịu đêm đông vùng cao · Giảm chênh nhiệt ngày đêm tới 7,4°C',
    thermalVerdict:
      'Độ dẫn nhiệt 0,88 W/m·K gần tương đương tường gạch, nhưng nhờ đầm dày 500 mm nên giữ nhiệt rất ổn định giữa khí hậu khắc nghiệt cao nguyên.',
    coolingEffect: 'Giảm biên độ lạnh đêm 7,4°C',
    density: '1.980 kg/m³',
    densityNum: 1980,
    conductivity: '0,88 W/m·K',
    conductivityNum: 0.88,
    origin: 'Đồng Văn · Hoàng Su Phì',
    application: 'Tường trình nguyên khối 500 mm, hốc cửa sổ sâu 240 mm',
    archivalNote:
      'Mỗi lớp đầm mang sắc độ khoáng thổ khác nhau tùy tầng đào, tạo thành biểu đồ địa tầng tự nhiên ngay trên mặt đứng công trình.',
    weatheringBehavior:
      'Cần chân móng đá hộc cao tối thiểu 450 mm và mái đua rộng 750 mm tránh xói chân tường.',
    fieldSample: 'Mẫu lưu trữ ĐN-24C · Cường độ nén khô 2,4 MPa.',
  },
  {
    id: 'vl-02',
    code: 'VL-02',
    name: 'Bê tông ván khuôn',
    subtitle: 'Ván gỗ thông bào nhám 115 mm',
    category: 'be-tong',
    sensoryFeeling: 'Truyền nhiệt nhanh hơn tường đất — cần khe mái hẹp để dịu sáng, tránh nóng',
    thermalVerdict:
      'Dẫn nhiệt cao gấp đôi gạch ống (1,65 W/m·K) nên phù hợp vách trưng bày kết cấu chịu lực kết hợp khe sáng thiên đỉnh thay vì tường phơi nắng trực diện.',
    coolingEffect: 'Dịu chói nhờ bề mặt vân gỗ nhám',
    density: '2.420 kg/m³',
    densityNum: 2420,
    conductivity: '1,65 W/m·K',
    conductivityNum: 1.65,
    origin: 'Trộn tại chỗ · Cốt liệu sông Đà',
    application: 'Vách trưng bày nguyên khối, mái đua khe sáng thiên đỉnh',
    archivalNote:
      'Độ nhám thớ gỗ in ngược vào lớp hồ xi măng giúp tán xạ nguồn sáng xiên và làm dịu cảm giác lạnh khối của tường bê tông cao 6,4 m.',
    weatheringBehavior:
      'Giữ màu xám ấm ổn định trong nội thất; phủ chống thấm thấm sâu tại các mép máng xối ngoài trời.',
    fieldSample: 'Mẫu lưu trữ BT-25A · Mác B30, tỷ lệ nước/xi măng 0,44.',
  },
];

export const MATERIAL_FILTER_OPTIONS: { value: MaterialCategory; label: string; meta: string }[] = [
  { value: 'tat-ca', label: 'Tất cả vật liệu', meta: '04 mẫu đối chiếu' },
  { value: 'khoang-dat', label: 'Khoáng đá & đất', meta: '02 mẫu đối chiếu' },
  { value: 'be-tong', label: 'Bê tông kết cấu', meta: '01 mẫu đối chiếu' },
  { value: 'go-ban-dia', label: 'Gỗ bản địa tái sinh', meta: '01 mẫu đối chiếu' },
  { value: 'gom-mat-dung', label: 'Gốm nung mặt đứng', meta: 'Đang khảo sát · 00 mẫu' },
];
