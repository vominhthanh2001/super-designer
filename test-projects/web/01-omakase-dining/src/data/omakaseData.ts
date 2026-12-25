import heroCounterImg from '../assets/hero-counter.jpg';
import courseSeabassImg from '../assets/course-seabass.jpg';
import courseDuckImg from '../assets/course-duck.jpg';
import craftTeaImg from '../assets/craft-tea.jpg';

export type SeasonId = 'summer' | 'autumn';

export type DateKey = 'tonight' | 'tomorrow' | 'saturday' | 'sunday';

export type CourseCategory = 'all' | 'pacific-coast' | 'binchotan-hearth' | 'tea-sweets';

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
  /** 1 = bright and delicate, 5 = deep hearth warmth */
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
  priceUsd: number;
  pairingUsd: number;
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
  heroTitleLines: [string, string];
  heroLead: string;
  counterCaption: string;
  flavorArcHeadline: string;
  flavorArcNote: string;
  menuPriceUsd: number;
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
    label: 'Tonight · Thursday',
    shortLabel: 'Tonight',
    meta: 'Few counter seats remaining',
  },
  {
    value: 'tomorrow',
    label: 'Tomorrow · Friday',
    shortLabel: 'Tomorrow',
    meta: 'Pairs open at both seatings',
  },
  {
    value: 'saturday',
    label: 'Saturday · Weekend',
    shortLabel: 'Saturday',
    meta: 'Usually booked 48 hrs ahead',
  },
  {
    value: 'sunday',
    label: 'Sunday · Weekend',
    shortLabel: 'Sunday',
    meta: 'Unhurried pace, center seats open',
  },
];

export const COUNTER_SEATS: CounterSeatInfo[] = [
  {
    seatNumber: 1,
    code: '01',
    wing: 'side',
    zoneLabel: 'Window Alcove',
    vantageNote: 'Quiet corner beside the tall plaster window—well suited for unhurried conversation for two.',
  },
  {
    seatNumber: 2,
    code: '02',
    wing: 'side',
    zoneLabel: 'Window Alcove',
    vantageNote: 'Angled view down the full span of the honed travertine prep stone and raw station.',
  },
  {
    seatNumber: 3,
    code: '03',
    wing: 'main',
    zoneLabel: 'Knife Station',
    vantageNote: 'Front-row perspective of fish slicing, citrus dashi pouring, and cold plating.',
  },
  {
    seatNumber: 4,
    code: '04',
    wing: 'main',
    zoneLabel: 'Center Hearth',
    vantageNote: 'Center of the counter—feel the gentle warmth and toasted-straw aroma directly off the binchotan.',
  },
  {
    seatNumber: 5,
    code: '05',
    wing: 'main',
    zoneLabel: 'Center Hearth',
    vantageNote: 'Directly across from the chef for quiet conversation on sourcing and technique.',
  },
  {
    seatNumber: 6,
    code: '06',
    wing: 'main',
    zoneLabel: 'Tea Corner',
    vantageNote: 'Clear view of the unglazed clay kyusu and the two-pour closing tea service.',
  },
  {
    seatNumber: 7,
    code: '07',
    wing: 'main',
    zoneLabel: 'Ceramic Niche',
    vantageNote: 'Open vantage beside lime-plaster walls and seasonal stoneware vessels.',
  },
  {
    seatNumber: 8,
    code: '08',
    wing: 'main',
    zoneLabel: 'Quiet End',
    vantageNote: 'Generous corner placement at the far edge of the walnut slab for solo diners or pairs.',
  },
];

export const COURSE_TABS: { id: CourseCategory; label: string }[] = [
  { id: 'all', label: 'All 6 courses' },
  { id: 'pacific-coast', label: 'Pacific Coast' },
  { id: 'binchotan-hearth', label: 'Binchotan Hearth' },
  { id: 'tea-sweets', label: 'Tea & Sweets' },
];

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'harvest',
    indexLabel: '01',
    shortNavLabel: 'Sourcing',
    ritualTime: '5:30 AM',
    title: 'Daybreak coastal harvest',
    subtitle: 'Newport day-boats & Willamette Valley farms',
    body: 'Before dawn, line-caught black cod arrives packed in shaved ice from the Oregon coast. Herbs, citrus blossoms, and lotus root are gathered strictly for sixteen guests each evening—nothing held over.',
    metricLabel: 'Cold dry-aging',
    metricValue: '36 °F · 14 hrs',
    metricMeaning: 'Firms the grain of the fish and concentrates clean ocean sweetness.',
    image: courseSeabassImg,
    caption: 'Line-caught Oregon black cod prepared before kissing the skin over charcoal',
  },
  {
    id: 'hearth',
    indexLabel: '02',
    shortNavLabel: 'The Hearth',
    ritualTime: '6:45 PM',
    title: 'White-oak binchotan & straw',
    subtitle: 'Steady radiant embers behind eight seats',
    body: 'Rather than high flame, the chef tends a silent bed of white-oak binchotan directly behind the black walnut slab. Deep infrared heat blisters duck skin paper-crisp while keeping the center rosy and calm.',
    metricLabel: 'Ember core',
    metricValue: '1,250 °F · 4m 20s',
    metricMeaning: 'Crackling skin without heaviness, succulent core with faint toasted-hay smoke.',
    image: courseDuckImg,
    caption: 'Straw-smoked Willamette duck breast plated with charred lotus root',
  },
  {
    id: 'tea-service',
    indexLabel: '03',
    shortNavLabel: 'Tea Service',
    ritualTime: '8:00 PM',
    title: 'The closing tea pour',
    subtitle: 'House-roasted grain & unglazed clay kyusu',
    body: 'Each evening resolves with two quiet infusions steeped directly before your seat. Porous unglazed clay softens the spring water and draws out warm roasted-rice notes before you step back into the Pearl District.',
    metricLabel: 'Steeping water',
    metricValue: '183 °F · 90 sec',
    metricMeaning: 'Clear amber liquor, softly nutty with zero astringency on the finish.',
    image: craftTeaImg,
    caption: 'Pouring roasted brown rice tea across the honed travertine counter',
  },
];

export const SEASON_MENUS: Record<SeasonId, SeasonMenuData> = {
  summer: {
    id: 'summer',
    label: 'Summer · Coastal Mist',
    period: 'May – August · 16 guests nightly',
    heroEyebrow: 'Seasonal Omakase · Pearl District, Portland',
    heroTitleLines: ['Six courses shaped', 'by tide and ember'],
    heroLead:
      'Prepared course by course at an eight-seat black walnut counter—line-caught Pacific fish, white-oak binchotan, and regional teas.',
    counterCaption: 'Black walnut & honed travertine counter · 8 seats facing the hearth',
    flavorArcHeadline:
      'Opens crisp and bright from the Oregon coast, deepens over white-oak embers, and settles gently with roasted grain tea.',
    flavorArcNote: '6 courses over 120 minutes · Balanced progression, unhurried pace',
    menuPriceUsd: 165,
    courses: [
      {
        id: 'sum-01',
        orderCode: 'Course 01',
        orderNumber: '01',
        name: 'Charcoal-Seared Oregon Black Cod',
        sensorySummary: 'Blistered crisp skin over sweet, translucent flesh resting in clear yuzu-blossom dashi.',
        ingredientsLine: 'Yuzu-blossom dashi, cold-pressed shiso oil, shaved young ginger',
        category: 'pacific-coast',
        categoryLabel: 'Pacific Coast',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        courseTiming: 'Min 05',
        intensity: 1,
        intensityLabel: 'Crisp & Bright',
        servingWarmth: 'Chilled',
        provenance: 'Line-caught off Newport, Oregon · Hood River citrus blossoms',
        techniqueSpec: 'Skin kissed at 1,200 °F (12 sec) · Served at 56 °F',
        techniqueMeaning: 'Renders the delicate layer beneath the skin while keeping the fillet cool and silky.',
        pairing: '12-hour cold-steeped Uji gyokuro green tea',
        dietaryNote: 'Contains finfish and naturally brewed soy — plant-based substitution available with advance notice.',
        containsSeafood: true,
        chefNote:
          'Each fillet is patted bone-dry and touched directly to glowing white-oak charcoal for twelve seconds, releasing subtle smoke that balances the floral citrus dashi.',
      },
      {
        id: 'sum-02',
        orderCode: 'Course 02',
        orderNumber: '02',
        name: 'Puget Sound Scallop & Sea Salt',
        sensorySummary: 'Plump, naturally sweet adductor brightened by flaky coastal salt and green plum foam.',
        ingredientsLine: 'Netarts Bay flake salt, green ume emulsion, charred scallion oil',
        category: 'pacific-coast',
        categoryLabel: 'Pacific Coast',
        courseTiming: 'Min 22',
        intensity: 2,
        intensityLabel: 'Clean Saline',
        servingWarmth: 'Cool',
        provenance: 'Diver-harvested Puget Sound · Jacobsen sea salt, Netarts Bay',
        techniqueSpec: 'Dry-salted 40 min · Served at 60 °F',
        techniqueMeaning: 'Draws away excess moisture so the scallop eats firm, clean, and unmistakably sweet.',
        pairing: 'Willamette Valley dry Riesling or fermented plum infusion',
        dietaryNote: 'Contains shellfish — substituted with charcoal-roasted matsutake when noted in advance.',
        containsSeafood: true,
        chefNote:
          'Hand-shucked just before service and finished with hand-harvested Oregon coast salt crystals and a whisper of tart green plum aroma.',
      },
      {
        id: 'sum-03',
        orderCode: 'Course 03',
        orderNumber: '03',
        name: 'Straw-Smoked Willamette Duck Breast',
        sensorySummary: 'Glass-crisp skin scented with toasted hay over tender rosy slices and charred lotus root.',
        ingredientsLine: 'Roasted lotus root, wildflower honey tare, cracked green peppercorns',
        category: 'binchotan-hearth',
        categoryLabel: 'Binchotan Hearth',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        courseTiming: 'Min 46',
        intensity: 5,
        intensityLabel: 'Deep Hearth',
        servingWarmth: 'Warm',
        provenance: 'Pasture-raised Willamette Valley duck · Hood River wildflower honey',
        techniqueSpec: 'Core 133 °F · Rested 9 min over cedar',
        techniqueMeaning: 'Juicy, rose-pink interior beneath crackly skin with gentle orchard-wood aroma.',
        pairing: 'Eola-Amity Hills Pinot Noir or aged roasted oolong',
        dietaryNote: 'Seafood-free · Contains wildflower honey and cracked green peppercorn.',
        containsSeafood: false,
        chefNote:
          'Dry-aged for five days in our humidity-controlled larder to tighten the skin, then slow-roasted above white binchotan and glazed lightly before slicing.',
      },
      {
        id: 'sum-04',
        orderCode: 'Course 04',
        orderNumber: '04',
        name: 'Braised Lotus Root & Aged Tamari',
        sensorySummary: 'Snap-tender lotus root steeped in clear dashi, finished on the grate for caramelized edges.',
        ingredientsLine: '24-month cedar-aged tamari, charred leek oil, mountain sansho leaf',
        category: 'binchotan-hearth',
        categoryLabel: 'Binchotan Hearth',
        courseTiming: 'Min 68',
        intensity: 4,
        intensityLabel: 'Savory Depth',
        servingWarmth: 'Hot',
        provenance: 'Organic Sauvie Island root harvest · Barrel-aged Oregon soy',
        techniqueSpec: 'Simmered at 190 °F for 3 hrs · Grate-seared 30 sec',
        techniqueMeaning: 'Keeps a crisp bite through the center while carrying deep roasted umami on the rim.',
        pairing: 'Warm junmai kimoto sake (served at 105 °F)',
        dietaryNote: 'Plant-based & seafood-free · Contains naturally fermented soy.',
        containsSeafood: false,
        chefNote:
          'Slow simmering infuses every chamber of the lotus root with savory broth before a brief finish over open embers builds a subtle caramel glaze.',
      },
      {
        id: 'sum-05',
        orderCode: 'Course 05',
        orderNumber: '05',
        name: 'Roasted Brown Rice & Genmaicha Pour',
        sensorySummary: 'Warm, nutty toasted-grain aroma poured tableside to clear the palate after the hearth courses.',
        ingredientsLine: 'House-toasted Koshihikari rice, Shizuoka bancha leaf, spring water',
        category: 'tea-sweets',
        categoryLabel: 'Tea & Sweets',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        courseTiming: 'Min 92',
        intensity: 2,
        intensityLabel: 'Clean & Warm',
        servingWarmth: 'Steaming',
        provenance: 'Small-lot Shizuoka harvest · Unglazed Tokoname clay kyusu',
        techniqueSpec: '183 °F spring water · Two consecutive infusions',
        techniqueMeaning: 'Golden, rounded liquor with zero bitterness and a lingering toasted grain finish.',
        pairing: 'Served alongside a warm toasted sesame mochi bite',
        dietaryNote: 'Plant-based · Naturally low caffeine, dairy-free, seafood-free.',
        containsSeafood: false,
        chefNote:
          'Brewed directly at the walnut counter in porous clay that softens the mineral water and brings forward the calm sweetness of freshly roasted rice.',
      },
      {
        id: 'sum-06',
        orderCode: 'Course 06',
        orderNumber: '06',
        name: 'Toasted Rice Ice Cream & Sake Lees',
        sensorySummary: 'Velvety roasted-grain cream lifted by delicate fermented rice lees and sea salt.',
        ingredientsLine: 'House amazake reduction, puffed wild rice, flaky sea salt',
        category: 'tea-sweets',
        categoryLabel: 'Tea & Sweets',
        courseTiming: 'Min 108',
        intensity: 2,
        intensityLabel: 'Soft Sweet',
        servingWarmth: 'Chilled',
        provenance: 'Willamette Valley cream · Sake kasu from Forest Grove brewery',
        techniqueSpec: 'Spun at 21 °F · Finished tableside at 64 °F',
        techniqueMeaning: 'Melts cleanly on the palate with gentle cereal warmth rather than heavy sugar.',
        pairing: 'Final cup of light roasted hojicha stem tea',
        dietaryNote: 'Contains cultured dairy and trace fermented sake lees (alcohol-free option available).',
        containsSeafood: false,
        chefNote:
          'A subtle spoonful of aged sake lees brings gentle acidity to the nutty roasted rice cream, leaving the evening light and unhurried.',
      },
    ],
    seatingSlots: [
      {
        id: 'slot-1800',
        timeCode: '6:00 PM',
        label: 'First Seating',
        spaceName: 'Walnut Counter · 8 seats',
        capacityNote: '6 seasonal courses · 120 min',
        availabilityText: '2 seats left',
        tone: 'open',
        remainingSeats: 2,
        priceUsd: 165,
        pairingUsd: 65,
        occupiedSeats: [1, 2, 3, 6, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-2030',
        timeCode: '8:30 PM',
        label: 'Second Seating',
        spaceName: 'Walnut Counter · 8 seats',
        capacityNote: '6 seasonal courses · 130 min',
        availabilityText: '1 seat left',
        tone: 'limited',
        remainingSeats: 1,
        priceUsd: 165,
        pairingUsd: 65,
        occupiedSeats: [1, 2, 3, 4, 5, 6, 7],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-chef',
        timeCode: 'Full Counter',
        label: 'Private 8-Seat Buyout',
        spaceName: 'Full Counter Room',
        capacityNote: '7 curated courses & reserve teas',
        availabilityText: 'Booked',
        tone: 'full',
        remainingSeats: 0,
        priceUsd: 1480,
        pairingUsd: 480,
        occupiedSeats: [1, 2, 3, 4, 5, 6, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-private',
        timeCode: 'Tea Salon',
        label: 'Private · Up to 4 Guests',
        spaceName: 'Courtyard Tea Room',
        capacityNote: 'Reserved for Kiri Counter members',
        availabilityText: 'Members only',
        tone: 'member',
        remainingSeats: 0,
        priceUsd: 210,
        pairingUsd: 85,
        occupiedSeats: [],
        isCounterBlueprint: false,
      },
    ],
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn · Cedar & Rain',
    period: 'September – November · 16 guests nightly',
    heroEyebrow: 'Seasonal Omakase · Pearl District, Portland',
    heroTitleLines: ['Quiet hearth warmth', 'for autumn rain'],
    heroLead:
      'Six deeper courses for cool Pacific evenings—kombu-cured rockfish, cedar-smoked duck, Cascade chanterelles, and dark roasted tea.',
    counterCaption: 'Eight-seat black walnut counter · Warm evening light in the Pearl District',
    flavorArcHeadline:
      'Begins gently with wild mushroom dashi, crests at cedar-smoked duck over binchotan, and closes with warm chestnut cake.',
    flavorArcNote: '6 courses over 125 minutes · Richer autumn warmth, composed finish',
    menuPriceUsd: 175,
    courses: [
      {
        id: 'aut-01',
        orderCode: 'Course 01',
        orderNumber: '01',
        name: 'Kombu-Cured Oregon Rockfish',
        sensorySummary: 'Silky cured fillet bathed in clear golden chanterelle dashi and roasted ginger oil.',
        ingredientsLine: 'Cascade chanterelle dashi, roasted ginger oil, cracked white pepper',
        category: 'pacific-coast',
        categoryLabel: 'Pacific Coast',
        image: courseSeabassImg,
        objectPosition: '50% 48%',
        courseTiming: 'Min 05',
        intensity: 2,
        intensityLabel: 'Warm & Clear',
        servingWarmth: 'Warming',
        provenance: 'Astoria day-boats · Foraged Cascade golden chanterelles',
        techniqueSpec: 'Kombu-cured 18 hrs · Served at 62 °F',
        techniqueMeaning: 'Concentrates natural sweetness and firms the texture without heavy seasoning.',
        pairing: 'Chilled white peony mountain tea',
        dietaryNote: 'Contains finfish — mushroom-forward substitution available with advance notice.',
        containsSeafood: true,
        chefNote:
          'First-rain chanterelles steep softly into a clear bone-and-kelp broth, opening the autumn menu with forest aroma and quiet warmth.',
      },
      {
        id: 'aut-02',
        orderCode: 'Course 02',
        orderNumber: '02',
        name: 'Charcoal-Torched Monterey Squid',
        sensorySummary: 'Crisp scored surface brushed with aged miso tare, yielding a tender sweet interior.',
        ingredientsLine: 'Fermented miso glaze, slow-roasted garlic, julienned purple shiso',
        category: 'pacific-coast',
        categoryLabel: 'Pacific Coast',
        courseTiming: 'Min 24',
        intensity: 3,
        intensityLabel: 'Smoky Rich',
        servingWarmth: 'Warm',
        provenance: 'Hook-caught Pacific squid · Small-batch Willamette miso',
        techniqueSpec: 'Seared at 1,290 °F (18 sec) · Served at 108 °F',
        techniqueMeaning: 'Fine lattice scoring curls immediately over embers, locking in supple sweetness.',
        pairing: 'Unpasteurized Oregon nama sake (served cool)',
        dietaryNote: 'Contains mollusks — please share shellfish restrictions when booking.',
        containsSeafood: true,
        chefNote:
          'Micro-scored across the mantle so a brief pass over white-hot binchotan blisters the edges while leaving the center clean and tender.',
      },
      {
        id: 'aut-03',
        orderCode: 'Course 03',
        orderNumber: '03',
        name: 'Cedar-Smoked Willamette Duck',
        sensorySummary: 'Crackling lacquered skin carrying faint Pacific cedar, balanced by tart damson plum.',
        ingredientsLine: 'Charred lotus root, damson plum reduction, crushed green peppercorn',
        category: 'binchotan-hearth',
        categoryLabel: 'Binchotan Hearth',
        image: courseDuckImg,
        objectPosition: '50% 45%',
        courseTiming: 'Min 48',
        intensity: 5,
        intensityLabel: 'Deep Smoke',
        servingWarmth: 'Hot',
        provenance: 'Willamette Valley pasture duck · Hood River orchard damson plums',
        techniqueSpec: 'Core 135 °F · Cedar-rested 40 sec',
        techniqueMeaning: 'Plush rosy meat kissed with subtle woodland smoke—aromatic, never overpowering.',
        pairing: 'Aged roasted oolong or Dundee Hills Pinot Noir',
        dietaryNote: 'Seafood-free · Contains wildflower honey and stone fruit reduction.',
        containsSeafood: false,
        chefNote:
          'A slender shaving of seasoned cedar rests at the edge of the hearth, perfuming the glazed duck skin just before it meets tart slow-cooked plum jus.',
      },
      {
        id: 'aut-04',
        orderCode: 'Course 04',
        orderNumber: '04',
        name: 'Cascade Chanterelles & Charred Lotus',
        sensorySummary: 'Thick golden caps roasted whole on stoneware to hold their savory forest juices.',
        ingredientsLine: 'Cultured koji butter, freshly pressed black sesame oil, aged soy',
        category: 'binchotan-hearth',
        categoryLabel: 'Binchotan Hearth',
        courseTiming: 'Min 70',
        intensity: 4,
        intensityLabel: 'Earthy Umami',
        servingWarmth: 'Hot',
        provenance: 'Mount Hood foothills · House-cultured barley koji',
        techniqueSpec: 'Stoneware grate roasted · Served at 154 °F',
        techniqueMeaning: 'Caramelized outside edges give way to juicy, intensely aromatic mushroom flesh.',
        pairing: 'Warm yamahai junmai sake (108 °F)',
        dietaryNote: 'Plant-based & seafood-free · Contains soy and toasted sesame.',
        containsSeafood: false,
        chefNote:
          'Roasting intact caps directly on heated clay preserves their natural broth, finished tableside with a drop of warm toasted black sesame oil.',
      },
      {
        id: 'aut-05',
        orderCode: 'Course 05',
        orderNumber: '05',
        name: 'Dark-Roast Kukicha Stem Tea',
        sensorySummary: 'Deep notes of toasted crust and warm cedarwood to quiet the evening before dessert.',
        ingredientsLine: 'Slow-roasted Kyoto tea twigs, 187 °F Bull Run spring water',
        category: 'tea-sweets',
        categoryLabel: 'Tea & Sweets',
        image: craftTeaImg,
        objectPosition: '50% 50%',
        courseTiming: 'Min 95',
        intensity: 2,
        intensityLabel: 'Deep Warmth',
        servingWarmth: 'Steaming',
        provenance: 'Wazuka Valley autumn harvest · Unglazed Tokoname clay kyusu',
        techniqueSpec: '187 °F spring water · Two quiet infusions',
        techniqueMeaning: 'Full-bodied, soothing warmth with a lightly sweet roasted finish.',
        pairing: 'Accompanied by thin-sliced candied ginger',
        dietaryNote: 'Plant-based · Naturally low caffeine, dairy-free, seafood-free.',
        containsSeafood: false,
        chefNote:
          'Roasted slightly darker for autumn nights to echo hearth embers and warm the hands before stepping out into the rain.',
      },
      {
        id: 'aut-06',
        orderCode: 'Course 06',
        orderNumber: '06',
        name: 'Warm Chestnut Cake & Smoke Cream',
        sensorySummary: 'Tender roasted-chestnut crumb paired with cool binchotan-kissed milk ice cream.',
        ingredientsLine: 'Oregon chestnut flour, buckwheat honey, smoked cream, toasted hazelnut',
        category: 'tea-sweets',
        categoryLabel: 'Tea & Sweets',
        courseTiming: 'Min 112',
        intensity: 3,
        intensityLabel: 'Warm & Cool',
        servingWarmth: 'Warm & Cold',
        provenance: 'Willamette Valley chestnuts · Local buckwheat blossom honey',
        techniqueSpec: 'Cake served at 118 °F · Gelato at 23 °F',
        techniqueMeaning: 'Quiet hot-and-cold contrast with earthy sweetness and clean nutty finish.',
        pairing: 'Light steep of aged black tea',
        dietaryNote: 'Contains dairy, pasture eggs, chestnuts, and hazelnuts.',
        containsSeafood: false,
        chefNote:
          'A gentle interplay of warm chestnut cake and softly smoked cream closes the autumn progression on an unhurried, comforting note.',
      },
    ],
    seatingSlots: [
      {
        id: 'slot-1800',
        timeCode: '6:00 PM',
        label: 'First Seating',
        spaceName: 'Walnut Counter · 8 seats',
        capacityNote: '6 autumn courses · 125 min',
        availabilityText: '4 seats left',
        tone: 'open',
        remainingSeats: 4,
        priceUsd: 175,
        pairingUsd: 70,
        occupiedSeats: [1, 2, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-2030',
        timeCode: '8:30 PM',
        label: 'Second Seating',
        spaceName: 'Walnut Counter · 8 seats',
        capacityNote: '6 autumn courses · 130 min',
        availabilityText: '2 seats left',
        tone: 'limited',
        remainingSeats: 2,
        priceUsd: 175,
        pairingUsd: 70,
        occupiedSeats: [1, 2, 3, 4, 7, 8],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-chef',
        timeCode: 'Full Counter',
        label: 'Private 8-Seat Buyout',
        spaceName: 'Full Counter Room',
        capacityNote: '7 curated courses & reserve sake',
        availabilityText: '1 evening open',
        tone: 'limited',
        remainingSeats: 8,
        priceUsd: 1560,
        pairingUsd: 520,
        occupiedSeats: [],
        isCounterBlueprint: true,
      },
      {
        id: 'slot-private',
        timeCode: 'Tea Salon',
        label: 'Private · Up to 4 Guests',
        spaceName: 'Courtyard Tea Room',
        capacityNote: 'Reserved for Kiri Counter members',
        availabilityText: 'Members only',
        tone: 'member',
        remainingSeats: 0,
        priceUsd: 225,
        pairingUsd: 90,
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
          availabilityText: '5 seats left',
          tone: 'open',
          remainingSeats: 5,
          occupiedSeats: [1, 7, 8],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: '4 seats left',
          tone: 'open',
          remainingSeats: 4,
          occupiedSeats: [1, 2, 7, 8],
        };
      }
      if (slot.id === 'slot-chef') {
        return {
          ...slot,
          availabilityText: '1 evening open',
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
          availabilityText: '1 seat left',
          tone: 'limited',
          remainingSeats: 1,
          occupiedSeats: [1, 2, 3, 4, 5, 7, 8],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: 'Booked',
          tone: 'full',
          remainingSeats: 0,
          occupiedSeats: [1, 2, 3, 4, 5, 6, 7, 8],
        };
      }
      if (slot.id === 'slot-chef') {
        return {
          ...slot,
          availabilityText: 'Booked',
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
          availabilityText: '6 seats left',
          tone: 'open',
          remainingSeats: 6,
          occupiedSeats: [1, 2],
        };
      }
      if (slot.id === 'slot-2030') {
        return {
          ...slot,
          availabilityText: '3 seats left',
          tone: 'open',
          remainingSeats: 3,
          occupiedSeats: [1, 2, 6, 7, 8],
        };
      }
    }
    return slot;
  });
}

export function buildAvailabilityVerdict(
  slots: SeatingSlot[],
  dateKey: DateKey,
  options?: { omitPrefix?: boolean }
): string {
  const dateLabel = DATE_OPTIONS.find((d) => d.value === dateKey)?.shortLabel ?? 'Tonight';
  const prefix = options?.omitPrefix ? '' : `${dateLabel}: `;
  const s18 = slots.find((s) => s.id === 'slot-1800');
  const s20 = slots.find((s) => s.id === 'slot-2030');
  const totalMain = (s18?.remainingSeats ?? 0) + (s20?.remainingSeats ?? 0);

  if (totalMain === 0) {
    return options?.omitPrefix
      ? 'Both counter seatings are booked — select another evening below.'
      : `${dateLabel} is fully booked across both counter seatings — try the next available evening.`;
  }
  if ((s18?.remainingSeats ?? 0) >= 2 && (s20?.remainingSeats ?? 0) >= 2) {
    return `${prefix}${totalMain} seats open across 6:00\u00A0PM & 8:30\u00A0PM — center hearth positions available.`;
  }
  if ((s18?.remainingSeats ?? 0) >= 2) {
    const lateCount = s20?.remainingSeats ?? 0;
    const lateNote = lateCount === 1 ? ', 1 at 8:30\u00A0PM' : '';
    return `${prefix}${totalMain} seats open — ${s18?.remainingSeats} together at 6:00\u00A0PM${lateNote}.`;
  }
  if ((s20?.remainingSeats ?? 0) >= 2) {
    return `${prefix}${totalMain} seats left — room for two at the 8:30\u00A0PM seating.`;
  }
  return `${prefix}${totalMain} single seat left at 6:00\u00A0PM — reserve ahead to hold it.`;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
