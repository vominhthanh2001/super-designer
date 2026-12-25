import heroStudioImg from '../assets/hero-studio.jpg';
import craftClayImg from '../assets/craft-clay.jpg';
import craftKilnImg from '../assets/craft-kiln.jpg';
import workshopSessionImg from '../assets/workshop-session.jpg';
import prodTeasetImg from '../assets/prod-teaset.jpg';
import prodMugImg from '../assets/prod-mug.jpg';
import prodVaseImg from '../assets/prod-vase.jpg';
import prodBowlImg from '../assets/prod-bowl.jpg';
import prodPouroverImg from '../assets/prod-pourover.jpg';
import prodIncenseImg from '../assets/prod-incense.jpg';
import prodPitcherImg from '../assets/prod-pitcher.jpg';
import prodPlateImg from '../assets/prod-plate.jpg';

export type ProductCategory = 'all' | 'cup-bowl' | 'vase' | 'tea' | 'plate-tray';
export type GlazeFamily = 'all' | 'tro-cui' | 'sat-nung' | 'ngoc-reu' | 'kem-ran';
export type WorkshopType = 'all' | 'hand-build' | 'wheel' | 'glaze-paint';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  glaze: Exclude<GlazeFamily, 'all'>;
  glazeLabel: string;
  price: number;
  stock: number;
  dimensions: string;
  weight: string;
  firingTemp: string;
  clayBody: string;
  image: string;
  batchDate: string;
  story: string;
  careNote: string;
  isFeatured?: boolean;
}

export interface GlazeInfo {
  id: Exclude<GlazeFamily, 'all'>;
  name: string;
  swatch: string;
  swatchBorder: string;
  temp: string;
  origin: string;
  finish: string;
  description: string;
}

export interface StoryChapter {
  id: string;
  index: string;
  title: string;
  metric: string;
  summary: string;
  detail: string;
  image: string;
  caption: string;
}

export interface WorkshopSession {
  id: string;
  code: string;
  title: string;
  type: Exclude<WorkshopType, 'all'>;
  typeLabel: string;
  dayLabel: string;
  dateLabel: string;
  timeRange: string;
  instructor: string;
  duration: string;
  fee: number;
  capacity: number;
  remaining: number;
  level: string;
  includes: string;
}

export interface KilnServiceRow {
  id: string;
  code: string;
  name: string;
  sizeSpec: string;
  firingType: string;
  temp: string;
  turnaround: string;
  price: number;
  status: 'ready' | 'shared' | 'reserve';
  statusLabel: string;
  note: string;
}

export const STUDIO_MEDIA = {
  hero: heroStudioImg,
  workshop: workshopSessionImg,
};

export const GLAZE_FAMILIES: GlazeInfo[] = [
  {
    id: 'tro-cui',
    name: 'Men Tro Củi',
    swatch: '#D4C8B4',
    swatchBorder: '#B3A48E',
    temp: '1.240°C',
    origin: 'Tro thông già Đà Lạt',
    finish: 'Mờ nhẹ, chấm khoáng',
    description:
      'Lọc từ tro củi thông thu tại đồi Cầu Đất, chảy tự nhiên thành những đốm nâu ấm không lặp lại.',
  },
  {
    id: 'sat-nung',
    name: 'Men Sắt Nung',
    swatch: '#5C3A2B',
    swatchBorder: '#42281D',
    temp: '1.250°C',
    origin: 'Oxit sắt đất đỏ bazan',
    finish: 'Nâu trầm, ánh gỉ đỏ',
    description:
      'Lấy sắc từ lớp đất đỏ cao nguyên. Viền miệng mỏng dần để lộ sắc đỏ đất nung khi ánh sáng chiếu xiên.',
  },
  {
    id: 'ngoc-reu',
    name: 'Men Ngọc Rêu',
    swatch: '#7F8E7B',
    swatchBorder: '#606D5D',
    temp: '1.230°C',
    origin: 'Tro trấu & khoáng đá',
    finish: 'Mềm ẩm, ngả nâu cạnh gân',
    description:
      'Gợi màu rêu đá ẩm sau cơn mưa chiều phố núi, trầm tĩnh khi đặt cạnh hoa khô hay bàn trà gỗ.',
  },
  {
    id: 'kem-ran',
    name: 'Men Kem Rạn',
    swatch: '#E9E0D0',
    swatchBorder: '#C7B8A0',
    temp: '1.220°C',
    origin: 'Trường thạch & cao lanh',
    finish: 'Rạn tơ mịn, bóng lụa',
    description:
      'Vết rạn mảnh tự sinh lúc lò nguội chậm, càng dùng pha trà hay ăn uống càng lên màu thời gian.',
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'dat-set',
    index: '01',
    title: 'Đất sét cao nguyên',
    metric: '15 ngày ủ ẩm',
    summary:
      'Đất sét trắng Bảo Lộc phối cùng đất đỏ bazan ít sắt để giữ độ đứng và cảm giác thô ấm khi chạm tay.',
    detail:
      'Mỗi mẻ đất được lọc bỏ sạn thô, phơi se trong bóng râm rồi nhào kỹ bằng tay trước khi lên bàn xoay. Sương lạnh Đà Lạt giúp đất khô chậm và đều, hạn chế cong vênh ở thành ly mỏng.',
    image: craftClayImg,
    caption: 'Bàn xoay tay tại gian trước — nắng sáng chiếu qua ô cửa gỗ thông',
  },
  {
    id: 'nuoc-men',
    index: '02',
    title: 'Nước men tro củi',
    metric: '4 dòng men gốc',
    summary:
      'Không pha màu công nghiệp; sắc men đến từ tro thông già, tro trấu và đất bazan rửa kỹ qua nhiều nước.',
    detail:
      'Từng hũ men được ngâm ủ và khuấy đều trước giờ nhúng. Chỉ cần chênh vài giây giữ tay trong chậu men hay độ dày cốt đất khác đi đôi ly, màu thành phẩm ra lò đã mang nét riêng biệt.',
    image: prodTeasetImg,
    caption: 'Bề mặt men tro củi chấm khoáng ấm trên các chén trà vừa dỡ lò',
  },
  {
    id: 'lo-nung',
    index: '03',
    title: 'Lò nung 1.240°C',
    metric: '36 giờ nung & nguội',
    summary:
      'Lò nung hai chặng: nung mộc 900°C để giữ dáng, sau đó tráng men và nung kết khối ở 1.220–1.250°C.',
    detail:
      'Mỗi cuối tuần chúng mình dỡ lò một lần. Sau khi tắt lửa, cửa lò luôn đóng kín thêm hơn 18 giờ để nhiệt hạ từ từ, giúp gốm đanh chắc, không rạn sốc và an toàn với nước sôi hằng ngày.',
    image: craftKilnImg,
    caption: 'Kệ gạch chịu lửa bên trong lò sau mẻ nung kết khối 1.240°C',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p-teaset-tro',
    sku: 'MS-AM-01',
    name: 'Bộ ly & chén trà nung củi (lò Mimosa)',
    category: 'tea',
    categoryLabel: 'Ấm trà',
    glaze: 'tro-cui',
    glazeLabel: 'Men Tro Củi',
    price: 890000,
    stock: 4,
    dimensions: 'Ly Ø7,5 × C8cm · Chén Ø9cm',
    weight: '680g cả bộ',
    firingTemp: '1.240°C',
    clayBody: 'Đất sành thô Bảo Lộc',
    image: prodTeasetImg,
    batchDate: '2026-12-20',
    story:
      'Những chén trà và ly rót chọn từ mẻ lò nung củi tháng 12. Lớp tro thông tự tan tạo vệt nâu ấm ở viền miệng và chân đế không lặp lại.',
    careNote: 'Tráng nước ấm trước khi pha; rửa tay bằng nước sạch và úp ráo tự nhiên.',
    isFeatured: true,
  },
  {
    id: 'p-mug-sat',
    sku: 'MS-LY-02',
    name: 'Đôi chén espresso không quai đất đỏ',
    category: 'cup-bowl',
    categoryLabel: 'Ly & chén',
    glaze: 'sat-nung',
    glazeLabel: 'Men Sắt Nung',
    price: 380000,
    stock: 11,
    dimensions: 'Ø6,8 × C6cm · 110ml/chén',
    weight: '165g/chén',
    firingTemp: '1.250°C',
    clayBody: 'Đất đỏ pha sành',
    image: prodMugImg,
    batchDate: '2026-12-22',
    story:
      'Thành chén dày vừa phải giữ nóng tốt cho espresso hay trà đặc buổi sáng. Men sắt nung mờ tạo cảm giác chắc tay, mộc mạc.',
    careNote: 'An toàn với máy rửa chén và lò vi sóng; tránh thay đổi nhiệt đột ngột.',
  },
  {
    id: 'p-vase-reu',
    sku: 'MS-BH-03',
    name: 'Bình hoa cổ nghiêng dáng bất đối xứng',
    category: 'vase',
    categoryLabel: 'Bình hoa',
    glaze: 'ngoc-reu',
    glazeLabel: 'Men Ngọc Rêu',
    price: 620000,
    stock: 2,
    dimensions: 'Ø13 × C24cm · Miệng Ø5,5cm',
    weight: '940g',
    firingTemp: '1.230°C',
    clayBody: 'Đất sét trắng mịn',
    image: prodVaseImg,
    batchDate: '2026-12-19',
    story:
      'Bóp lệch nhẹ cổ bình khi đất còn ướt để giữ vững một cành thông, khuynh diệp khô hoặc hai nhánh hoa dại ven đường.',
    careNote: 'Lòng trong đã tráng men kín nước; có thể cắm hoa tươi hoặc hoa khô.',
  },
  {
    id: 'p-bowl-kem',
    sku: 'MS-CH-04',
    name: 'Bộ 4 chén cơm & đĩa chấm chân mộc',
    category: 'cup-bowl',
    categoryLabel: 'Ly & chén',
    glaze: 'kem-ran',
    glazeLabel: 'Men Kem Rạn',
    price: 540000,
    stock: 7,
    dimensions: 'Chén Ø11,5 × C6cm · Đĩa Ø8cm',
    weight: '820g cả bộ',
    firingTemp: '1.220°C',
    clayBody: 'Cao lanh & đất sành xám',
    image: prodBowlImg,
    batchDate: '2026-12-21',
    story:
      'Chân chén tiện sâu vừa lòng bàn tay, chừa viền đất mộc không men chống trơn trượt khi đặt lên mâm gỗ.',
    careNote: 'Rửa sạch ngay sau khi đựng món nhiều màu để giữ đường rạn tự nhiên.',
  },
  {
    id: 'p-pourover-tro',
    sku: 'MS-AM-05',
    name: 'Phễu pha cà phê pour-over & bình hứng',
    category: 'tea',
    categoryLabel: 'Ấm trà',
    glaze: 'tro-cui',
    glazeLabel: 'Men Tro Củi',
    price: 760000,
    stock: 5,
    dimensions: 'Bình 450ml · Phễu giấy V60-02',
    weight: '610g',
    firingTemp: '1.240°C',
    clayBody: 'Đất sành hạt mịn',
    image: prodPouroverImg,
    batchDate: '2026-12-22',
    story:
      'Rãnh xoắn bên trong phễu giúp thoát khí đều khi ủ hạt Arabica rang nhẹ. Thành bình dày giữ cà phê ấm lâu trong tiết trời se lạnh.',
    careNote: 'Dùng chung giấy lọc hình nón cỡ 02 thông dụng.',
  },
  {
    id: 'p-incense-sat',
    sku: 'MS-DK-06',
    name: 'Khay trầm mộc & đôi chén rượu nhỏ',
    category: 'plate-tray',
    categoryLabel: 'Đĩa & khay',
    glaze: 'sat-nung',
    glazeLabel: 'Men Sắt Nung',
    price: 420000,
    stock: 6,
    dimensions: 'Khay 20 × 8cm · Chén 45ml',
    weight: '430g',
    firingTemp: '1.250°C',
    clayBody: 'Đất đỏ bazan & sành nâu',
    image: prodIncenseImg,
    batchDate: '2026-12-18',
    story:
      'Nặn tay từ tấm đất cắt cạnh tự nhiên, lòng khay trũng nhẹ hứng trọn tàn trầm nụ hay trầm que không bay bụi.',
    careNote: 'Lau khô bằng khăn mềm sau mỗi lần dùng trầm.',
  },
  {
    id: 'p-pitcher-reu',
    sku: 'MS-AM-07',
    name: 'Bình rót trà & sữa tươi mỏ vịt',
    category: 'tea',
    categoryLabel: 'Ấm trà',
    glaze: 'ngoc-reu',
    glazeLabel: 'Men Ngọc Rêu',
    price: 340000,
    stock: 0,
    dimensions: 'Ø9 × C12cm · 320ml',
    weight: '310g',
    firingTemp: '1.230°C',
    clayBody: 'Đất sét trắng Bảo Lộc',
    image: prodPitcherImg,
    batchDate: '2026-12-10',
    story:
      'Miệng rót bấm tay dứt khoát, thích hợp dùng làm bình rót sữa lạnh hoặc tống chia trà cho 3–4 người ngồi quây quần.',
    careNote: 'Đang chờ mẻ lò cuối tháng 12; bạn có thể nhấn xem để đặt trước.',
  },
  {
    id: 'p-plate-kem',
    sku: 'MS-DK-08',
    name: 'Cặp đĩa ăn sâu lòng viền nâu sắt',
    category: 'plate-tray',
    categoryLabel: 'Đĩa & khay',
    glaze: 'kem-ran',
    glazeLabel: 'Men Kem Rạn',
    price: 490000,
    stock: 3,
    dimensions: 'Ø22 × C4,5cm',
    weight: '520g/đĩa',
    firingTemp: '1.220°C',
    clayBody: 'Đất sành kem hạt nhỏ',
    image: prodPlateImg,
    batchDate: '2026-12-23',
    story:
      'Viền đĩa quét tay một nét oxit sắt mỏng trước khi vào lò. Lòng sâu đựng gọn các món mì, súp hay salad vườn Đà Lạt.',
    careNote: 'Xếp chồng gọn gàng; hạn chế cọ rửa bằng búi thép cứng.',
  },
];

export const WORKSHOP_SESSIONS: WorkshopSession[] = [
  {
    id: 'ws-01',
    code: 'WS-T7S',
    title: 'Nặn tay buổi sáng — Ly trà & đĩa lót',
    type: 'hand-build',
    typeLabel: 'Nặn tay',
    dayLabel: 'Thứ Bảy',
    dateLabel: '26/12/2026',
    timeRange: '09:00 – 11:30',
    instructor: 'Chị Nguyễn Thảo Vy',
    duration: '2,5 giờ',
    fee: 420000,
    capacity: 10,
    remaining: 4,
    level: 'Người mới bắt đầu',
    includes: '500g đất sét, trà nóng, 1 lần nung mộc + tráng men',
  },
  {
    id: 'ws-02',
    code: 'WS-T7C',
    title: 'Làm quen bàn xoay — Chén cơm & ly thấp',
    type: 'wheel',
    typeLabel: 'Bàn xoay',
    dayLabel: 'Thứ Bảy',
    dateLabel: '26/12/2026',
    timeRange: '14:00 – 16:30',
    instructor: 'Nghệ nhân Trần Minh Tấn',
    duration: '2,5 giờ',
    fee: 520000,
    capacity: 6,
    remaining: 1,
    level: 'Tối đa 6 học viên',
    includes: '1kg đất sét, kèm 1–1 tại bàn xoay, tạp dề vải lanh',
  },
  {
    id: 'ws-03',
    code: 'WS-CNS',
    title: 'Vẽ màu & nhúng men tro trên phôi mộc',
    type: 'glaze-paint',
    typeLabel: 'Vẽ men',
    dayLabel: 'Chủ Nhật',
    dateLabel: '27/12/2026',
    timeRange: '09:30 – 11:30',
    instructor: 'Anh Phạm Đức Huy',
    duration: '2 giờ',
    fee: 380000,
    capacity: 8,
    remaining: 5,
    level: 'Mọi lứa tuổi (trẻ em ≥ 8 tuổi)',
    includes: '1 phôi chén/ly nung mộc sẵn, bộ màu oxit & 4 dòng men xưởng',
  },
  {
    id: 'ws-04',
    code: 'WS-CNC',
    title: 'Bàn xoay chiều chủ nhật — Dáng bình hoa mini',
    type: 'wheel',
    typeLabel: 'Bàn xoay',
    dayLabel: 'Chủ Nhật',
    dateLabel: '27/12/2026',
    timeRange: '14:30 – 17:00',
    instructor: 'Nghệ nhân Trần Minh Tấn',
    duration: '2,5 giờ',
    fee: 560000,
    capacity: 6,
    remaining: 0,
    level: 'Đã quen cơ bản hoặc muốn thử sức',
    includes: '1,2kg đất sét, trà ô long, hoàn thiện nung 1.240°C',
  },
  {
    id: 'ws-05',
    code: 'WS-T7N',
    title: 'Nặn tay cuối năm — Khay trầm & chén nhỏ',
    type: 'hand-build',
    typeLabel: 'Nặn tay',
    dayLabel: 'Thứ Bảy',
    dateLabel: '02/01/2027',
    timeRange: '14:00 – 16:30',
    instructor: 'Chị Nguyễn Thảo Vy',
    duration: '2,5 giờ',
    fee: 450000,
    capacity: 10,
    remaining: 7,
    level: 'Người mới bắt đầu',
    includes: '600g đất sét đỏ bazan, bộ dụng cụ tre, nung gửi về tận nhà',
  },
  {
    id: 'ws-06',
    code: 'WS-CNN',
    title: 'Vẽ men tự do trên đĩa ăn sâu lòng',
    type: 'glaze-paint',
    typeLabel: 'Vẽ men',
    dayLabel: 'Chủ Nhật',
    dateLabel: '03/01/2027',
    timeRange: '09:30 – 11:30',
    instructor: 'Anh Phạm Đức Huy',
    duration: '2 giờ',
    fee: 410000,
    capacity: 8,
    remaining: 2,
    level: 'Người mới bắt đầu',
    includes: '1 đĩa Ø20cm nung mộc, cọ vẽ mực sắt & nhúng men kem rạn',
  },
];

export const KILN_SERVICE_ROWS: KilnServiceRow[] = [
  {
    id: 'kl-01',
    code: 'NG-M01',
    name: 'Nung mộc (Bisque) cỡ nhỏ',
    sizeSpec: 'Dưới 10cm (chén trà, tượng nhỏ)',
    firingType: 'Nung mộc',
    temp: '900°C',
    turnaround: '3–4 ngày',
    price: 25000,
    status: 'ready',
    statusLabel: 'Nhận ngay',
    note: 'Nhận ghép lò hằng tuần; đất phải khô kiệt hoàn toàn.',
  },
  {
    id: 'kl-02',
    code: 'NG-M02',
    name: 'Nung mộc (Bisque) cỡ vừa',
    sizeSpec: '10 – 18cm (ly, bát, bình thấp)',
    firingType: 'Nung mộc',
    temp: '900°C',
    turnaround: '3–4 ngày',
    price: 45000,
    status: 'ready',
    statusLabel: 'Nhận ngay',
    note: 'Kiểm tra độ dày đáy dưới 1,5cm để tránh nứt khi lên nhiệt.',
  },
  {
    id: 'kl-03',
    code: 'NG-G01',
    name: 'Nung men cao lửa cỡ nhỏ',
    sizeSpec: 'Dưới 10cm (chưa gồm men)',
    firingType: 'Nung men',
    temp: '1.240°C',
    turnaround: '5–7 ngày',
    price: 40000,
    status: 'shared',
    statusLabel: 'Đợi ghép lò',
    note: 'Chừa sạch men tối thiểu 5mm ở chân đế trước khi mang tới.',
  },
  {
    id: 'kl-04',
    code: 'NG-G02',
    name: 'Nung men cao lửa cỡ vừa',
    sizeSpec: '10 – 18cm (ly, chén, đĩa Ø18)',
    firingType: 'Nung men',
    temp: '1.240°C',
    turnaround: '5–7 ngày',
    price: 70000,
    status: 'shared',
    statusLabel: 'Đợi ghép lò',
    note: 'Áp dụng cho đất sành chịu lửa từ 1.220°C trở lên.',
  },
  {
    id: 'kl-05',
    code: 'NG-G03',
    name: 'Nung men cao lửa cỡ lớn',
    sizeSpec: '18 – 28cm (bình hoa, tô lớn)',
    firingType: 'Nung men',
    temp: '1.240°C',
    turnaround: '7–10 ngày',
    price: 120000,
    status: 'reserve',
    statusLabel: 'Hẹn trước',
    note: 'Đo chiều cao & đường kính trước để xưởng sắp vị trí kệ lò.',
  },
  {
    id: 'kl-06',
    code: 'NG-K01',
    name: 'Thuê trọn 1 tầng kệ lò (42×42cm)',
    sizeSpec: 'Cao tối đa 22cm · ~8–14 món nhỏ',
    firingType: 'Trọn kệ',
    temp: '900–1.250°C',
    turnaround: '4–6 ngày',
    price: 380000,
    status: 'reserve',
    statusLabel: 'Hẹn trước',
    note: 'Tự chọn biểu đồ nhiệt cùng thợ lò, tối ưu cho học viên làm nhiều.',
  },
];

export const KILN_POLICIES = [
  {
    title: 'Đất sét & nguồn men tương thích',
    body: 'Xưởng nhận nung đất sành (stoneware) và cao lanh chịu nhiệt 1.220–1.260°C. Với đất nung thấp (earthenware), vui lòng báo trước để tách riêng mẻ nung 900–1.040°C nhằm tránh chảy hỏng kệ lò.',
  },
  {
    title: 'Độ khô & khoảng chừa men chân đế',
    body: 'Sản phẩm nung mộc phải phơi râm tối thiểu 5–7 ngày (khô hoàn toàn, chạm không còn mát tay). Sản phẩm nung men bắt buộc lau sạch men cách đáy 5mm để gốm không bám dính vào tấm kê.',
  },
  {
    title: 'Cam kết an toàn & rủi ro nung tự nhiên',
    body: 'Xưởng nâng niu từng món như sản phẩm của chính mình. Tuy nhiên nứt do bọt khí bên trong, ẩm sót hoặc men chảy ngoài dự tính từ nguyên liệu tự mang đến là rủi ro khách quan của nghề gốm.',
  },
];

export const STUDIO_CONTACT = {
  address: '42/7 Đường Mimosa, Phường 10, TP. Đà Lạt, Lâm Đồng',
  phone: '0263 3829 416',
  hotline: '0908 412 735',
  email: 'xuong@mocsuong.vn',
  coords: '11.9264° N, 108.4583° E',
  hours: [
    { days: 'Thứ Hai – Thứ Sáu', time: '09:00 – 18:00', note: 'Mở cửa tiệm & nhận gửi nung' },
    { days: 'Thứ Bảy – Chủ Nhật', time: '08:30 – 19:00', note: 'Tiệm gốm & lịch workshop' },
    { days: 'Nhóm riêng ≥ 6 người', time: 'Theo lịch hẹn', note: 'Nhắn trước 3 ngày làm việc' },
  ],
};
