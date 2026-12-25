export type DrinkCategory = 'all' | 'espresso' | 'cold-brew' | 'tea';

export type VesselArtworkId =
  | 'salted-cream'
  | 'cold-brew-orange'
  | 'oat-flat-white'
  | 'v60-carafe'
  | 'cortado-glass'
  | 'matcha-bowl'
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
  spentUsd: number;
  savedUsd: number;
  note: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'soho',
    shortName: 'SoHo',
    name: 'Alder SoHo Bar',
    distanceLabel: '0.2 mi away',
    waitMinutes: 4,
    waitLabel: '~4 min',
    crowdNote: 'Quiet bar',
    hours: '07:00–19:00',
    address: '148 Mercer St, SoHo, NY 10012',
    hotline: '(212) 480-2410',
  },
  {
    id: 'williamsburg',
    shortName: 'Williamsburg',
    name: 'Alder Williamsburg Roastery',
    distanceLabel: '1.8 mi away',
    waitMinutes: 6,
    waitLabel: '~6 min',
    crowdNote: 'Steady line',
    hours: '07:00–19:00',
    address: '214 Bedford Ave, Brooklyn, NY 11249',
    hotline: '(718) 391-1742',
  },
  {
    id: 'west-village',
    shortName: 'West Village',
    name: 'Alder West Village',
    distanceLabel: '0.9 mi away',
    waitMinutes: 5,
    waitLabel: '~5 min',
    crowdNote: 'Fresh batch',
    hours: '06:30–18:30',
    address: '72 Bleecker St, New York, NY 10012',
    hotline: '(212) 620-1904',
  },
];

export const SIZE_OPTIONS: OptionChoice<SizeOptionId>[] = [
  { id: 'S', label: '12 oz', extraPrice: 0 },
  { id: 'M', label: '16 oz', extraPrice: 0.75 },
  { id: 'L', label: '20 oz', extraPrice: 1.25 },
];

export const TEMP_OPTIONS: OptionChoice<TempOptionId>[] = [
  { id: 'hot', label: 'Hot', shortLabel: 'Hot', extraPrice: 0 },
  { id: 'less-ice', label: 'Less ice', shortLabel: 'Less ice', extraPrice: 0 },
  { id: 'regular-ice', label: 'Regular ice', shortLabel: 'Regular ice', extraPrice: 0 },
];

export const SUGAR_OPTIONS: OptionChoice<SugarOptionId>[] = [
  { id: '0', label: 'Unsweetened', shortLabel: 'Unsweetened', extraPrice: 0 },
  { id: '30', label: 'Light sweet', shortLabel: 'Light sweet', extraPrice: 0 },
  { id: '50', label: 'Regular', shortLabel: 'Regular sweet', extraPrice: 0 },
];

export const MILK_OPTIONS: OptionChoice<MilkOptionId>[] = [
  { id: 'fresh', label: 'Whole milk', extraPrice: 0 },
  { id: 'oat', label: 'Oat milk', extraPrice: 1.0 },
];

export const PICKUP_SLOTS = [
  { id: 'asap', label: 'Right away', detail: 'Brewed as soon as you place your order' },
  { id: 'in-15', label: 'In 15 min', detail: 'Timed fresh for your arrival at the bar' },
  { id: 'in-30', label: 'In 30 min', detail: 'Scheduled ahead — walk straight to pickup' },
];

export const SIGNATURE_DRINKS: DrinkItem[] = [
  {
    id: 'salted-cream-latte',
    name: 'Salted Cream Latte',
    tasteLine: 'Sea-salt cream, velvety espresso',
    category: 'espresso',
    basePrice: 6.0,
    availabilityLabel: 'House favorite',
    availabilityTone: 'popular',
    artwork: 'salted-cream',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'less-ice',
    defaultSugar: '30',
    defaultMilk: 'fresh',
    originSummary: 'SoHo house blend · Whipped sea-salt cream',
    storyNote:
      'Double ristretto pulled from our washed Huila and Guatemalan blend, finished with cold-whipped Maldon sea-salt cream for a silky cocoa finish.',
  },
  {
    id: 'citrus-honey-cold-brew',
    name: 'Citrus Honey Cold Brew',
    tasteLine: 'Orange peel, raw honey, crisp',
    category: 'cold-brew',
    basePrice: 5.5,
    availabilityLabel: '4 left today',
    availabilityTone: 'limited',
    artwork: 'cold-brew-orange',
    supportsMilk: false,
    defaultSize: 'M',
    defaultTemp: 'less-ice',
    defaultSugar: '0',
    defaultMilk: 'fresh',
    originSummary: '18-hour cold steep · Washed Yirgacheffe lot',
    storyNote:
      'Steeped slowly in filtered cold water for 18 hours with dehydrated blood-orange peel and a touch of Catskills wildflower honey for bright, low-acid clarity.',
  },
  {
    id: 'hazelnut-oat-flat-white',
    name: 'Hazelnut Oat Flat White',
    tasteLine: 'Toasted hazelnut & creamy oat',
    category: 'espresso',
    basePrice: 6.0,
    availabilityTone: 'regular',
    artwork: 'oat-flat-white',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'hot',
    defaultSugar: '0',
    defaultMilk: 'oat',
    originSummary: 'Single-origin Huila · Barista oat milk',
    storyNote:
      'Medium-roast Colombian espresso naturally rich in toasted hazelnut and brown butter notes, folded into velvety steamed oat milk.',
  },
  {
    id: 'kenya-pour-over',
    name: 'Kenya AA Pour Over',
    tasteLine: 'White peach & jasmine blossom',
    category: 'cold-brew',
    basePrice: 5.5,
    availabilityLabel: '4 left today',
    availabilityTone: 'limited',
    artwork: 'v60-carafe',
    supportsMilk: false,
    defaultSize: 'S',
    defaultTemp: 'hot',
    defaultSugar: '0',
    defaultMilk: 'fresh',
    originSummary: 'Hand-poured V60 · Nyeri washed harvest',
    storyNote:
      'Brewed to order over a ribbed paper cone using high-elevation Kenyan beans harvested at 1,750m for a clean, lingering stone-fruit sweetness.',
  },
  {
    id: 'gibraltar-cortado',
    name: 'Gibraltar Cortado',
    tasteLine: 'Caramel espresso & warm milk',
    category: 'espresso',
    basePrice: 4.75,
    availabilityTone: 'regular',
    artwork: 'cortado-glass',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'hot',
    defaultSugar: '0',
    defaultMilk: 'fresh',
    originSummary: 'Equal parts ristretto & milk · 4.5 oz glass',
    storyNote:
      'Pulled short for syrupy dark-chocolate body and cut with equal parts textured whole or oat milk — classic, focused, and ready in minutes.',
  },
  {
    id: 'ceremonial-uji-matcha',
    name: 'Ceremonial Uji Matcha',
    tasteLine: 'Whisked Kyoto first-harvest tea',
    category: 'tea',
    basePrice: 5.75,
    availabilityLabel: 'New harvest',
    availabilityTone: 'popular',
    artwork: 'matcha-bowl',
    supportsMilk: true,
    defaultSize: 'S',
    defaultTemp: 'less-ice',
    defaultSugar: '30',
    defaultMilk: 'oat',
    originSummary: 'Shade-grown Kyoto cultivar · Bamboo whisked',
    storyNote:
      'Stone-milled spring harvest matcha from Uji, Kyoto, whisked to order with warm filtered water for sweet umami notes and zero grassy bitterness.',
  },
  {
    id: 'apricot-oolong-tea',
    name: 'Apricot Oolong Cold Tea',
    tasteLine: 'Orchard apricot, floral oolong',
    category: 'tea',
    basePrice: 4.75,
    availabilityLabel: 'Sold out today',
    availabilityTone: 'sold-out',
    artwork: 'oolong-apricot',
    supportsMilk: false,
    defaultSize: 'M',
    defaultTemp: 'less-ice',
    defaultSugar: '30',
    defaultMilk: 'fresh',
    originSummary: 'Overnight cold-steeped Alishan oolong · Apricot',
    storyNote:
      'High-mountain Taiwanese oolong steeped cold overnight and finished with house-steeped orchard apricot reduction.',
  },
];

export const INITIAL_ACTIVE_ORDER: ActiveOrder = {
  code: 'AL-2612-084',
  pickupNumber: '084',
  branchId: 'soho',
  pickupWindow: 'Ready in 3–5 min',
  placedAt: '08:42',
  stepIndex: 1,
  note: 'Light ice, wooden stir stick on the side',
  items: [
    {
      name: 'Salted Cream Latte',
      summary: '16 oz · Less ice · Light sweet · Whole milk',
      quantity: 1,
      lineTotal: 6.75,
    },
    {
      name: 'Citrus Honey Cold Brew',
      summary: '16 oz · Less ice · Unsweetened',
      quantity: 1,
      lineTotal: 5.5,
    },
  ],
  total: 12.25,
};

export const INITIAL_PAST_ORDERS: PastOrder[] = [
  {
    code: 'AL-2412-051',
    dateLabel: 'Dec 24 · 09:15',
    branchName: 'Alder SoHo Bar',
    total: 5.5,
    items: [
      {
        name: 'Kenya AA Pour Over',
        summary: '12 oz · Hot · Unsweetened',
        quantity: 1,
        lineTotal: 5.5,
      },
    ],
  },
  {
    code: 'AL-2112-119',
    dateLabel: 'Dec 21 · 14:08',
    branchName: 'Alder Williamsburg Roastery',
    total: 10.75,
    items: [
      {
        name: 'Hazelnut Oat Flat White',
        summary: '12 oz · Hot · Unsweetened · Oat milk',
        quantity: 1,
        lineTotal: 6.0,
      },
      {
        name: 'Gibraltar Cortado',
        summary: '12 oz · Hot · Unsweetened · Whole milk',
        quantity: 1,
        lineTotal: 4.75,
      },
    ],
  },
];

export const WEEKLY_HABIT_DATA: WeeklyHabitPoint[] = [
  {
    weekLabel: 'Wk 1',
    cups: 1,
    spentUsd: 6.0,
    savedUsd: 2.5,
    note: '1 Salted Cream Latte (+1 bean)',
  },
  {
    weekLabel: 'Wk 2',
    cups: 2,
    spentUsd: 11.5,
    savedUsd: 5.0,
    note: '2 morning pickups (+2 beans)',
  },
  {
    weekLabel: 'Wk 3',
    cups: 0,
    spentUsd: 0,
    savedUsd: 0,
    note: 'Quiet travel week · 0 cups',
  },
  {
    weekLabel: 'Wk 4',
    cups: 2,
    spentUsd: 12.25,
    savedUsd: 6.5,
    note: '2 SoHo pickups (+2 beans)',
  },
];

export const MEMBER_REWARDS: MemberReward[] = [
  {
    id: 'rw-oat',
    title: 'Complimentary Oat Milk Upgrade',
    benefitSummary: 'Save $1.00 whenever you choose oat milk',
    costBeans: 2,
    discountAmount: 1.0,
    expiry: 'Valid thru Jan 31, 2027',
  },
  {
    id: 'rw-bag',
    title: '$4.00 Off Drinks or 250g Whole Beans',
    benefitSummary: 'Apply directly at mobile pickup checkout',
    costBeans: 4,
    discountAmount: 4.0,
    expiry: 'Valid thru Feb 15, 2027',
  },
  {
    id: 'rw-free-cup',
    title: '1 Free Specialty Bar Drink',
    benefitSummary: 'Valid on any signature espresso, cold brew, or matcha',
    costBeans: 8,
    discountAmount: 6.0,
    expiry: 'Valid thru Feb 28, 2027',
  },
];

export const HARVEST_STORIES: HarvestStory[] = [
  {
    id: 'yirgacheffe',
    regionName: 'Gedeb, Yirgacheffe · Ethiopia',
    roastWindow: 'Roasted Dec 25',
    tasteSummary: 'Candied blood orange, white jasmine, wildflower honey finish',
    originDetail: '2,050m elevation · Washed heirloom dried on raised beds',
    bestFor: 'Best in Citrus Honey Cold Brew & V60',
  },
  {
    id: 'huila',
    regionName: 'San Agustin, Huila · Colombia',
    roastWindow: 'Roasted Dec 24',
    tasteSummary: 'Toasted hazelnut, golden pear, smooth milk-chocolate body',
    originDetail: '1,720m elevation · Small-batch medium roast',
    bestFor: 'Best in Salted Cream Latte & Oat Flat White',
  },
  {
    id: 'nyeri',
    regionName: 'Karatina, Nyeri · Kenya',
    roastWindow: 'Roasted Dec 23',
    tasteSummary: 'Crisp white peach, red currant, bright structured finish',
    originDetail: '1,780m elevation · Hand-sorted washed AA selection',
    bestFor: 'Best in Kenya AA Pour Over',
  },
];

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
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
