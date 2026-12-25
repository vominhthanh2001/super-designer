import heroCounterImg from '../assets/hero-counter.jpg';
import courseSeabassImg from '../assets/course-seabass.jpg';
import courseDuckImg from '../assets/course-duck.jpg';
import craftTeaImg from '../assets/craft-tea.jpg';

export type SeasonId = 'mua-ha' | 'mua-thu';

export type CourseCategory = 'all' | 'bien-mien-trung' | 'bep-than-hoa' | 'tra-trang-mieng';

export interface CourseItem {
  id: string;
  orderCode: string;
  name: string;
  shortNote: string;
  category: Exclude<CourseCategory, 'all'>;
  categoryLabel: string;
  image: string;
  objectPosition?: string;
  provenance: string;
  temperature: string;
  pairing: string;
  allergens: string;
  containsSeafood: boolean;
  chefNote: string;
}

export interface CraftChapter {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  body: string;
  metricLabel: string;
  metricValue: string;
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
}

export interface SeasonMenuData {
  id: SeasonId;
  label: string;
  period: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  counterCaption: string;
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
    title: 'Nguyên liệu sáng sớm',
    subtitle: 'Chợ cá Thuận An & vườn thảo mộc Kim Long',
    body: 'Năm giờ sáng, cá vược câu tay từ thuyền lưới gần bờ được bọc lá chuối giữ lạnh tự nhiên ở 2°C. Từng cọng rau thơm, hoa bưởi và củ sen Tịnh Tâm chỉ hái đủ cho 16 thực khách trong buổi tối cùng ngày.',
    metricLabel: 'Nhiệt ủ thịt cá',
    metricValue: '02.5 °C · 14 giờ',
    image: courseSeabassImg,
    caption: 'Sơ chế thịt cá vược tự nhiên trước khi áp da trên than đỏ',
  },
  {
    id: 'lua-than',
    indexLabel: '02',
    title: 'Lửa than binchotan',
    subtitle: 'Ổn nhiệt than hoa & khói rơm nếp Huế',
    body: 'Không dùng ngọn lửa lớn, bếp trưởng điều tiết bức xạ hồng ngoại từ than trắng ở 680°C để da vịt cỏ nổ giòn mỏng như giấy, bên trong vẫn giữ sắc hồng mọng nước và thoáng mùi rơm nếp đầu mùa.',
    metricLabel: 'Tâm than hồng ngoại',
    metricValue: '680 °C · 4 phút 20',
    image: courseDuckImg,
    caption: 'Ức vịt cỏ hun khói rơm nếp cùng củ sen nướng mật rừng',
  },
  {
    id: 'tuan-tra',
    indexLabel: '03',
    title: 'Tuần trà kết vị',
    subtitle: 'Trà gạo lứt rang & nhụy sen hồ Tịnh Tâm',
    body: 'Khép lại hành trình 6 món bằng ấm đất nung thủ công rót nước suối 84°C. Hạt gạo lứt đỏ rang chậm hòa cùng nhụy sen ướp sương đêm giúp vòm miệng thanh sạch, giữ dư vị ấm áp trước khi rời quầy gỗ óc chó.',
    metricLabel: 'Nhiệt nước hãm trà',
    metricValue: '84 °C · 90 giây',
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
      'Sáu món ăn chuẩn bị trực tiếp sau quầy gỗ óc chó tám chỗ. Chắt lọc hải sản biển miền Trung, lửa than hoa tĩnh lặng và hương trà bản địa.',
    counterCaption: 'Quầy gỗ óc chó & đá travertine · 8 ghế trực diện bếp trưởng',
    menuPriceVnd: 2450000,
    courses: [
      {
        id: 'ha-01',
        orderCode: 'Món 01',
        name: 'Cá vược Nha Trang áp than hoa',
        shortNote: 'Nước dashi hoa bưởi, dầu lá chanh ép lạnh, gừng non',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        provenance: 'Cá vược câu tay vùng biển Hòn Tre, Nha Trang',
        temperature: 'Phục vụ 14 °C · Áp da 650 °C (12 giây)',
        pairing: 'Trà ô long sương mù A Lưới ủ lạnh 12 giờ',
        allergens: 'Cá biển tự nhiên, nước tương ủ đậu nành',
        containsSeafood: true,
        chefNote:
          'Phần da cá được lau khô hoàn toàn và chạm trực tiếp vào thanh than binchotan đang rực để lớp mỡ dưới da tan nhẹ, cân bằng vị thanh của nước dùng hoa bưởi Kim Long.',
      },
      {
        id: 'ha-02',
        orderCode: 'Món 02',
        name: 'Sò điệp Lăng Cô ướp muối Sa Huỳnh',
        shortNote: 'Bọt thanh trà Thủy Biều, dầu hành lá, muối biển sấy',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '42% 30%',
        provenance: 'Đầm Lập An, Lăng Cô · Muối hạt Sa Huỳnh',
        temperature: 'Phục vụ 16 °C · Ủ muối khô 45 phút',
        pairing: 'Rượu mơ lên men thủ công Phong Điền (11%)',
        allergens: 'Động vật thân mềm hai mảnh vỏ',
        containsSeafood: true,
        chefNote:
          'Sò điệp tách vỏ ngay trước đợt phục vụ, rắc tinh thể muối Sa Huỳnh phơi nắng và lớp bọt vỏ thanh trà tạo dư vị mặn dịu kèm mùi tinh dầu vỏ quả.',
      },
      {
        id: 'ha-03',
        orderCode: 'Món 03',
        name: 'Ức vịt cỏ Huế hun khói rơm nếp',
        shortNote: 'Củ sen nướng, sốt mật ong rừng A Lưới, tiêu xanh',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        provenance: 'Vịt cỏ thả đồng Quảng Điền · Củ sen hồ Tịnh Tâm',
        temperature: 'Tâm thịt 56 °C · Nghỉ nhiệt 9 phút trên gỗ',
        pairing: 'Pinot Noir ủ thùng sồi cũ hoặc trà phổ nhĩ chín',
        allergens: 'Mật ong tự nhiên, tiêu hạt',
        containsSeafood: false,
        chefNote:
          'Ức vịt treo khô 5 ngày trong tủ kiểm soát độ ẩm 76% giúp bề mặt da săn chắc, sau đó nướng chậm trên than hoa và phết lớp mật ong rừng cô đặc.',
      },
      {
        id: 'ha-04',
        orderCode: 'Món 04',
        name: 'Củ sen Tịnh Tâm om nước cốt xương hầm',
        shortNote: 'Ổn nhiệt than hoa, tương đậu nành ủ 24 tháng, lá kinh giới',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '66% 52%',
        provenance: 'Hồ Tịnh Tâm, Kinh thành Huế · Tương làng Chuồn',
        temperature: 'Ổn nhiệt 88 °C trong 3 giờ · Xém cạnh than đỏ',
        pairing: 'Rượu ủ gạo lứt đỏ nếp than (13.5%)',
        allergens: 'Đậu nành lên men tự nhiên',
        containsSeafood: false,
        chefNote:
          'Củ sen non vừa giữ độ giòn bùi vừa thấm sâu nước cốt vịt hầm trong veo, kết thúc bằng 30 giây áp vỉ than để dậy mùi caramel nhẹ.',
      },
      {
        id: 'ha-05',
        orderCode: 'Món 05',
        name: 'Trà gạo lứt rang ủ nhụy sen',
        shortNote: 'Nước suối khoáng 84°C, ấm đất nung Phước Tích',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        provenance: 'Gạo lứt đỏ Phú Lộc · Nhụy sen sớm Tịnh Tâm',
        temperature: 'Nước hãm 84 °C · Rót hai tuần trà nối tiếp',
        pairing: 'Phục vụ nguyên bản cùng bánh đậu xanh trái cây nhỏ',
        allergens: 'Không chứa dị ứng nguyên phổ biến',
        containsSeafood: false,
        chefNote:
          'Ấm đất nung không tráng men của làng gốm Phước Tích giúp giữ nhiệt êm và làm mềm khoáng chất trong nước, tôn lên hương rang bùi mộc mạc.',
      },
      {
        id: 'ha-06',
        orderCode: 'Món 06',
        name: 'Rượu ủ gạo lứt & Kem hạt sen nướng',
        shortNote: 'Sốt đường thốt nốt, cốm rang giòn, muối hoa',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 68%',
        provenance: 'Hạt sen tươi Huế · Men gạo lứt ủ 6 tháng tại bếp',
        temperature: 'Phục vụ -6 °C · Rưới rượu gạo 18 °C tại bàn',
        pairing: 'Trà sen tuyết ủ nóng kết thúc thực đơn',
        allergens: 'Sữa tươi hữu cơ, vết cồn nhẹ từ rượu gạo ủ',
        containsSeafood: false,
        chefNote:
          'Vị bùi ngọt dịu của hạt sen nướng cân bằng bằng vài giọt rượu gạo lứt ủ lâu năm có độ chua thanh nhẹ, không dùng đường tinh luyện.',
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
      },
      {
        id: 'slot-private',
        timeCode: 'Thư phòng Trà',
        label: 'Phòng riêng tối đa 4 khách',
        spaceName: 'Bàn đá travertine nhìn sân trong',
        capacityNote: 'Dành cho khách hội viên Sương Bếp',
        availabilityText: 'Quyền hội viên',
        tone: 'member',
        remainingSeats: 0,
        priceVnd: 3100000,
        pairingVnd: 1200000,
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
      'Sáu chương ẩm thực sâu vị hơn với cá biển nước lạnh, thịt vịt cỏ ủ gió và rượu gạo lứt nấu chậm, thưởng thức trọn vẹn quanh quầy bếp mở.',
    counterCaption: 'Không gian quầy 8 chỗ · Ánh đèn ấm buổi tối mùa mưa Huế',
    menuPriceVnd: 2650000,
    courses: [
      {
        id: 'thu-01',
        orderCode: 'Món 01',
        name: 'Cá hồng mi Thuận An ủ rong biển',
        shortNote: 'Nước dùng nấm tràm, dầu gừng nướng, tiêu sọ',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        provenance: 'Biển Thuận An · Nấm tràm rừng ngập mặn Phú Lộc',
        temperature: 'Phục vụ 16 °C · Ủ rong kombu 18 giờ',
        pairing: 'Trà bạch trà Shan Tuyết ủ nguội',
        allergens: 'Cá biển tự nhiên',
        containsSeafood: true,
        chefNote:
          'Vị đắng thanh đặc trưng của nấm tràm đầu mùa mưa Huế được làm dịu bằng nước cốt xương cá hầm trong, mở vị nhẹ nhàng cho thực đơn thu.',
      },
      {
        id: 'thu-02',
        orderCode: 'Món 02',
        name: 'Mực ống Đà Nẵng khò than trắng',
        shortNote: 'Sốt gan mực lên men, tỏi Lý Sơn sấy chậm, lá tía tô',
        category: 'bien-mien-trung',
        categoryLabel: 'Biển miền Trung',
        image: courseSeabassImg,
        objectPosition: '46% 36%',
        provenance: 'Vịnh Đà Nẵng · Tỏi cô đơn Lý Sơn',
        temperature: 'Phục vụ 42 °C · Khò than 700 °C trong 18 giây',
        pairing: 'Rượu nếp cái hoa vàng ủ chum sành (14%)',
        allergens: 'Hải sản thân mềm',
        containsSeafood: true,
        chefNote:
          'Khứa vảy rồng siêu mảnh trên thân mực để mặt ngoài giòn khói trong khi phần lõi vẫn dẻo ngọt tự nhiên.',
      },
      {
        id: 'thu-03',
        orderCode: 'Món 03',
        name: 'Ức vịt cỏ Huế nướng quế Trà My',
        shortNote: 'Ổn nhiệt than hoa, củ sen áp chảo, sốt mận khô',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        provenance: 'Quảng Điền · Vỏ quế rừng Trà My',
        temperature: 'Tâm thịt 57 °C · Xông vỏ quế 40 giây',
        pairing: 'Trà ô long nướng than đậm hoặc vang đỏ nhẹ',
        allergens: 'Mật ong rừng, gia vị quế hồi',
        containsSeafood: false,
        chefNote:
          'Một mảnh nhỏ vỏ quế Trà My đặt góc bếp than tỏa hương trầm ấm, quyện vào lớp da vịt giòn tan và vị chua thanh của mận rừng ninh chậm.',
      },
      {
        id: 'thu-04',
        orderCode: 'Món 04',
        name: 'Nấm hương rừng & Củ sen nướng tương',
        shortNote: 'Bơ thảo mộc lên men, dầu mè đen rang tay',
        category: 'bep-than-hoa',
        categoryLabel: 'Bếp than hoa',
        image: courseDuckImg,
        objectPosition: '64% 50%',
        provenance: 'Rừng Bạch Mã · Tương đậu ủ chum làng cổ',
        temperature: 'Phục vụ 68 °C trực tiếp từ vỉ gốm',
        pairing: 'Rượu ủ gạo lứt nếp cẩm (13%)',
        allergens: 'Đậu nành, hạt mè đen',
        containsSeafood: false,
        chefNote:
          'Mũ nấm hương dày giữ trọn nước ngọt bên trong khi nướng trên vỉ đất nung, rưới nhẹ dầu mè đen vừa ép ấm.',
      },
      {
        id: 'thu-05',
        orderCode: 'Món 05',
        name: 'Trà trầm hương gạo rang cổ điển',
        shortNote: 'Hạt gạo tám thơm rang sẫm, nước suối 86°C',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        provenance: 'Thủy Xuân, Huế · Ấm đất nung Phước Tích',
        temperature: 'Nước hãm 86 °C · Rót hai tuần liền',
        pairing: 'Phục vụ cùng mứt gừng Huế thái lát mỏng',
        allergens: 'Không chứa dị ứng nguyên phổ biến',
        containsSeafood: false,
        chefNote:
          'Tuần trà thu dùng độ rang sâu hơn để tạo mùi bánh mì nướng và gỗ ấm, giúp thư giãn trước khi bước ra làn mưa tối.',
      },
      {
        id: 'thu-06',
        orderCode: 'Món 06',
        name: 'Rượu ủ gạo lứt & Bánh mật hạt dẻ',
        shortNote: 'Kem sữa nướng than, mật mía cô đặc, hạt dẻ rang',
        category: 'tra-trang-mieng',
        categoryLabel: 'Trà & Tráng miệng',
        image: craftTeaImg,
        objectPosition: '50% 66%',
        provenance: 'Mật mía Quảng Ngãi · Rượu gạo ủ tại Sương Bếp',
        temperature: 'Bánh ấm 48 °C · Kem lạnh -5 °C',
        pairing: 'Trà đen cổ thụ Tây Giang hãm nhẹ',
        allergens: 'Sữa, trứng gà thả vườn, hạt cây',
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
        capacityNote: '6 món mùa thu · 120 phút',
        availabilityText: 'Còn 4 chỗ',
        tone: 'open',
        remainingSeats: 4,
        priceVnd: 2650000,
        pairingVnd: 1050000,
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
      },
      {
        id: 'slot-private',
        timeCode: 'Thư phòng Trà',
        label: 'Phòng riêng tối đa 4 khách',
        spaceName: 'Bàn đá travertine nhìn sân trong',
        capacityNote: 'Dành cho khách hội viên Sương Bếp',
        availabilityText: 'Quyền hội viên',
        tone: 'member',
        remainingSeats: 0,
        priceVnd: 3350000,
        pairingVnd: 1300000,
      },
    ],
  },
};

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}
