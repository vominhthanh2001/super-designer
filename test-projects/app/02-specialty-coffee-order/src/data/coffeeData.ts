export type DrinkCategory = 'all' | 'cold-brew' | 'espresso' | 'tea-milk';

export type VesselArtworkId =
  | 'salted-cream'
  | 'cold-brew-orange'
  | 'oat-flat-white'
  | 'v60-carafe'
  | 'phin-suada'
  | 'oolong-apricot';

export type AvailabilityTone = 'fresh' | 'limited' | 'sold-out';

export interface DrinkItem {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<DrinkCategory, 'all'>;
  basePrice: number;
  originNote: string;
  tastingNotes: string;
  availabilityLabel: string;
  availabilityTone: AvailabilityTone;
  artwork: VesselArtworkId;
  supportsMilk: boolean;
  defaultSize: SizeOptionId;
  defaultIce: IceOptionId;
  defaultSugar: SugarOptionId;
  defaultMilk: MilkOptionId;
}

export type SizeOptionId = 'S' | 'M' | 'L';
export type IceOptionId = 'less' | 'regular' | 'none';
export type SugarOptionId = '0' | '30' | '50';
export type MilkOptionId = 'fresh' | 'oat';

export interface OptionChoice<T extends string> {
  id: T;
  label: string;
  extraPrice: number;
}

export interface BranchInfo {
  id: string;
  name: string;
  waitLabel: string;
  hours: string;
  address: string;
  hotline: string;
  baristaLead: string;
}

export interface CartItem {
  key: string;
  drinkId: string;
  drinkName: string;
  artwork: VesselArtworkId;
  size: SizeOptionId;
  ice: IceOptionId;
  sugar: SugarOptionId;
  milk: MilkOptionId | null;
  unitPrice: number;
  quantity: number;
}

export interface ActiveOrder {
  code: string;
  branchId: string;
  pickupWindow: string;
  placedAt: string;
  stepIndex: 0 | 1 | 2;
  note?: string;
  items: {
    name: string;
    summary: string;
    quantity: number;
    lineTotal: number;
  }[];
  total: number;
}

export interface PastOrder {
  code: string;
  dateLabel: string;
  branchName: string;
  total: number;
  items: {
    name: string;
    summary: string;
    quantity: number;
    lineTotal: number;
  }[];
}

export interface RoastBatchNote {
  batchCode: string;
  lotName: string;
  process: string;
  altitude: string;
  roastDate: string;
  cupScore: string;
  flavorProfile: string;
  remainingKg: string;
}

export interface MemberReward {
  id: string;
  title: string;
  subtitle: string;
  costBeans: number;
  expiry: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'thao-dien',
    name: 'Quầy Thảo Điền',
    waitLabel: '4 phút',
    hours: '07:00–21:00',
    address: '42 Xuân Thủy, Thảo Điền, Thủ Đức',
    hotline: '028 3898 2410',
    baristaLead: 'Trần Nhật Minh',
  },
  {
    id: 'ngo-thoi-nhiem',
    name: 'Quầy Ngô Thời Nhiệm',
    waitLabel: '6 phút',
    hours: '07:00–21:00',
    address: '118 Ngô Thời Nhiệm, Quận 3, TP.HCM',
    hotline: '028 3930 1742',
    baristaLead: 'Lê Ngọc Phương Uyên',
  },
  {
    id: 'da-lat',
    name: 'Quầy Đà Lạt',
    waitLabel: '3 phút',
    hours: '06:30–20:30',
    address: '19B Trần Hưng Đạo, Phường 10, Đà Lạt',
    hotline: '0263 3821 904',
    baristaLead: 'Nguyễn Hoàng Khôi',
  },
];

export const SIZE_OPTIONS: OptionChoice<SizeOptionId>[] = [
  { id: 'S', label: 'Nhỏ', extraPrice: 0 },
  { id: 'M', label: 'Vừa', extraPrice: 8000 },
  { id: 'L', label: 'Lớn', extraPrice: 14000 },
];

export const ICE_OPTIONS: OptionChoice<IceOptionId>[] = [
  { id: 'less', label: 'Ít đá', extraPrice: 0 },
  { id: 'regular', label: 'Vừa', extraPrice: 0 },
  { id: 'none', label: 'Không đá', extraPrice: 0 },
];

export const SUGAR_OPTIONS: OptionChoice<SugarOptionId>[] = [
  { id: '0', label: '0%', extraPrice: 0 },
  { id: '30', label: '30%', extraPrice: 0 },
  { id: '50', label: '50%', extraPrice: 0 },
];

export const MILK_OPTIONS: OptionChoice<MilkOptionId>[] = [
  { id: 'fresh', label: 'Sữa tươi', extraPrice: 0 },
  { id: 'oat', label: 'Sữa yến mạch', extraPrice: 12000 },
];

export const PICKUP_SLOTS = [
  { id: 'asap', label: 'Nhận ngay', detail: 'Ước tính 4–6 phút' },
  { id: 'in-15', label: 'Sau 15 phút', detail: 'Giữ nhiệt vừa chiết xuất' },
  { id: 'in-30', label: 'Sau 30 phút', detail: 'Hẹn giờ ghé quầy' },
];

export const SIGNATURE_DRINKS: DrinkItem[] = [
  {
    id: 'ca-phe-muoi',
    name: 'Cà phê Muối Cầu Đất',
    subtitle: 'Kem muối biển Phú Quốc · Espresso rang vừa',
    category: 'espresso',
    basePrice: 58000,
    originNote: 'Arabica Cầu Đất 1.550m',
    tastingNotes: 'Cacao ấm, caramel nhẹ, hậu vị mặn thanh cân bằng.',
    availabilityLabel: 'Rang sáng nay',
    availabilityTone: 'fresh',
    artwork: 'salted-cream',
    supportsMilk: true,
    defaultSize: 'S',
    defaultIce: 'regular',
    defaultSugar: '30',
    defaultMilk: 'fresh',
  },
  {
    id: 'cold-brew-vo-cam',
    name: 'Cold Brew Vỏ Cam Sấy',
    subtitle: 'Ủ lạnh 18 giờ · Vỏ cam vàng sấy mộc',
    category: 'cold-brew',
    basePrice: 62000,
    originNote: 'Bourbon sơ chế ướt',
    tastingNotes: 'Cam vàng chín, mật ong rừng, cấu trúc trong sạch.',
    availabilityLabel: 'Còn 4 ly cuối',
    availabilityTone: 'limited',
    artwork: 'cold-brew-orange',
    supportsMilk: false,
    defaultSize: 'M',
    defaultIce: 'less',
    defaultSugar: '0',
    defaultMilk: 'fresh',
  },
  {
    id: 'oat-flat-white',
    name: 'Oat Flat White Hạt Dẻ',
    subtitle: 'Double ristretto · Sữa yến mạch đánh mịn',
    category: 'espresso',
    basePrice: 68000,
    originNote: 'Typica rang vừa nhẹ',
    tastingNotes: 'Hạt dẻ rang, bánh quy bơ, độ ngọt dịu tự nhiên.',
    availabilityLabel: 'Rang sáng nay',
    availabilityTone: 'fresh',
    artwork: 'oat-flat-white',
    supportsMilk: true,
    defaultSize: 'S',
    defaultIce: 'none',
    defaultSugar: '0',
    defaultMilk: 'oat',
  },
  {
    id: 'v60-arabica',
    name: 'Pour-Over V60 Arabica',
    subtitle: 'Chiết xuất thủ công giấy lọc · Nhiệt 91°C',
    category: 'cold-brew',
    basePrice: 74000,
    originNote: 'Lô Cầu Đất 04 · 86.25 điểm',
    tastingNotes: 'Hoa cà phê trắng, trà đào, hậu ngọt kéo dài.',
    availabilityLabel: 'Còn 4 ly cuối',
    availabilityTone: 'limited',
    artwork: 'v60-carafe',
    supportsMilk: false,
    defaultSize: 'S',
    defaultIce: 'none',
    defaultSugar: '0',
    defaultMilk: 'fresh',
  },
  {
    id: 'sua-da-phin-dong',
    name: 'Cà phê Sữa Đá Phin Đồng',
    subtitle: 'Fine Robusta Đắk Lắk phối Arabica · Sữa đặc',
    category: 'tea-milk',
    basePrice: 52000,
    originNote: 'Phối trộn 60/40 rang mộc',
    tastingNotes: 'Sô-cô-la đen, hạt điều rang, vị đậm dày cổ điển.',
    availabilityLabel: 'Rang sáng nay',
    availabilityTone: 'fresh',
    artwork: 'phin-suada',
    supportsMilk: true,
    defaultSize: 'S',
    defaultIce: 'regular',
    defaultSugar: '30',
    defaultMilk: 'fresh',
  },
  {
    id: 'tra-o-long-mo-rung',
    name: 'Trà Ô Long Mơ Rừng',
    subtitle: 'Ô Long Bảo Lộc ủ lạnh · Mơ rừng ngâm mật mía',
    category: 'tea-milk',
    basePrice: 56000,
    originNote: 'Nông trại Tâm Châu, Lâm Đồng',
    tastingNotes: 'Hương hoa mộc tê, chua dịu quả mơ chín, thanh mát.',
    availabilityLabel: 'Tạm hết mẻ',
    availabilityTone: 'sold-out',
    artwork: 'oolong-apricot',
    supportsMilk: false,
    defaultSize: 'M',
    defaultIce: 'less',
    defaultSugar: '30',
    defaultMilk: 'fresh',
  },
];

export const INITIAL_ACTIVE_ORDER: ActiveOrder = {
  code: 'HM-2612-084',
  branchId: 'thao-dien',
  pickupWindow: 'Nhận ngay · ~4 phút',
  placedAt: '08:42',
  stepIndex: 1,
  note: 'Độ ngọt vừa phải, để riêng ống hút giấy',
  items: [
    {
      name: 'Cà phê Muối Cầu Đất',
      summary: 'Vừa · Ít đá · 30% đường · Sữa tươi',
      quantity: 1,
      lineTotal: 66000,
    },
    {
      name: 'Cold Brew Vỏ Cam Sấy',
      summary: 'Nhỏ · Ít đá · 0% đường',
      quantity: 1,
      lineTotal: 62000,
    },
  ],
  total: 128000,
};

export const PAST_ORDERS: PastOrder[] = [
  {
    code: 'HM-2412-051',
    dateLabel: '24/12 · 09:15',
    branchName: 'Quầy Thảo Điền',
    total: 74000,
    items: [
      {
        name: 'Pour-Over V60 Arabica',
        summary: 'Nhỏ · Không đá · 0% đường',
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
        name: 'Oat Flat White Hạt Dẻ',
        summary: 'Nhỏ · Không đá · 0% đường · Sữa yến mạch',
        quantity: 1,
        lineTotal: 68000,
      },
      {
        name: 'Cà phê Sữa Đá Phin Đồng',
        summary: 'Nhỏ · Vừa đá · 30% đường · Sữa tươi',
        quantity: 1,
        lineTotal: 52000,
      },
    ],
  },
];

export const ROAST_LEDGER_NOTES: RoastBatchNote[] = [
  {
    batchCode: 'CD-2512A',
    lotName: 'Cầu Đất Bourbon Sơ Chế Ướt',
    process: 'Washed · Phơi giàn 16 ngày',
    altitude: '1.580m',
    roastDate: '25/12',
    cupScore: '86.5',
    flavorProfile: 'Cam vàng, hoa trắng, đường mía non',
    remainingKg: '4,2 kg',
  },
  {
    batchCode: 'DL-2412B',
    lotName: 'Lạc Dương Typica Mật Ong',
    process: 'Yellow Honey · Rang vừa nhẹ',
    altitude: '1.620m',
    roastDate: '24/12',
    cupScore: '85.8',
    flavorProfile: 'Hạt dẻ nướng, lê chín, bơ lạt',
    remainingKg: '6,8 kg',
  },
  {
    batchCode: 'DK-2312C',
    lotName: 'Ea Tân Fine Robusta',
    process: 'Natural · Phơi nguyên quả',
    altitude: '760m',
    roastDate: '23/12',
    cupScore: '83.2',
    flavorProfile: 'Cacao đậm, mạch nha, hậu ngọt gọn',
    remainingKg: '9,5 kg',
  },
];

export const MEMBER_REWARDS: MemberReward[] = [
  {
    id: 'rw-oat',
    title: 'Đổi miễn phí Sữa yến mạch',
    subtitle: 'Áp dụng cho mọi ly Espresso & Phin đồng',
    costBeans: 2,
    expiry: 'Hạn 31/01/2027',
  },
  {
    id: 'rw-v60',
    title: 'Tặng 1 ly Pour-Over V60 mùa vụ',
    subtitle: 'Chọn bất kỳ lô Cầu Đất rang trong tuần',
    costBeans: 6,
    expiry: 'Hạn 28/02/2027',
  },
  {
    id: 'rw-bag',
    title: 'Giảm 40.000₫ gói hạt rang 250g',
    subtitle: 'Nhận trực tiếp tại quầy hoặc xay sẵn theo phin',
    costBeans: 4,
    expiry: 'Hạn 15/02/2027',
  },
];

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}

export function optionLabel<T extends string>(
  list: OptionChoice<T>[],
  id: T
): string {
  return list.find((item) => item.id === id)?.label ?? '';
}
