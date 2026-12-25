import heroCounterImg from '../assets/hero-counter.jpg';
import courseSeabassImg from '../assets/course-seabass.jpg';
import courseDuckImg from '../assets/course-duck.jpg';
import craftTeaImg from '../assets/craft-tea.jpg';

export type SeasonId = 'mua-ha' | 'mua-thu';

export type DateKey = 'tonight' | 'tomorrow' | 'saturday' | 'sunday';

export type CourseCategory = 'all' | 'bien-mien-trung' | 'bep-than-hoa' | 'tra-trang-mieng';

export interface CourseItem {
  id: string;
  orderCode: string;
  orderNumber: string;
  name: string;
  /** 1-line human-tangible sensory cue shown on cards */
  sensorySummary: string;
  /** Concise ingredients & accompaniment note */
  ingredientsLine: string;
  category: Exclude<CourseCategory, 'all'>;
  categoryLabel: string;
  /** Authentic photo ONLY for the 3 photographed signature plates */
  image?: string;
  objectPosition?: string;
  /** Tasting pacing timestamp during the 120-minute evening */
  courseTiming: string;
  /** 1 = thanh mát nhẹ nhàng, 5 = đậm đà ấm khói */
  intensity: 1 | 2 | 3 | 4 | 5;
  intensityLabel: string;
  servingWarmth: string;
  provenance: string;
  /** Authentic culinary measurement / technique */
  techniqueSpec: string;
  /** Mandatory 1-line lived sensory meaning paired beside the spec */
  techniqueMeaning: string;
  pairing: string;
  dietaryNote: string;
  containsSeafood: boolean;
  chefNote: string;
}

export interface CraftChapter {
  id: string;
  indexLabel: string;
  shortNavLabel: string;
  ritualTime: string;
  title: string;
  subtitle: string;
  body: string;
  metricLabel: string;
  metricValue: string;
  /** 1-line human sensory meaning paired right beside the craft measurement */
  metricMeaning: string;
  image: string;
  caption: string;
}

export type AvailabilityTone = 'open' | 'limited' | 'full' | 'member';

export interface SeatingSlot {
  id: string;
  timeCode: string;
  label: string;
  spaceName: string;
  capacityNote: string;
  availabilityText: string;
  tone: AvailabilityTone;
  remainingSeats: number;
  priceVnd: number;
  pairingVnd: number;
  /** Which of the 8 walnut counter seats (1..8) are already reserved */
  occupiedSeats: number[];
  isCounterBlueprint: boolean;
}

export interface CounterSeatInfo {
  seatNumber: number;
  code: string;
  wing: 'side' | 'main';
  zoneLabel: string;
  vantageNote: string;
}

export interface DateOptionMeta {
  value: DateKey;
  label: string;
  shortLabel: string;
  meta: string;
}

export interface SeasonMenuData {
  id: SeasonId;
  label: string;
  period: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  counterCaption: string;
  flavorArcHeadline: string;
  flavorArcNote: string;
  menuPriceVnd: number;
  courses: CourseItem[];
  seatingSlots: SeatingSlot[];
}

export const MEDIA_ASSETS = {
  heroCounter: heroCounterImg,
  courseSeabass: courseSeabassImg,
  courseDuck: courseDuckImg,
  craftTea: craftTeaImg,
};

export const DATE_OPTIONS: DateOptionMeta[] = [
  {
    value: 'tonight',
    label: 'Tối nay · Thứ Năm',
    shortLabel: 'Tối nay',
    meta: 'Còn ít chỗ lẻ tại quầy',
  },
  {
    value: 'tomorrow',
    label: 'Ngày mai · Thứ Sáu',
    shortLabel: 'Ngày mai',
    meta: 'Cả hai đợt đều còn bàn đôi',
  },
  {
    value: 'saturday',
    label: 'Thứ Bảy · Cuối tuần',
    shortLabel: 'Thứ Bảy',
    meta: 'Thường kín trước 48 giờ',
  },
  {
    value: 'sunday',
    label: 'Chủ Nhật · Cuối tuần',
    shortLabel: 'Chủ Nhật',
    meta: 'Nhịp tối thư thả, dễ chọn ghế giữa',
  },
];

export const COUNTER_SEATS: CounterSeatInfo[] = [
  {
    seatNumber: 1,
    code: '01',
    wing: 'side',
    zoneLabel: 'Cánh cửa vườn',
    vantageNote: 'Góc yên tĩnh gần ô cửa sáng, phù hợp trò chuyện riêng tư hai người.',
  },
  {
    seatNumber: 2,
    code: '02',
    wing: 'side',
    zoneLabel: 'Cánh cửa vườn',
    vantageNote: 'Góc nhìn chéo trọn chiều dài quầy đá travertine và khu sơ chế lạnh.',
  },
  {
    seatNumber: 3,
    code: '03',
    wing: 'main',
    zoneLabel: 'Trước quầy sơ chế',
    vantageNote: 'Quan sát gần từng đường dao lóc cá tươi và rót nước dùng hoa bưởi.',
  },
  {
    seatNumber: 4,
    code: '04',
    wing: 'main',
    zoneLabel: 'Chính diện bếp than',
    vantageNote: 'Vị trí trung tâm — cảm nhận hơi ấm dịu và hương rơm nếp ngay khi nướng.',
  },
  {
    seatNumber: 5,
    code: '05',
    wing: 'main',
    zoneLabel: 'Chính diện bếp than',
    vantageNote: 'Đối diện bếp trưởng, dễ trò chuyện trực tiếp về nguyên liệu từng món.',
  },
  {
    seatNumber: 6,
    code: '06',
    wing: 'main',
    zoneLabel: 'Gần góc ủ trà',
    vantageNote: 'Nhìn rõ thao tác hãm ấm đất nung Phước Tích và rót tuần trà kết vị.',
  },
  {
    seatNumber: 7,
    code: '07',
    wing: 'main',
    zoneLabel: 'Góc kệ gốm mộc',
    vantageNote: 'Không gian thoáng cạnh tường vôi ấm và bình cành lá theo mùa.',
  },
  {
    seatNumber: 8,
    code: '08',
    wing: 'main',
    zoneLabel: 'Đầu quầy tĩnh lặng',
    vantageNote: 'Góc ngồi rộng rãi cuối quầy, nhẹ nhàng cho thực khách đi một mình hoặc đôi.',
  },
];

export const COURSE_TABS: { id: CourseCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả 6 món' },
  { id: 'bien-mien-trung', label: 'Biển miền Trung' },
  { id: 'bep-than-hoa', label: 'Bếp than hoa' },
  { id: 'tra-trang-mieng', label: 'Trà & Tráng miệng' },
];

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'nguyen-lieu',
    indexLabel: '01',
    shortNavLabel: 'Nguyên liệu',
    ritualTime: '05:00 sáng',
    title: 'Nguyên liệu sáng sớm',
    subtitle: 'Chợ cá Thuận An & vườn thảo mộc Kim Long',
    body: 'Năm giờ sáng, cá vược câu tay từ thuyền lưới gần bờ được bọc lá chuối giữ mát tự nhiên. Từng nhánh rau thơm, hoa bưởi và củ sen Tịnh Tâm chỉ hái đủ cho tối đa 16 thực khách trong buổi tối cùng ngày.',
    metricLabel: 'Ủ lạnh thịt cá',
    metricValue: '2,5 °C · 14 giờ',
    metricMeaning: 'Thịt cá săn trong, ngọt thanh tự nhiên và không còn mùi tanh biển.',
    image: courseSeabassImg,
    caption: 'Sơ chế thịt cá vược tự nhiên trước khi áp da trên than đỏ',
  },
  {
    id: 'lua-than',
    indexLabel: '02',
    shortNavLabel: 'Lửa than',
    ritualTime: '18:45 tối',
    title: 'Lửa than trắng & khói rơm',
    subtitle: 'Ổn nhiệt than binchotan trước mặt tám thực khách',
    body: 'Không dùng ngọn lửa bùng cao, bếp trưởng giữ lớp than trắng hồng đều ngay sau quầy gỗ óc chó. Hơi nóng sâu làm lớp da vịt cỏ nổ giòn mỏng như giấy, còn lõi thịt giữ nguyên độ hồng mềm và thoáng mùi rơm nếp Huế.',
    metricLabel: 'Tâm than nướng',
    metricValue: '680 °C · 4 phút 20',
    metricMeaning: 'Da giòn tan không ngấy, bên trong mọng nước và thoảng hương rơm nếp.',
    image: courseDuckImg,
    caption: 'Ức vịt cỏ hun khói rơm nếp cùng củ sen nướng mật rừng',
  },
  {
    id: 'tuan-tra',
    indexLabel: '03',
    shortNavLabel: 'Tuần trà',
    ritualTime: '20:00 tối',
    title: 'Tuần trà kết vị',
    subtitle: 'Trà gạo lứt rang & nhụy sen hồ Tịnh Tâm',
    body: 'Khép lại hành trình 6 món bằng ấm đất nung Phước Tích rót nước suối ấm vừa tầm ngay trước ghế ngồi. Hạt gạo lứt đỏ rang chậm hòa cùng nhụy sen ướp sương đêm giúp vòm miệng nhẹ sạch, để lại dư vị ấm áp trước khi rời quầy.',
    metricLabel: 'Nước hãm trà',
    metricValue: '84 °C · 90 giây',
    metricMeaning: 'Nước trà vàng trong, thơm bùi gạo rang và không gắt chát ở hậu vị.',
    image: craftTeaImg,
    caption: 'Nghi thức rót trà gạo lứt ủ nhụy sen tại quầy đá travertine',
  },
];

export const SEASON_MENUS: Record<SeasonId, SeasonMenuData> = {
  'mua-ha': {
    id: 'mua-ha',
    label: 'Mùa Hạ · Sương Sớm',
    period: 'Tháng 5 – Tháng 8 · 16 khách mỗi đêm',
    heroEyebrow: 'Bếp nếm vị theo mùa · 14 Lê Lợi, Huế',
    heroTitle: 'Thực đơn nếm vị giữa nhịp sương sớm sông Hương',
    heroLead:
      'Sáu món ăn chuẩn bị trực tiếp trước mặt bạn tại quầy gỗ óc chó tám chỗ. Chắt lọc hải sản sớm miền Trung, lửa than hoa tĩnh lặng và hương trà sen bản địa.',
    counterCaption: 'Quầy gỗ óc chó & đá travertine · 8 ghế trực diện bếp trưởng',
    flavorArcHeadline:
      'Khởi đầu thanh mát từ biển sớm, ấm đậm dần ở món vịt than hoa rồi khép lại dịu sạch bằng tuần trà sen.',
    flavorArcNote: 'Trọn 6 món trong 120 phút · Vừa đủ no, không cay gắt',
    menuPriceVnd: 2450000,
    courses: [
      {
        id: 'ha-01',
        orderCode: 'Món 01',
        orderNumber: '01',
        name: 'Cá vược Nha Trang áp than hoa',
        sensorySummary: 'Da xém thơm giòn nhẹ, thịt cá ngọt mát trong nước dùng hoa bưởi thanh dịu.',
        ingredientsLine: 'Nước dashi hoa bưởi, dầu lá chanh ép lạnh, gừng non',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        courseTiming: 'Phút 05',
        intensity: 1,
        intensityLabel: 'Thanh mát',
        servingWarmth: 'Mát nhẹ',
        provenance: 'Cá vược câu tay vùng biển Hòn Tre, Nha Trang',
        techniqueSpec: 'Áp da 650 °C (12 giây) · Phục vụ 14 °C',
        techniqueMeaning: 'Lớp mỡ dưới da vừa tan thơm mùi khói, giữ nguyên thớ thịt trong mềm.',
        pairing: 'Trà ô long sương mù A Lưới ủ lạnh 12 giờ',
        dietaryNote: 'Có cá biển tươi & nước tương đậu nành — có thể đổi món khi báo trước.',
        containsSeafood: true,
        chefNote:
          'Phần da cá được lau khô hoàn toàn rồi chạm nhanh vào thanh than trắng đang rực để lớp mỡ dưới da tan nhẹ, cân bằng vị thanh của nước dùng hoa bưởi Kim Long.',
      },
      {
        id: 'ha-02',
        orderCode: 'Món 02',
        orderNumber: '02',
        name: 'Sò điệp Lăng Cô ướp muối Sa Huỳnh',
        sensorySummary: 'Thịt sò dẻo ngọt tự nhiên, thoáng vị mặn dịu và hương vỏ thanh trà mát mũi.',
        ingredientsLine: 'Bọt thanh trà Thủy Biều, dầu hành lá, muối biển phơi nắng',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        courseTiming: 'Phút 22',
        intensity: 2,
        intensityLabel: 'Mặn dịu',
        servingWarmth: 'Mát nhẹ',
        provenance: 'Đầm Lập An, Lăng Cô · Muối hạt Sa Huỳnh',
        techniqueSpec: 'Ủ muối khô 45 phút · Phục vụ 16 °C',
        techniqueMeaning: 'Cồi sò săn gọn, rút bớt nước thừa để vị ngọt biển đậm rõ hơn.',
        pairing: 'Rượu mơ lên men thủ công Phong Điền (11%)',
        dietaryNote: 'Có hải sản có vỏ — bếp sẵn sàng thay bằng nấm rừng nướng khi báo trước.',
        containsSeafood: true,
        chefNote:
          'Sò điệp tách vỏ ngay trước đợt phục vụ, rắc tinh thể muối Sa Huỳnh phơi nắng và lớp bọt vỏ thanh trà tạo dư vị mặn dịu kèm mùi tinh dầu vỏ quả tươi.',
      },
      {
        id: 'ha-03',
        orderCode: 'Món 03',
        orderNumber: '03',
        name: 'Ức vịt cỏ Huế hun khói rơm nếp',
        sensorySummary: 'Lớp da giòn mỏng thơm khói rơm, lõi thịt hồng mọng quyện mật ong rừng ấm nhẹ.',
        ingredientsLine: 'Củ sen nướng, sốt mật ong rừng A Lưới, tiêu xanh đập dập',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        courseTiming: 'Phút 46',
        intensity: 5,
        intensityLabel: 'Đậm ấm khói',
        servingWarmth: 'Nóng ấm',
        provenance: 'Vịt cỏ thả đồng Quảng Điền · Củ sen hồ Tịnh Tâm',
        techniqueSpec: 'Tâm thịt 56 °C · Nghỉ nhiệt 9 phút trên gỗ',
        techniqueMeaning: 'Thớ thịt giữ trọn độ mọng nước và màu hồng đều, cắn mềm không dai.',
        pairing: 'Vang đỏ nhẹ Pinot Noir hoặc trà phổ nhĩ chín',
        dietaryNote: 'Không hải sản · Có mật ong rừng và tiêu xanh nhẹ.',
        containsSeafood: false,
        chefNote:
          'Ức vịt treo khô 5 ngày trong tủ kiểm soát độ ẩm giúp bề mặt da săn ráo, sau đó nướng chậm trên than hoa và phết lớp mật ong rừng cô đặc ngay trước khi cắt.',
      },
      {
        id: 'ha-04',
        orderCode: 'Món 04',
        orderNumber: '04',
        name: 'Củ sen Tịnh Tâm om nước cốt xương hầm',
        sensorySummary: 'Củ sen bùi giòn thấm sâu nước cốt ngọt thanh, cạnh ngoài xém thơm mùi than đỏ.',
        ingredientsLine: 'Tương đậu nành làng Chuồn ủ 24 tháng, lá kinh giới tươi',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        courseTiming: 'Phút 68',
        intensity: 4,
        intensityLabel: 'Bùi sâu',
        servingWarmth: 'Nóng ấm',
        provenance: 'Hồ Tịnh Tâm, Kinh thành Huế · Tương làng Chuồn',
        techniqueSpec: 'Om chậm 88 °C trong 3 giờ · Xém than 30 giây',
        techniqueMeaning: 'Lát sen chín bùi nhưng vẫn giòn sật, dậy mùi thơm tương ủ nâu dịu.',
        pairing: 'Rượu ủ gạo lứt đỏ nếp than (13,5%)',
        dietaryNote: 'Không hải sản · Có đậu nành lên men tự nhiên.',
        containsSeafood: false,
        chefNote:
          'Củ sen non vừa giữ độ giòn bùi vừa thấm sâu nước cốt hầm trong veo, kết thúc bằng 30 giây áp vỉ than để dậy mùi caramel nhẹ.',
      },
      {
        id: 'ha-05',
        orderCode: 'Món 05',
        orderNumber: '05',
        name: 'Trà gạo lứt rang ủ nhụy sen',
        sensorySummary: 'Ấm lòng với hương gạo rang mộc mạc và thoảng hoa sen sớm, làm sạch vòm miệng.',
        ingredientsLine: 'Gạo lứt đỏ Phú Lộc, nhụy sen sớm, nước suối ấm 84 °C',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        courseTiming: 'Phút 92',
        intensity: 2,
        intensityLabel: 'Dịu sạch',
        servingWarmth: 'Ấm nóng',
        provenance: 'Gạo lứt đỏ Phú Lộc · Ấm đất nung Phước Tích',
        techniqueSpec: 'Nước suối 84 °C · Rót hai tuần trà nối tiếp',
        techniqueMeaning: 'Nước trà tròn vị, không đắng chát và giữ ấm lâu trong chén gốm mộc.',
        pairing: 'Dùng cùng viên bánh đậu xanh trái cây nhỏ',
        dietaryNote: 'Thuần thực vật · Không hải sản, không sữa, không chứa caffeine mạnh.',
        containsSeafood: false,
        chefNote:
          'Ấm đất nung không tráng men của làng gốm Phước Tích giúp giữ nhiệt êm và làm mềm vị nước, tôn lên hương rang bùi mộc mạc của gạo lứt đỏ.',
      },
      {
        id: 'ha-06',
        orderCode: 'Món 06',
        orderNumber: '06',
        name: 'Kem hạt sen nướng & Rượu ủ gạo lứt',
        sensorySummary: 'Mát mịn vị hạt sen bùi dịu, điểm vài giọt rượu gạo lên men chua thanh không gắt ngọt.',
        ingredientsLine: 'Sốt đường thốt nốt, cốm rang giòn, muối hoa',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        courseTiming: 'Phút 108',
        intensity: 2,
        intensityLabel: 'Ngọt thanh',
        servingWarmth: 'Lạnh mịn',
        provenance: 'Hạt sen tươi Huế · Men gạo lứt ủ 6 tháng tại bếp',
        techniqueSpec: 'Kem lạnh -6 °C · Rưới rượu gạo 18 °C tại bàn',
        techniqueMeaning: 'Chất kem sánh mịn tan chậm trên lưỡi, không ngọt gắt đường tinh luyện.',
        pairing: 'Chén trà sen tuyết ấm khép lại buổi tối',
        dietaryNote: 'Có sữa tươi & chút rượu gạo ủ (có thể chọn bản không cồn).',
        containsSeafood: false,
        chefNote:
          'Vị bùi ngọt dịu của hạt sen nướng cân bằng bằng vài giọt rượu gạo lứt ủ lâu năm có độ chua thanh nhẹ, giúp bữa tối kết thúc nhẹ nhõm.',
      },
    ],
    seatingSlots: [
      {
        id: 'slot-1800',
        timeCode: 'Đợt 18:00',
        label: 'Sương chiều · Quầy chính',
        spaceName: 'Quầy gỗ óc chó (8 chỗ)',
        capacityNote: '6 món theo mùa · 120 phút',
        availabilityText: 'Còn 2 chỗ',
        tone: 'open',
        remainingSeats: 2,
        priceVnd: 2450000,
        pairingVnd: 950000,
        occupiedSeats: [1, 2, 3, 6, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-2030',
        timeCode: 'Đợt 20:30',
        label: 'Đêm tĩnh · Quầy chính',
        spaceName: 'Quầy gỗ óc chó (8 chỗ)',
        capacityNote: '6 món theo mùa · 130 phút',
        availabilityText: 'Sắp kín bàn',
        tone: 'limited',
        remainingSeats: 1,
        priceVnd: 2450000,
        pairingVnd: 950000,
        occupiedSeats: [1, 2, 3, 4, 5, 6, 7],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-chef',
        timeCode: 'Bàn bếp trưởng',
        label: 'Trọn quầy 8 chỗ riêng tư',
        spaceName: 'Toàn bộ không gian quầy chính',
        capacityNote: '7 món tuyển chọn & tuần trà cổ thụ',
        availabilityText: 'Đã kín',
        tone: 'full',
        remainingSeats: 0,
        priceVnd: 21500000,
        pairingVnd: 6800000,
        occupiedSeats: [1, 2, 3, 4, 5, 6, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-private',
        timeCode: 'Thư phòng Trà',
        label: 'Phòng riêng tối đa 4 khách',
        spaceName: 'Bàn đá travertine nhìn sân trong',
        capacityNote: 'Dành riêng hội viên Sương Bếp',
        availabilityText: 'Quyền hội viên',
        tone: 'member',
        remainingSeats: 0,
        priceVnd: 3100000,
        pairingVnd: 1200000,
        occupiedSeats: [],
        isCounterBlueprint: false,
      },
    ],
  },
  'mua-thu': {
    id: 'mua-thu',
    label: 'Mùa Thu · Khói Trầm',
    period: 'Tháng 9 – Tháng 11 · 16 khách mỗi đêm',
    heroEyebrow: 'Bếp nếm vị theo mùa · 14 Lê Lợi, Huế',
    heroTitle: 'Hơi ấm than hoa trong những đêm mưa chậm xứ Huế',
    heroLead:
      'Sáu chương ẩm thực sâu vị hơn với cá biển nước lạnh, ức vịt cỏ ủ gió hương quế rừng và tuần trà trầm ấm — thưởng thức trọn vẹn quanh quầy gỗ óc chó tám chỗ.',
    counterCaption: 'Không gian quầy 8 chỗ · Ánh đèn ấm buổi tối mùa mưa Huế',
    flavorArcHeadline:
      'Mở vị ấm bằng nước dùng nấm tràm, lên cao trào khói quế Trà My và dịu lại cùng trà gạo rang sẫm.',
    flavorArcNote: 'Trọn 6 món ấm bụng trong 125 phút · Hợp tiết trời mưa thu Huế',
    menuPriceVnd: 2650000,
    courses: [
      {
        id: 'thu-01',
        orderCode: 'Món 01',
        orderNumber: '01',
        name: 'Cá hồng mi Thuận An ủ rong biển',
        sensorySummary: 'Nước dùng nấm tràm ấm bụng có hậu đắng thanh, ôm lấy thớ cá mềm ngọt tự nhiên.',
        ingredientsLine: 'Nước dùng nấm tràm Phú Lộc, dầu gừng nướng, tiêu sọ',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        courseTiming: 'Phút 05',
        intensity: 2,
        intensityLabel: 'Ấm thanh',
        servingWarmth: 'Ấm dịu',
        provenance: 'Biển Thuận An · Nấm tràm rừng ngập mặn Phú Lộc',
        techniqueSpec: 'Ủ rong kombu 18 giờ · Phục vụ 16 °C',
        techniqueMeaning: 'Thịt cá mềm chắc và đậm vị ngọt tự nhiên mà không cần nhiều muối.',
        pairing: 'Bạch trà Shan Tuyết ủ nguội',
        dietaryNote: 'Có cá biển tự nhiên — có thể thay món nấm khi báo trước.',
        containsSeafood: true,
        chefNote:
          'Vị đắng thanh đặc trưng của nấm tràm đầu mùa mưa Huế được làm dịu bằng nước cốt xương cá hầm trong, mở vị nhẹ nhàng cho thực đơn thu.',
      },
      {
        id: 'thu-02',
        orderCode: 'Món 02',
        orderNumber: '02',
        name: 'Mực ống Đà Nẵng khò than trắng',
        sensorySummary: 'Mặt ngoài giòn khói nhẹ, bên trong dẻo ngọt quyện sốt gan mực béo sâu.',
        ingredientsLine: 'Sốt gan mực lên men, tỏi Lý Sơn sấy chậm, lá tía tô',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        courseTiming: 'Phút 24',
        intensity: 3,
        intensityLabel: 'Béo khói',
        servingWarmth: 'Ấm nóng',
        provenance: 'Vịnh Đà Nẵng · Tỏi cô đơn Lý Sơn',
        techniqueSpec: 'Khò than 700 °C (18 giây) · Phục vụ 42 °C',
        techniqueMeaning: 'Mực vừa chín tới dẻo ngọt, cạnh khứa vảy rồng dậy hương thơm khói.',
        pairing: 'Rượu nếp cái hoa vàng ủ chum sành (14%)',
        dietaryNote: 'Có hải sản thân mềm — báo trước nếu quý khách kiêng hải sản.',
        containsSeafood: true,
        chefNote:
          'Khứa vảy rồng siêu mảnh trên thân mực để mặt ngoài giòn khói trong khi phần lõi vẫn dẻo ngọt tự nhiên.',
      },
      {
        id: 'thu-03',
        orderCode: 'Món 03',
        orderNumber: '03',
        name: 'Ức vịt cỏ Huế nướng quế Trà My',
        sensorySummary: 'Da vịt giòn tan thoảng hương quế rừng ấm mũi, cân bằng bằng vị chua dịu của mận khô.',
        ingredientsLine: 'Củ sen áp chảo, sốt mận rừng ninh chậm, vỏ quế Trà My',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        courseTiming: 'Phút 48',
        intensity: 5,
        intensityLabel: 'Đậm khói trầm',
        servingWarmth: 'Nóng ấm',
        provenance: 'Quảng Điền · Vỏ quế rừng Trà My',
        techniqueSpec: 'Tâm thịt 57 °C · Xông vỏ quế 40 giây',
        techniqueMeaning: 'Thịt vịt mọng ấm, mùi quế thoảng nhẹ rất dễ chịu chứ không nồng gắt.',
        pairing: 'Trà ô long nướng than đậm hoặc vang đỏ nhẹ',
        dietaryNote: 'Không hải sản · Có mật ong rừng và hương quế hồi nhẹ.',
        containsSeafood: false,
        chefNote:
          'Một mảnh nhỏ vỏ quế Trà My đặt góc bếp than tỏa hương trầm ấm, quyện vào lớp da vịt giòn tan và vị chua thanh của mận rừng ninh chậm.',
      },
      {
        id: 'thu-04',
        orderCode: 'Món 04',
        orderNumber: '04',
        name: 'Nấm hương rừng & Củ sen nướng tương',
        sensorySummary: 'Mũ nấm dày mọng nước ngọt tự nhiên, thơm béo mùi mè đen mới rang tay.',
        ingredientsLine: 'Bơ thảo mộc lên men, dầu mè đen rang tay, tương ủ chum',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        courseTiming: 'Phút 70',
        intensity: 4,
        intensityLabel: 'Béo bùi',
        servingWarmth: 'Nóng ấm',
        provenance: 'Rừng Bạch Mã · Tương đậu ủ chum làng cổ',
        techniqueSpec: 'Nướng vỉ gốm trực tiếp · Phục vụ 68 °C',
        techniqueMeaning: 'Nấm chín thơm giòn cạnh ngoài, giữ trọn nước ngọt thanh bên trong.',
        pairing: 'Rượu ủ gạo lứt nếp cẩm (13%)',
        dietaryNote: 'Thuần thực vật · Có đậu nành và hạt mè đen.',
        containsSeafood: false,
        chefNote:
          'Mũ nấm hương dày giữ trọn nước ngọt bên trong khi nướng trên vỉ đất nung, rưới nhẹ dầu mè đen vừa ép ấm.',
      },
      {
        id: 'thu-05',
        orderCode: 'Món 05',
        orderNumber: '05',
        name: 'Trà trầm hương gạo rang cổ điển',
        sensorySummary: 'Hương gỗ ấm và gạo tám rang sẫm như bánh mì nướng, sưởi dịu cơ thể đêm mưa.',
        ingredientsLine: 'Gạo tám thơm rang sẫm, nước suối ấm 86 °C',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        courseTiming: 'Phút 95',
        intensity: 2,
        intensityLabel: 'Ấm sâu',
        servingWarmth: 'Ấm nóng',
        provenance: 'Thủy Xuân, Huế · Ấm đất nung Phước Tích',
        techniqueSpec: 'Nước suối 86 °C · Rót hai tuần trà liền',
        techniqueMeaning: 'Vị trà dày ấm, hậu ngọt êm giúp thư giãn trước khi ra trời mưa tối.',
        pairing: 'Dùng kèm lát mứt gừng Huế thái mỏng',
        dietaryNote: 'Thuần thực vật · Không hải sản, không sữa.',
        containsSeafood: false,
        chefNote:
          'Tuần trà thu dùng độ rang sâu hơn để tạo mùi bánh mì nướng và gỗ ấm, giúp thư giãn trước khi bước ra làn mưa tối.',
      },
      {
        id: 'thu-06',
        orderCode: 'Món 06',
        orderNumber: '06',
        name: 'Bánh mật hạt dẻ ấm & Kem khói than',
        sensorySummary: 'Bánh mật ấm mềm gặp kem sữa mát mịn thoảng khói nhẹ, kết bữa tròn trịa.',
        ingredientsLine: 'Mật mía cô đặc Quảng Ngãi, hạt dẻ rang, rượu ủ gạo lứt',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        courseTiming: 'Phút 112',
        intensity: 3,
        intensityLabel: 'Ấm ngọt dịu',
        servingWarmth: 'Ấm & lạnh',
        provenance: 'Mật mía Quảng Ngãi · Rượu gạo ủ tại Sương Bếp',
        techniqueSpec: 'Bánh ấm 48 °C · Kem lạnh -5 °C',
        techniqueMeaning: 'Cảm giác tương phản nóng lạnh dịu dàng, ngọt thơm mật mía không gắt.',
        pairing: 'Trà đen cổ thụ Tây Giang hãm nhẹ',
        dietaryNote: 'Có sữa, trứng gà thả vườn và hạt dẻ.',
        containsSeafood: false,
        chefNote:
          'Sự tương phản giữa bánh mật ấm nóng và kem sữa thoảng mùi khói than tạo kết thúc tròn trịa cho buổi tối mùa thu.',
      },
    ],
    seatingSlots: [
      {
        id: 'slot-1800',
        timeCode: 'Đợt 18:00',
        label: 'Mưa sớm · Quầy chính',
        spaceName: 'Quầy gỗ óc chó (8 chỗ)',
        capacityNote: '6 món mùa thu · 125 phút',
        availabilityText: 'Còn 4 chỗ',
        tone: 'open',
        remainingSeats: 4,
        priceVnd: 2650000,
        pairingVnd: 1050000,
        occupiedSeats: [1, 2, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-2030',
        timeCode: 'Đợt 20:30',
        label: 'Khói trầm · Quầy chính',
        spaceName: 'Quầy gỗ óc chó (8 chỗ)',
        capacityNote: '6 món mùa thu · 130 phút',
        availabilityText: 'Còn 2 chỗ',
        tone: 'limited',
        remainingSeats: 2,
        priceVnd: 2650000,
        pairingVnd: 1050000,
        occupiedSeats: [1, 2, 3, 4, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-chef',
        timeCode: 'Bàn bếp trưởng',
        label: 'Trọn quầy 8 chỗ riêng tư',
        spaceName: 'Toàn bộ không gian quầy chính',
        capacityNote: '7 món tuyển chọn & rượu ủ gạo lứt',
        availabilityText: 'Còn 1 tối',
        tone: 'limited',
        remainingSeats: 8,
        priceVnd: 23200000,
        pairingVnd: 7400000,
        occupiedSeats: [],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-private',
        timeCode: 'Thư phòng Trà',
        label: 'Phòng riêng tối đa 4 khách',
        spaceName: 'Bàn đá travertine nhìn sân trong',
        capacityNote: 'Dành riêng hội viên Sương Bếp',
        availabilityText: 'Quyền hội viên',
        tone: 'member',
        remainingSeats: 0,
        priceVnd: 3350000,
        pairingVnd: 1300000,
        occupiedSeats: [],
        isCounterBlueprint: false,
      },
    ],
  },
};

export function getSlotsForDate(menu: SeasonMenuData, dateKey: DateKey): SeatingSlot[] {
  return menu.seatingSlots.map((slot) => {
    if (dateKey === 'tomorrow') {
      if (slot.id === 'slot-1800') {
        return {
          ...slot,
          availabilityText: 'Còn 5 chỗ',
          tone: 'open',
          remainingSeats: 5,
          occupiedSeats: [1, 7, 8],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: 'Còn 4 chỗ',
          tone: 'open',
          remainingSeats: 4,
          occupiedSeats: [1, 2, 7, 8],
        };
      }
      if (slot.id === 'slot-chef') {
        return {
          ...slot,
          availabilityText: 'Còn 1 tối',
          tone: 'limited',
          remainingSeats: 8,
          occupiedSeats: [],
        };
      }
    }
    if (dateKey === 'saturday') {
      if (slot.id === 'slot-1800') {
        return {
          ...slot,
          availabilityText: 'Sắp kín bàn',
          tone: 'limited',
          remainingSeats: 1,
          occupiedSeats: [1, 2, 3, 4, 5, 7, 8],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: 'Đã kín',
          tone: 'full',
          remainingSeats: 0,
          occupiedSeats: [1, 2, 3, 4, 5, 6, 7, 8],
        };
      }
      if (slot.id === 'slot-chef') {
        return {
          ...slot,
          availabilityText: 'Đã kín',
          tone: 'full',
          remainingSeats: 0,
          occupiedSeats: [1, 2, 3, 4, 5, 6, 7, 8],
        };
      }
    }
    if (dateKey === 'sunday') {
      if (slot.id === 'slot-1800') {
        return {
          ...slot,
          availabilityText: 'Còn 6 chỗ',
          tone: 'open',
          remainingSeats: 6,
          occupiedSeats: [1, 2],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: 'Còn 3 chỗ',
          tone: 'open',
          remainingSeats: 3,
          occupiedSeats: [1, 2, 6, 7, 8],
        };
      }
    }
    return slot;
  });
}

export function buildAvailabilityVerdict(slots: SeatingSlot[], dateKey: DateKey): string {
  const dateLabel = DATE_OPTIONS.find((d) => d.value === dateKey)?.shortLabel ?? 'Tối nay';
  const s18 = slots.find((s) => s.id === 'slot-1800');
  const s20 = slots.find((s) => s.id === 'slot-2030');
  const totalMain = (s18?.remainingSeats ?? 0) + (s20?.remainingSeats ?? 0);

  if (totalMain === 0) {
    return `${dateLabel} đã kín cả hai đợt quầy chính — bạn có thể chọn ngày kế tiếp.`;
  }
  if ((s18?.remainingSeats ?? 0) >= 2 && (s20?.remainingSeats ?? 0) >= 2) {
    return `${dateLabel} còn ${totalMain} chỗ ở hai đợt 18:00 & 20:30 — thoải mái chọn ghế giữa chính diện bếp than.`;
  }
  if ((s18?.remainingSeats ?? 0) >= 2) {
    return `${dateLabel} còn ${totalMain} chỗ tại quầy chính — đợt 18:00 còn ${s18?.remainingSeats} ghế liền kề phù hợp nhóm 2 người.`;
  }
  if ((s20?.remainingSeats ?? 0) >= 2) {
    return `${dateLabel} còn ${totalMain} chỗ tại quầy chính — đợt 20:30 phù hợp cho 2 khách muốn dùng bữa muộn.`;
  }
  return `${dateLabel} chỉ còn ${totalMain} ghế lẻ duy nhất ở đợt 18:00 — nên giữ chỗ sớm trước 16:00.`;
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}
