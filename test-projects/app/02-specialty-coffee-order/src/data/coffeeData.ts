export type DrinkCategory = 'all' | 'milk-coffee' | 'cold-filter' | 'tea';

export type VesselArtworkId =
  | 'salted-cream'
  | 'cold-brew-orange'
  | 'oat-flat-white'
  | 'v60-carafe'
  | 'phin-suada'
  | 'oolong-apricot';

export type AvailabilityTone = 'popular' | 'regular' | 'limited' | 'sold-out';

export type SizeOptionId = 'S' | 'M' | 'L';
export type TempOptionId = 'hot' | 'less-ice' | 'regular-ice';
export type SugarOptionId = '0' | '30' | '50';
export type MilkOptionId = 'fresh' | 'oat';

export interface OptionChoice<T extends string> {
  id: T;
  label: string;
  shortLabel?: string;
  extraPrice: number;
}

export interface DrinkItem {
  id: string;
  name: string;
  tasteLine: string;
  category: Exclude<DrinkCategory, 'all'>;
  basePrice: number;
  availabilityLabel?: string;
  availabilityTone: AvailabilityTone;
  artwork: VesselArtworkId;
  supportsMilk: boolean;
  defaultSize: SizeOptionId;
  defaultTemp: TempOptionId;
  defaultSugar: SugarOptionId;
  defaultMilk: MilkOptionId;
  originSummary: string;
  storyNote: string;
}

export interface BranchInfo {
  id: string;
  shortName: string;
  name: string;
  distanceLabel: string;
  waitMinutes: number;
  waitLabel: string;
  crowdNote: string;
  hours: string;
  address: string;
  hotline: string;
}

export interface CartItem {
  key: string;
  drinkId: string;
  drinkName: string;
  artwork: VesselArtworkId;
  size: SizeOptionId;
  temp: TempOptionId;
  sugar: SugarOptionId;
  milk: MilkOptionId | null;
  unitPrice: number;
  quantity: number;
}

export interface OrderLineItem {
  name: string;
  summary: string;
  quantity: number;
  lineTotal: number;
}

export interface ActiveOrder {
  code: string;
  pickupNumber: string;
  branchId: string;
  pickupWindow: string;
  placedAt: string;
  stepIndex: 0 | 1 | 2;
  note?: string;
  discountApplied?: {
    title: string;
    amount: number;
  };
  items: OrderLineItem[];
  total: number;
}

export interface PastOrder {
  code: string;
  dateLabel: string;
  branchName: string;
  total: number;
  items: OrderLineItem[];
}

export interface HarvestStory {
  id: string;
  regionName: string;
  roastWindow: string;
  tasteSummary: string;
  originDetail: string;
  bestFor: string;
}

export interface MemberReward {
  id: string;
  title: string;
  benefitSummary: string;
  costBeans: number;
  discountAmount: number;
  expiry: string;
}

export interface WeeklyHabitPoint {
  weekLabel: string;
  cups: number;
  spentVnd: number;
  savedVnd: number;
  note: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'thao-dien',
    shortName: 'Thảo Điền',
    name: 'Quầy Thảo Điền',
    distanceLabel: 'Cách 350m',
    waitMinutes: 4,
    waitLabel: '~4 phút',
    crowdNote: 'Ít khách, pha ngay',
    hours: '07:00–21:00',
    address: '42 Xuân Thủy, Thảo Điền, Thủ Đức',
    hotline: '028 3898 2410',
  },
  {
    id: 'ngo-thoi-nhiem',
    shortName: 'Quận 3',
    name: 'Quầy Ngô Thời Nhiệm',
    distanceLabel: 'Cách 2,4 km',
    waitMinutes: 6,
    waitLabel: '~6 phút',
    crowdNote: 'Khách vừa, đều tay',
    hours: '07:00–21:00',
    address: '118 Ngô Thời Nhiệm, Quận 3, TP.HCM',
    hotline: '028 3930 1742',
  },
  {
    id: 'da-lat',
    shortName: 'Đà Lạt',
    name: 'Quầy Xưởng Rang Đà Lạt',
    distanceLabel: 'Tại vườn Cầu Đất',
    waitMinutes: 3,
    waitLabel: '~3 phút',
    crowdNote: 'Mẻ rang nóng mới ra lò',
    hours: '06:30–20:30',
    address: '19B Trần Hưng Đạo, Phường 10, Đà Lạt',
    hotline: '0263 3821 904',
  },
];

export const SIZE_OPTIONS: OptionChoice<SizeOptionId>[] = [
  { id: 'S', label: 'Nhỏ', extraPrice: 0 },
  { id: 'M', label: 'Vừa', extraPrice: 8000 },
  { id: 'L', label: 'Lớn', extraPrice: 14000 },
];

export const TEMP_OPTIONS: OptionChoice<TempOptionId>[] = [
  { id: 'hot', label: 'Uống nóng', shortLabel: 'Nóng', extraPrice: 0 },
  { id: 'less-ice', label: 'Ít đá', shortLabel: 'Ít đá', extraPrice: 0 },
  { id: 'regular-ice', label: 'Đá vừa', shortLabel: 'Đá vừa', extraPrice: 0 },
];

export const SUGAR_OPTIONS: OptionChoice<SugarOptionId>[] = [
  { id: '0', label: 'Không đường', shortLabel: 'Không đường', extraPrice: 0 },
  { id: '30', label: 'Ít ngọt', shortLabel: 'Ít ngọt', extraPrice: 0 },
  { id: '50', label: 'Vừa ngọt', shortLabel: 'Vừa ngọt', extraPrice: 0 },
];

export const MILK_OPTIONS: OptionChoice<MilkOptionId>[] = [
  { id: 'fresh', label: 'Sữa tươi', extraPrice: 0 },
  { id: 'oat', label: 'Sữa yến mạch', extraPrice: 12000 },
];

export const PICKUP_SLOTS = [
  { id: 'asap', label: 'Lấy ngay', detail: 'Pha ngay khi gửi đơn, tới quầy lấy luôn' },
  { id: 'in-15', label: 'Sau 15 phút', detail: 'Canh vừa lúc bạn ghé để giữ trọn độ thơm' },
  { id: 'in-30', label: 'Sau 30 phút', detail: 'Hẹn giờ ghé quầy, không cần đứng chờ' },
];

export const SIGNATURE_DRINKS: DrinkItem[] = [
  {
    id: 'ca-phe-muoi',
    name: 'Cà phê Muối Cầu Đất',
    tasteLine: 'Kem muối mặn nhẹ, béo mịn, dễ uống',
    category: 'milk-coffee',
    basePrice: 58000,
    availabilityLabel: 'Bán chạy',
    availabilityTone: 'popular',
    artwork: 'salted-cream',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'less-ice',
    defaultSugar: '30',
    defaultMilk: 'fresh',
    originSummary: 'Hạt Cầu Đất rang vừa · Kem muối Phú Quốc',
    storyNote:
      'Hạt Arabica Cầu Đất trồng ở độ cao 1.550m, rang vừa sáng nay cho hậu cacao ấm, cân bằng cùng lớp kem muối biển đánh bông.',
  },
  {
    id: 'cold-brew-vo-cam',
    name: 'Cà phê Ủ Lạnh Vỏ Cam',
    tasteLine: 'Mát lành, thơm cam vàng, ít đắng',
    category: 'cold-filter',
    basePrice: 62000,
    availabilityLabel: 'Còn 4 ly cuối',
    availabilityTone: 'limited',
    artwork: 'cold-brew-orange',
    supportsMilk: false,
    defaultSize: 'M',
    defaultTemp: 'less-ice',
    defaultSugar: '0',
    defaultMilk: 'fresh',
    originSummary: 'Ủ lạnh 18 giờ · Vỏ cam vàng sấy mộc',
    storyNote:
      'Chiết xuất chậm bằng nước lạnh suốt 18 giờ giúp giảm vị chát gắt, giữ lại hương cam vàng chín và vị ngọt mật ong tự nhiên.',
  },
  {
    id: 'oat-flat-white',
    name: 'Sữa Yến Mạch Hạt Dẻ',
    tasteLine: 'Thơm hạt dẻ rang, béo thanh không ngấy',
    category: 'milk-coffee',
    basePrice: 68000,
    availabilityTone: 'regular',
    artwork: 'oat-flat-white',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'hot',
    defaultSugar: '0',
    defaultMilk: 'oat',
    originSummary: 'Cà phê rang mộc Đà Lạt · Sữa yến mạch đánh mịn',
    storyNote:
      'Hạt Typica Lạc Dương mang hương bánh quy bơ và hạt dẻ nướng, kết hợp sữa yến mạch ấm cho ly cà phê sáng êm bụng.',
  },
  {
    id: 'v60-arabica',
    name: 'Cà phê Pha Lọc Cầu Đất',
    tasteLine: 'Trong trẻo như trà đào, thơm hoa nhẹ',
    category: 'cold-filter',
    basePrice: 74000,
    availabilityLabel: 'Còn 4 ly cuối',
    availabilityTone: 'limited',
    artwork: 'v60-carafe',
    supportsMilk: false,
    defaultSize: 'S',
    defaultTemp: 'hot',
    defaultSugar: '0',
    defaultMilk: 'fresh',
    originSummary: 'Pha thủ công giấy lọc · Vụ mùa Cầu Đất',
    storyNote:
      'Lọc giấy thủ công từng ly bằng hạt mùa thu hoạch mới tại Cầu Đất (1.580m), để lại vị ngọt dịu kéo dài mà không cần thêm đường.',
  },
  {
    id: 'sua-da-phin-dong',
    name: 'Cà phê Sữa Đá Phin Đồng',
    tasteLine: 'Đậm vị truyền thống, thơm sữa đặc',
    category: 'milk-coffee',
    basePrice: 52000,
    availabilityTone: 'regular',
    artwork: 'phin-suada',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'regular-ice',
    defaultSugar: '30',
    defaultMilk: 'fresh',
    originSummary: 'Phin đồng pha chậm · Phối hạt Đắk Lắk & Đà Lạt',
    storyNote:
      'Rang mộc không tẩm bơ từ hạt tuyển chọn vùng cao nguyên, giữ trọn hương sô-cô-la đen và hạt điều rang quen thuộc.',
  },
  {
    id: 'tra-o-long-mo-rung',
    name: 'Trà Ô Long Mơ Rừng',
    tasteLine: 'Chua dịu quả mơ chín, mát cổ, không cà phê',
    category: 'tea',
    basePrice: 56000,
    availabilityLabel: 'Tạm hết hôm nay',
    availabilityTone: 'sold-out',
    artwork: 'oolong-apricot',
    supportsMilk: false,
    defaultSize: 'M',
    defaultTemp: 'less-ice',
    defaultSugar: '30',
    defaultMilk: 'fresh',
    originSummary: 'Trà Ô Long Bảo Lộc · Mơ rừng ngâm mật mía',
    storyNote:
      'Lá trà Ô Long hái sớm tại Lâm Đồng ủ lạnh qua đêm, hòa cùng mơ rừng ngâm mật mía cho vị thanh mát cả buổi chiều.',
  },
];

export const INITIAL_ACTIVE_ORDER: ActiveOrder = {
  code: 'HM-2612-084',
  pickupNumber: '084',
  branchId: 'thao-dien',
  pickupWindow: 'Xong trong 3–5 phút',
  placedAt: '08:42',
  stepIndex: 1,
  note: 'Ít ngọt, để riêng ống hút giấy',
  items: [
    {
      name: 'Cà phê Muối Cầu Đất',
      summary: 'Vừa · Ít đá · Ít ngọt · Sữa tươi',
      quantity: 1,
      lineTotal: 66000,
    },
    {
      name: 'Cà phê Ủ Lạnh Vỏ Cam',
      summary: 'Vừa · Ít đá · Không đường',
      quantity: 1,
      lineTotal: 62000,
    },
  ],
  total: 128000,
};

export const INITIAL_PAST_ORDERS: PastOrder[] = [
  {
    code: 'HM-2412-051',
    dateLabel: '24/12 · 09:15',
    branchName: 'Quầy Thảo Điền',
    total: 74000,
    items: [
      {
        name: 'Cà phê Pha Lọc Cầu Đất',
        summary: 'Nhỏ · Uống nóng · Không đường',
        quantity: 1,
        lineTotal: 74000,
      },
    ],
  },
  {
    code: 'HM-2112-119',
    dateLabel: '21/12 · 14:08',
    branchName: 'Quầy Ngô Thời Nhiệm',
    total: 120000,
    items: [
      {
        name: 'Sữa Yến Mạch Hạt Dẻ',
        summary: 'Nhỏ · Uống nóng · Không đường · Sữa yến mạch',
        quantity: 1,
        lineTotal: 68000,
      },
      {
        name: 'Cà phê Sữa Đá Phin Đồng',
        summary: 'Nhỏ · Đá vừa · Ít ngọt · Sữa tươi',
        quantity: 1,
        lineTotal: 52000,
      },
    ],
  },
];

export const WEEKLY_HABIT_DATA: WeeklyHabitPoint[] = [
  {
    weekLabel: 'Tuần 1',
    cups: 1,
    spentVnd: 58000,
    savedVnd: 12000,
    note: '1 ly Cà phê Muối (+1 hạt)',
  },
  {
    weekLabel: 'Tuần 2',
    cups: 2,
    spentVnd: 120000,
    savedVnd: 20000,
    note: '2 ly sáng · +2 hạt',
  },
  {
    weekLabel: 'Tuần 3',
    cups: 0,
    spentVnd: 0,
    savedVnd: 0,
    note: 'Tuần bận việc · 0 ly',
  },
  {
    weekLabel: 'Tuần 4',
    cups: 2,
    spentVnd: 128000,
    savedVnd: 32000,
    note: '2 ly Thảo Điền (+2 hạt)',
  },
];

export const MEMBER_REWARDS: MemberReward[] = [
  {
    id: 'rw-oat',
    title: 'Đổi miễn phí Sữa yến mạch',
    benefitSummary: 'Giảm ngay 12.000₫ khi chọn sữa yến mạch',
    costBeans: 2,
    discountAmount: 12000,
    expiry: 'Đến 31/01/2027',
  },
  {
    id: 'rw-bag',
    title: 'Giảm 40.000₫ cho đơn hoặc gói hạt 250g',
    benefitSummary: 'Dùng trực tiếp khi đặt nhận tại quầy',
    costBeans: 4,
    discountAmount: 40000,
    expiry: 'Đến 15/02/2027',
  },
  {
    id: 'rw-free-cup',
    title: 'Tặng 1 ly cà phê Cầu Đất tự chọn',
    benefitSummary: 'Áp dụng cho mọi món mùa vụ tại quầy',
    costBeans: 8,
    discountAmount: 68000,
    expiry: 'Đến 28/02/2027',
  },
];

export const HARVEST_STORIES: HarvestStory[] = [
  {
    id: 'cau-dat',
    regionName: 'Vườn Cầu Đất, Đà Lạt',
    roastWindow: 'Rang sáng 25/12',
    tasteSummary: 'Thơm cam vàng chín, hoa trắng, ngọt dịu như mía non',
    originDetail: 'Độ cao 1.580m · Phơi giàn nắng cao nguyên 16 ngày',
    bestFor: 'Hợp nhất với Cà phê Ủ Lạnh & Pha Lọc',
  },
  {
    id: 'lac-duong',
    regionName: 'Đồi Lạc Dương, Lâm Đồng',
    roastWindow: 'Rang sáng 24/12',
    tasteSummary: 'Bùi hạt dẻ nướng, lê chín, êm bụng ít chua',
    originDetail: 'Độ cao 1.620m · Rang vừa nhẹ từng mẻ nhỏ',
    bestFor: 'Hợp nhất với Cà phê Muối & Sữa Yến Mạch',
  },
  {
    id: 'ea-tan',
    regionName: 'Nông trại Ea Tân, Đắk Lắk',
    roastWindow: 'Rang sáng 23/12',
    tasteSummary: 'Đậm cacao, thơm hạt điều rang, hậu ngọt gọn',
    originDetail: 'Độ cao 760m · Hạt chín chọn tay phơi nguyên quả',
    bestFor: 'Hợp nhất với Cà phê Sữa Đá Phin Đồng',
  },
];

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}

export function optionLabel<T extends string>(
  list: OptionChoice<T>[],
  id: T,
  preferShort = false
): string {
  const found = list.find((item) => item.id === id);
  if (!found) return '';
  return preferShort && found.shortLabel ? found.shortLabel : found.label;
}
