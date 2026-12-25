import plateConcrete from '../assets/plate-concrete.jpg';
import plateCourtyard from '../assets/plate-courtyard.jpg';
import plateRammedEarth from '../assets/plate-rammed-earth.jpg';

export type IssueId = 'issue-14' | 'issue-13' | 'issue-12';
export type FontScaleMode = 'standard' | 'relaxed';
export type MaterialCategory =
  | 'all'
  | 'earth-stone'
  | 'concrete'
  | 'timber'
  | 'terracotta';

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
  category: Exclude<MaterialCategory, 'all'>;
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
    id: 'chapter-1',
    ordinal: '01',
    title: 'Laterite Stone & Passive Thermal Memory',
    shortTitle: 'Laterite & Thermal Lag',
  },
  {
    id: 'chapter-2',
    ordinal: '02',
    title: 'Roof-Slot Daylight on Board-Formed Concrete',
    shortTitle: 'Concrete & Roof Daylight',
  },
  {
    id: 'chapter-3',
    ordinal: '03',
    title: 'Stratified Rammed Earth & Deep Reveals',
    shortTitle: 'Rammed Earth Walls',
  },
  {
    id: 'plates',
    ordinal: '04',
    title: 'Architectural Field Survey Plates',
    shortTitle: 'Field Survey Plates',
  },
  {
    id: 'material-dossier',
    ordinal: '05',
    title: 'Material Dossier & Thermal Comparison',
    shortTitle: 'Material Dossier',
  },
];

export const MASTHEAD_SECTIONS = [
  { id: 'chapter-1', label: 'Essays' },
  { id: 'plates', label: 'Plates' },
  { id: 'material-dossier', label: 'Material Dossier' },
] as const;

export const ISSUES: JournalIssue[] = [
  {
    id: 'issue-14',
    code: 'ISSUE 14',
    selectLabel: 'Issue 14 · Rammed Earth & Calm',
    seasonLabel: 'ISSUE 14 · WINTER 2025 · MATERIAL & CLIMATE MONOGRAPH',
    title: 'Rammed Earth, Daylight & Thermal Calm',
    standfirst:
      'Step behind a 420 mm stone or rammed earth wall at midday and rooms feel 3–7°C cooler without mechanical air. Issue 14 surveys three monolithic works tuned to heat, daylight, and seasonal rain.',
    sensoryPromise:
      '420–500 mm monolithic walls keep rooms 3–7°C cooler indoors · 03 measured sections · 03 field plates',
    coverPlateId: 'plate-01',
    authors: 'Henrik Lindholm · Maya Deshmukh',
    photography: 'Clara Novak · Kenji Takahashi',
    surveyLocations: 'Goa · Setouchi · Vorarlberg',
    readMinutes: '12 min read',
    featuredChapterId: 'chapter-1',
    featuredChapterLabel: 'Read Chapter I',
    featuredChapterNote:
      'Complete monograph edition including three field essays, measured orthographic sections, and a four-material thermal dossier.',
    citationText:
      'Lindholm, H., & Deshmukh, M. (2025). Rammed earth, daylight, and thermal calm. Monolith Architectural Journal, (14), 18–41.',
  },
  {
    id: 'issue-13',
    code: 'ISSUE 13',
    selectLabel: 'Issue 13 · Highland Rammed Earth',
    seasonLabel: 'ISSUE 13 · AUTUMN 2025 · ARCHIVAL SELECTION',
    title: 'Compacted Earth & Recessed Timber Reveals',
    standfirst:
      'Where alpine winter nights fall below 5°C, local clay compacted into half-meter monolithic walls buffers outdoor swings while regulating indoor moisture. This Issue 13 selection focuses on hand-tamped formwork and deep rain-sheltered timber apertures.',
    sensoryPromise:
      '500 mm rammed earth dampens nocturnal swings by 7.4°C · 450 mm stone plinth · 750 mm roof overhang',
    coverPlateId: 'plate-03',
    authors: 'Lukas Moser · Maya Deshmukh',
    photography: 'Martin Krenn',
    surveyLocations: 'Bregenz · Schwarzenberg · Dornbirn',
    readMinutes: '10 min read',
    featuredChapterId: 'chapter-3',
    featuredChapterLabel: 'Open Chapter III · Rammed Earth',
    featuredChapterNote:
      'Selected Issue 13 archive — the complete print dossier is reserved for subscribers; Chapter III and the rammed earth technical sheet remain open below.',
    citationText:
      'Moser, L., & Deshmukh, M. (2025). Compacted earth and recessed timber reveals. Monolith Architectural Journal, (13), 10–33.',
  },
  {
    id: 'issue-12',
    code: 'ISSUE 12',
    selectLabel: 'Issue 12 · Cast Concrete & Light',
    seasonLabel: 'ISSUE 12 · SUMMER 2025 · ARCHIVAL SELECTION',
    title: 'Board-Formed Concrete & Zenithal Daylight',
    standfirst:
      'Rather than punching wide perimeter openings that invite glare and solar gain, a single 680 mm roof slot grazes rough-sawn pine formwork, casting an unhurried band of daylight across honed dark basalt for five quiet hours.',
    sensoryPromise:
      '680 mm linear roof slot eliminates direct glare · 115 mm pine formwork softens a 6.4 m cast wall',
    coverPlateId: 'plate-02',
    authors: 'Maya Deshmukh · Kenji Takahashi',
    photography: 'Kenji Takahashi',
    surveyLocations: 'Setouchi · Naoshima · Kurashiki',
    readMinutes: '11 min read',
    featuredChapterId: 'chapter-2',
    featuredChapterLabel: 'Open Chapter II · Roof Daylight',
    featuredChapterNote:
      'Selected Issue 12 archive — full print monograph held in the editorial library; Chapter II and the 1:50 skylight section remain open below.',
    citationText:
      'Deshmukh, M., & Takahashi, K. (2025). Board-formed concrete and zenithal daylight. Monolith Architectural Journal, (12), 22–47.',
  },
];

export const PLATES: ArchivalPlate[] = [
  {
    id: 'plate-01',
    number: 'Plate 01',
    src: plateCourtyard,
    aspect: '3/2',
    title: 'Laterite Courtyard House, Assagao',
    alt: 'Courtyard residence built from warm rust-brown laterite stone blocks, slatted hardwood timber screens, deep verandah colonnade, and still reflecting pool beneath an overcast sky',
    locationShort: 'Assagao · Goa',
    sensoryCue: '3.2°C cooler indoors · Slatted timber verandah over still water',
    subtitle: 'Hand-quarried laterite masonry, deep hardwood verandah, and evaporative pool.',
    livedAtmosphere:
      'Standing beneath the two-meter timber verandah looking across the dark reflecting basin, monsoon breezes cross the water carrying the mineral scent of damp stone while stripping midday heat from the air.',
    coordinates: '15°35′N 73°46′E',
    architect: 'Studio Varma & Local Masons',
    photographer: 'Clara Novak',
    year: '2024',
    focalLength: '35 mm tilt-shift · f/8 · ISO 100',
    lightOrientation: 'North–Northeast · 09:40 · Even overcast sky',
    lightHumanMeaning:
      'Soft diffused cloud light reveals every cellular pore of the laterite blocks and recessed lime mortar joints without harsh shadows.',
    thermalSpec: '420 mm laterite wall · 10.5 hr thermal lag · 58–64% indoor RH',
    thermalHumanMeaning:
      'Peak solar radiation at 13:00 takes over ten hours to cross the masonry — interiors remain roughly 3.2°C cooler than the sunlit court.',
    surfaceNote:
      'Iron-rich laterite quarried at 3.5 m depth near Mapusa, dressed into 400 × 200 × 150 mm blocks with lime-sand joints raked back 8 mm to hold crisp shadow lines.',
    relatedChapterId: 'chapter-1',
    relatedChapterLabel: 'Read Chapter I',
  },
  {
    id: 'plate-02',
    number: 'Plate 02',
    src: plateConcrete,
    aspect: '3/4',
    title: 'Board-Formed Concrete Gallery, Setouchi',
    alt: 'Tall architectural gallery cast in situ with horizontal wood-grain concrete walls, regular tie-rod recesses, and a sharp diagonal beam of natural daylight falling from a narrow roof slot onto dark honed basalt paving',
    locationShort: 'Setouchi · Okayama',
    sensoryCue: 'Glare-free skylight wash · Calm daylight across honed basalt',
    subtitle: 'Narrow zenithal light slot grazing horizontal pine-board concrete formwork.',
    livedAtmosphere:
      'Inside the six-meter volume, footsteps soften against raw cast surfaces imprinted with pine grain; a single diagonal plane of winter sun marks the passage of hours in complete stillness.',
    coordinates: '34°39′N 134°08′E',
    architect: 'Takahashi Spatial Workshop',
    photographer: 'Kenji Takahashi',
    year: '2025',
    focalLength: '28 mm · f/11 · ISO 200',
    lightOrientation: 'Southeast roof slot · 10:15 · 28° winter sun angle',
    lightHumanMeaning:
      'Raking daylight washes down the matte concrete texture instead of striking visitors at eye level.',
    thermalSpec: '320 mm cast wall · 2,420 kg/m³ density · 1.65 W/m·K conductivity',
    thermalHumanMeaning:
      'Because dense concrete conducts heat faster than stone or earth, the envelope limits glazing to one narrow skylight above a glare-absorbing dark basalt floor.',
    surfaceNote:
      '115 mm rough-sawn pine boards laid horizontally with a 600 × 1,200 mm tie-rod grid left unplastered; floor finished in flamed and honed dark basalt slabs.',
    relatedChapterId: 'chapter-2',
    relatedChapterLabel: 'Read Chapter II',
  },
  {
    id: 'plate-03',
    number: 'Plate 03',
    src: plateRammedEarth,
    aspect: '3/4',
    title: 'Stratified Rammed Earth House, Vorarlberg',
    alt: 'Close architectural study of a layered terracotta and sandy-clay rammed earth facade framing a deeply recessed dark oiled timber casement window',
    locationShort: 'Bregenz · Vorarlberg',
    sensoryCue: '7.4°C diurnal damping · Deep timber window reveal sheds rain',
    subtitle: 'Hand-compacted 120 mm mineral earth lifts around a deeply recessed oak frame.',
    livedAtmosphere:
      'Resting a palm on the banded ochre and limestone-clay strata feels dry and gently tempered despite mist outside; the 240 mm oiled timber sill forms a quiet window seat framed against the alpine fog.',
    coordinates: '47°30′N 09°44′E',
    architect: 'Moser Earthworks & Timber Guild',
    photographer: 'Martin Krenn',
    year: '2024',
    focalLength: '50 mm · f/5.6 · ISO 160',
    lightOrientation: 'Diffused northwest · 15:20 · Soft post-rain light',
    lightHumanMeaning:
      'Cool afternoon light after rain accentuates the mineral color shifts between compacted strata and deepens the shadow inside the recessed timber jamb.',
    thermalSpec: '500 mm rammed earth · 0.88 W/m·K · 7.4°C indoor swing reduction',
    thermalHumanMeaning:
      'Even when mountain nights fall below 5°C, the half-meter earth mass holds interior temperatures steady with zero surface condensation.',
    surfaceNote:
      'Unstabilized excavation loam blended with crushed limestone aggregate, compacted in 120 mm lifts; beeswax-oiled hardwood casement set 240 mm back from the outer plane.',
    relatedChapterId: 'chapter-3',
    relatedChapterLabel: 'Read Chapter III',
  },
];

export const FOOTNOTES: FootnoteEntry[] = [
  {
    id: '1',
    chapterId: 'chapter-1',
    anchorLabel: '[1]',
    heading: 'Why laterite walls stay cool through peak afternoon sun',
    plainSummary: 'Midday heat takes over 10 hours to traverse the wall — arriving only after nightfall.',
    body: 'Continuous sensor logging at the Assagao courtyard house (Nov 2024 – Jan 2025) recorded a 10.5-hour thermal phase lag across the 420 mm laterite envelope, holding indoor temperature variance below 2.6°C.',
    sourceRef: 'Monolith Climate Log · Sample LT-24B.',
  },
  {
    id: '2',
    chapterId: 'chapter-2',
    anchorLabel: '[2]',
    heading: 'Controlled luminance on raw pine-formed concrete',
    plainSummary: 'The matte wall reflects only 34% of incident light, keeping bright daylight bands calm.',
    body: 'Cast with washed river sand and zero surface sealer, the board-formed wall maintains a 34% diffuse reflectance value — enough to read sharp winter sun geometry without visual glare at eye level.',
    sourceRef: 'Setouchi Gallery Daylight Photometry · Winter Solstice.',
  },
  {
    id: '3',
    chapterId: 'chapter-3',
    anchorLabel: '[3]',
    heading: 'How unstabilized rammed earth buffers indoor humidity',
    plainSummary: 'Leaving cement out allows clay pores to absorb damp air and release it during dry spells.',
    body: 'The Vorarlberg mix pairs 62% sandy silt loam, 24% crushed limestone gravel (3–12 mm), and 14% binding clay compacted at 11% optimal moisture, preserving vapor permeability across all four seasons.',
    sourceRef: 'Field Interview · Master Earthbuilder Anton Kaufmann, 2024.',
  },
];

export const MATERIALS: MaterialRecord[] = [
  {
    id: 'mat-04',
    code: 'MAT-04',
    name: 'Hardwood Timber',
    subtitle: 'Reclaimed teak screens, cold tung oil finish',
    category: 'timber',
    sensoryFeeling: 'Blocks direct solar glare at the verandah edge; stays cool to the touch all afternoon',
    thermalVerdict:
      'Lowest conductivity of the four specimens (0.17 W/m·K) — nearly 5× more insulating than Standard Brick, making it ideal as an outer sun-filtering screen.',
    coolingEffect: 'Intercepts direct sun at the verandah',
    density: '920 kg/m³',
    densityNum: 920,
    conductivity: '0.17 W/m·K',
    conductivityNum: 0.17,
    origin: 'Salvaged Structural Stock · Konkan',
    application: 'Sliding louvred sun screens, deep verandah colonnade frames',
    archivalNote:
      'Decades of prior seasoning eliminate dimensional warping, allowing slender 28 × 45 mm battens to hold crisp vertical alignment across coastal monsoon humidity swings.',
    weatheringBehavior:
      'Matures into a deep silvered umber beneath sheltered eaves; re-oiled with cold-pressed tung oil every two years.',
    fieldSample: 'Archive Sample HT-24A · 12.8% equilibrium core moisture.',
  },
  {
    id: 'mat-01',
    code: 'MAT-01',
    name: 'Laterite Stone',
    subtitle: 'Hand-quarried iron-rich masonry blocks',
    category: 'earth-stone',
    sensoryFeeling: 'Keeps interiors ~3.2°C cooler at midday · Passively buffers monsoon humidity',
    thermalVerdict:
      'Outperforms Standard Brick (0.72 vs. 0.81 W/m·K) while 420 mm wall mass creates a 10.5-hour thermal lag — keeping rooms 3–7°C cooler indoors during heatwaves.',
    coolingEffect: 'Cools midday rooms by ~3.2°C',
    density: '1,850 kg/m³',
    densityNum: 1850,
    conductivity: '0.72 W/m·K',
    conductivityNum: 0.72,
    origin: 'Mapusa Quarry · Goa',
    application: '400–420 mm load-bearing walls, courtyard evaporative plinths',
    archivalNote:
      'An interconnected matrix of iron-oxide capillary pores absorbs excess ambient vapor during wet months and releases evaporative coolness as dry breezes cross the courtyard.',
    weatheringBehavior:
      'Case-hardens upon air exposure; develops a quiet patina of fine moss along shaded base courses after three wet seasons.',
    fieldSample: 'Archive Sample LT-24B · 11.4% water absorption by mass.',
  },
  {
    id: 'mat-03',
    code: 'MAT-03',
    name: 'Rammed Earth',
    subtitle: 'Compacted local clay & gravel, 120 mm lifts',
    category: 'earth-stone',
    sensoryFeeling: 'Holds steady highland warmth overnight · Cuts day-night swings by up to 7.4°C',
    thermalVerdict:
      'Conductivity (0.88 W/m·K) sits near Standard Brick, yet half-meter monolithic mass stabilizes rooms 3–7°C cooler indoors in summer and dry-warm through 5°C mountain nights.',
    coolingEffect: 'Dampens diurnal swings by 7.4°C',
    density: '1,980 kg/m³',
    densityNum: 1980,
    conductivity: '0.88 W/m·K',
    conductivityNum: 0.88,
    origin: 'Site Excavation · Vorarlberg',
    application: '500 mm monolithic bearing walls, 240 mm recessed window reveals',
    archivalNote:
      'Each compacted lift preserves subtle mineral shifts from the excavation pit, turning the structural elevation into a legible geological section.',
    weatheringBehavior:
      'Protected by a 450 mm cut-stone splash plinth and 750 mm roof overhang so driving rain sheds well clear of the earthen base.',
    fieldSample: 'Archive Sample RE-24C · 2.4 MPa dry compressive strength.',
  },
  {
    id: 'mat-02',
    code: 'MAT-02',
    name: 'Board-Formed Concrete',
    subtitle: '115 mm rough-sawn pine formwork, cast in situ',
    category: 'concrete',
    sensoryFeeling: 'Conducts heat twice as fast as brick — relies on a narrow roof slot to stay serene',
    thermalVerdict:
      'High conductivity (1.65 W/m·K) suits shaded gallery walls and zenithal light baffles rather than sun-exposed facades, pairing structural poise with glare control.',
    coolingEffect: 'Diffuses raking glare on pine grain',
    density: '2,420 kg/m³',
    densityNum: 2420,
    conductivity: '1.65 W/m·K',
    conductivityNum: 1.65,
    origin: 'In-Situ Mix · Setouchi Aggregate',
    application: 'Monolithic gallery walls, cantilevered zenithal skylight curb',
    archivalNote:
      'Fine timber grain transferred onto raw cement paste scatters raking sunlight across the 6.4 m plane, softening the acoustic and visual weight of structural concrete.',
    weatheringBehavior:
      'Holds a stable warm mineral gray indoors; exterior parapet drips treated with breathable silane impregnant.',
    fieldSample: 'Archive Sample BC-25A · C30/37 grade, 0.44 w/c ratio.',
  },
];

export const MATERIAL_FILTER_OPTIONS: { value: MaterialCategory; label: string; meta: string }[] = [
  { value: 'all', label: 'All Materials', meta: '04 field specimens' },
  { value: 'earth-stone', label: 'Earth & Stone', meta: '02 field specimens' },
  { value: 'concrete', label: 'Structural Concrete', meta: '01 field specimen' },
  { value: 'timber', label: 'Reclaimed Timber', meta: '01 field specimen' },
  { value: 'terracotta', label: 'Facade Terracotta', meta: 'In field survey · 00' },
];
