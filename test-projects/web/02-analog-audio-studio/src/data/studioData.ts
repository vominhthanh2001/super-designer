import macroTubesImg from '../assets/macro-tubes.jpg';
import macroRibbonMicImg from '../assets/macro-ribbon-mic.jpg';

export type MasteringFormatId = 'hires-24-96' | 'vinyl-180g' | 'tape-quarter';
export type MasteringModeId = 'tube-class-a' | 'studio-neutral' | 'tape-comp';
export type StudioBranchId = 'all' | 'nashville' | 'london';

export interface MasteringFormat {
  id: MasteringFormatId;
  label: string;
  shortLabel: string;
  spec: string;
  humanAudienceHint: string;
  targetLufs: number;
  subContourDb: number;
  airRollDb: number;
  headroomDb: number;
}

export interface MasteringMode {
  id: MasteringModeId;
  label: string;
  harmonicThd: number;
  phaseCorr: number;
  lowWarmthDb: number;
  midPresenceDb: number;
  highShelfDb: number;
  sensorySummary: string;
  craftNote: string;
}

export interface HardwareSpec {
  label: string;
  value: string;
  humanMeaning: string;
}

export interface HardwareItem {
  id: string;
  code: string;
  name: string;
  category: string;
  branchTag: string;
  sensoryHook: string;
  signatureFact: string;
  listeningOutcome: string;
  mediaType: 'photo' | 'schematic-transformer' | 'schematic-room';
  imageSrc?: string;
  imageAlt: string;
  aspectClass: 'aspect-[3/4]' | 'aspect-[3/2]';
  specs: HardwareSpec[];
  circuitNotes: string[];
  pairingNotes: string[];
}

export interface SignalStage {
  index: number;
  code: string;
  title: string;
  sensoryEffect: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
  metricMeaning: string;
  hardwareTag: string;
}

export type AvailabilityTone = 'open' | 'scheduled' | 'full';
export type PackageCategory = 'recording' | 'mastering' | 'craft';

export interface SessionPackage {
  id: string;
  name: string;
  category: PackageCategory;
  branches: ('nashville' | 'london')[];
  branchLabel: string;
  durationNote: string;
  outcomeNote: string;
  signalPathNote: string;
  availabilityLabel: string;
  availabilityTone: AvailabilityTone;
  priceUsd: number;
  defaultFormat: MasteringFormatId;
  deliverables: string[];
}

export interface StudioBranch {
  id: 'nashville' | 'london';
  city: string;
  roomName: string;
  address: string;
  specialty: string;
  acousticHighlight: string;
  hours: string;
  defaultRoomOption: string;
}

export const MASTERING_FORMATS: MasteringFormat[] = [
  {
    id: 'hires-24-96',
    label: 'Digital & Hi-Res',
    shortLabel: 'Hi-Res 24/96',
    spec: 'Spotify · Apple Digital Masters · 24-bit/96kHz',
    humanAudienceHint: 'Spotify & Apple Music',
    targetLufs: -14.0,
    subContourDb: 0.0,
    airRollDb: 0.3,
    headroomDb: -1.0,
  },
  {
    id: 'vinyl-180g',
    label: '180g Vinyl Lacquer',
    shortLabel: 'Vinyl 180g',
    spec: 'RIAA Curve · 33⅓ RPM Lacquer Reference',
    humanAudienceHint: '180g vinyl pressing',
    targetLufs: -12.5,
    subContourDb: -1.4,
    airRollDb: -0.9,
    headroomDb: -1.5,
  },
  {
    id: 'tape-quarter',
    label: '1/4" Master Tape',
    shortLabel: '1/4" Tape',
    spec: '15 ips NAB · Hand-Calibrated SM900 Tape',
    humanAudienceHint: '1/4" analog tape archive',
    targetLufs: -11.8,
    subContourDb: 0.8,
    airRollDb: -0.6,
    headroomDb: -0.8,
  },
];

export const MASTERING_MODES: MasteringMode[] = [
  {
    id: 'tube-class-a',
    label: 'Class-A Tube',
    harmonicThd: 0.24,
    phaseCorr: 0.94,
    lowWarmthDb: 1.1,
    midPresenceDb: 0.4,
    highShelfDb: 0.6,
    sensorySummary:
      'Enriches vocal body and acoustic warmth with a silky, open top end.',
    craftNote: 'Zero-feedback single-ended 300B triodes · musical 2nd-order harmonics',
  },
  {
    id: 'studio-neutral',
    label: 'Neutral',
    harmonicThd: 0.04,
    phaseCorr: 0.99,
    lowWarmthDb: 0.0,
    midPresenceDb: 0.0,
    highShelfDb: 0.0,
    sensorySummary:
      'Preserves the exact transient speed and headroom of your original mix.',
    craftNote: 'Direct balanced transformer path · pure linear dynamics',
  },
  {
    id: 'tape-comp',
    label: 'Tape Saturation',
    harmonicThd: 0.36,
    phaseCorr: 0.91,
    lowWarmthDb: 1.5,
    midPresenceDb: -0.3,
    highShelfDb: -0.7,
    sensorySummary:
      'Glues drums and bass into a cohesive punch while rounding harsh peaks.',
    craftNote: '15 ips flux saturation · smooth peak rounding and low-end weight',
  },
];

export const HARDWARE_ITEMS: HardwareItem[] = [
  {
    id: 'km-300b',
    code: 'KM-300B',
    name: 'Class-A Tube Preamplifier',
    category: 'Input Gain Stage',
    branchTag: 'Nashville & London',
    sensoryHook:
      'Gives vocals and acoustic guitars rich body and breath without brittle glare.',
    signatureFact: '0.18% 2nd-Order Harmonics · 116 dB Dynamic Range',
    listeningOutcome:
      'Built for vocalists and acoustic ensembles seeking the intimacy of a cedar live room — adding subtle harmonic weight where solid-state stages sound sterile.',
    mediaType: 'photo',
    imageSrc: macroTubesImg,
    imageAlt:
      'Three Class-A vacuum tubes glowing warm amber inside a brushed dark aluminum chassis',
    aspectClass: 'aspect-[3/4]',
    specs: [
      {
        label: 'Tube Harmonics (THD+N)',
        value: '0.18% @ +4 dBu',
        humanMeaning: 'Gentle even-order sheen that rounds out lower-mid body',
      },
      {
        label: 'Measured Dynamic Range',
        value: '116 dB (A-weighted)',
        humanMeaning: 'Whisper-quiet floor revealing delicate breath and room decay',
      },
      {
        label: 'Input / Output Impedance',
        value: '10 kΩ / 600 Ω balanced',
        humanMeaning: 'Drives vintage ribbons and modern condensers without loading',
      },
      {
        label: 'Frequency Response',
        value: '14 Hz – 48 kHz (±0.3 dB)',
        humanMeaning: 'Extended sub authority and airy upper harmonics',
      },
      {
        label: 'Workshop Serial',
        value: 'KM-PRE-042',
        humanMeaning: 'Point-to-point hand-wired at our Nashville custom shop',
      },
    ],
    circuitNotes: [
      'Dual-mono linear regulated DC filament rails eliminate 60Hz/50Hz mains hum across both rooms.',
      'Point-to-point OCC silver-plated copper wiring with zero electrolytic capacitors in the audio path.',
    ],
    pairingNotes: [
      'Ideal for folk vocals, jazz trios, chamber strings, and singer-songwriter records needing close-mic weight.',
      'Engineers stabilize filament bias for 18 minutes prior to every mastering print or lacquer cut.',
    ],
  },
  {
    id: 'tx-600',
    code: 'TX-600',
    name: 'Balanced Permalloy Transformer',
    category: 'Isolation & Low-End Phase',
    branchTag: 'Nashville & London',
    sensoryHook:
      'Locks sub-bass authority and stereo separation cleanly even at club playback levels.',
    signatureFact: '80% Nickel Permalloy Core · 124 dB Headroom',
    listeningOutcome:
      'Strips away converter hash between DAW playback and analog bus stages, anchoring kick and bass dead-center so mixes translate firmly across headphones and festival rigs.',
    mediaType: 'schematic-transformer',
    imageAlt:
      'Technical schematic of the TX-600 balanced permalloy transformer with dual mu-metal shielding and star ground',
    aspectClass: 'aspect-[3/2]',
    specs: [
      {
        label: 'Low-End Linearity (20 Hz)',
        value: '0.032% (+18 dBu)',
        humanMeaning: 'Deep sub notes stay tight and articulated without mud',
      },
      {
        label: 'Linear Headroom',
        value: '124 dB',
        humanMeaning: 'Handles full orchestral swells without core saturation',
      },
      {
        label: 'Turns Ratio',
        value: '600 Ω : 600 Ω (1:1)',
        humanMeaning: 'Transfers full transient energy cleanly between console stages',
      },
      {
        label: 'Stereo Crosstalk',
        value: '-98 dB @ 10 kHz',
        humanMeaning: 'Wide, pinpoint instrument placement across the stereo field',
      },
      {
        label: 'Core Winding Spec',
        value: 'TX-PERM-600B',
        humanMeaning: 'Bifilar symmetric winding rejecting stray magnetic interference',
      },
    ],
    circuitNotes: [
      'Full galvanic isolation between digital converters and Class-A tube stages eliminates ground loops.',
      'Double mu-metal enclosure blocks stray electromagnetic flux from nearby power transformers.',
    ],
    pairingNotes: [
      'Maintains phase coherence below 35Hz — essential for reliable 180g vinyl groove geometry.',
      'Equipped with a clickless A/B hard bypass relay for instant artist auditions at the desk.',
    ],
  },
  {
    id: 'room-r02',
    code: 'R-02',
    name: 'Red Cedar Acoustic Room',
    category: 'Reference Monitoring',
    branchTag: 'Music Row · Nashville',
    sensoryHook:
      'Reveals micro-dynamics and reverb tails accurately with zero listening fatigue.',
    signatureFact: 'RT60 0.24s Decay · NC-14 Noise Floor',
    listeningOutcome:
      'An honest, non-hyped monitoring space where artists and producers sign off on final masters with confidence — when it translates in R-02, it holds together everywhere.',
    mediaType: 'schematic-room',
    imageAlt:
      'Acoustic plan of Room R-02 featuring a red cedar QRD-7 rear diffuser and equilateral monitoring triangle',
    aspectClass: 'aspect-[3/2]',
    specs: [
      {
        label: 'Reverberation Time (RT60)',
        value: '0.24 seconds',
        humanMeaning: 'Dry, natural transient decay free of bass bloom or flutter',
      },
      {
        label: 'Listening Position Flatness',
        value: '±1.6 dB',
        humanMeaning: 'Hear the true tonal balance of your mix without flattery',
      },
      {
        label: 'Room Noise Floor',
        value: 'NC-14 (18.5 dBA)',
        humanMeaning: 'Quieter than a midnight library — every fade-out stays exposed',
      },
      {
        label: 'Monitor Geometry',
        value: '2.45 m equilateral',
        humanMeaning: 'Stable phantom center for both engineer and attending artist',
      },
      {
        label: 'Studio Location',
        value: 'Nashville · Studio A (R-02)',
        humanMeaning: 'Acoustically matched to Room B in Soho, London',
      },
    ],
    circuitNotes: [
      'Prime-number QRD-7 Western Red Cedar rear diffuser preserves natural high-frequency spaciousness.',
      'Neoprene-floated concrete slab decouples street and HVAC vibration below 18Hz.',
    ],
    pairingNotes: [
      'Dedicated client sofa aligned on the primary acoustic axis for attended A/B master approvals.',
      'Verified quarterly with free-field measurement microphones to maintain Nashville/London parity.',
    ],
  },
  {
    id: 'rb-14',
    code: 'RB-14',
    name: 'Brass-Mesh Ribbon Microphone',
    category: 'Vocals & Acoustic Tracking',
    branchTag: 'Nashville & London',
    sensoryHook:
      'Captures vocals, brass, and acoustic strings with the smooth ease of the human ear.',
    signatureFact: '1.8 µm Aluminum Ribbon · Figure-8 Pattern',
    listeningOutcome:
      'Where bright condensers exaggerate sibilance and pick noise, the RB-14 captures expressive vocal tone, horns, and room ambience that sit effortlessly inside dense mixes.',
    mediaType: 'photo',
    imageSrc: macroRibbonMicImg,
    imageAlt:
      'Matte-black brass-mesh ribbon microphone suspended in a CNC-machined studio shockmount',
    aspectClass: 'aspect-[3/4]',
    specs: [
      {
        label: 'Maximum Sound Pressure',
        value: '132 dB SPL (< 0.12% THD)',
        humanMeaning: 'Handles close-miked guitar amps and horns without breakup',
      },
      {
        label: 'Capture Dynamic Range',
        value: '119 dB',
        humanMeaning: 'Tracks hushed verses and soaring choruses in one take',
      },
      {
        label: 'Output Impedance',
        value: '270 Ω balanced',
        humanMeaning: 'Pairs directly into the KM-300B tube stage with zero loss',
      },
      {
        label: 'Polar Pattern',
        value: 'Symmetric Figure-8',
        humanMeaning: 'Natural side rejection ideal for duet tracking or room bleed control',
      },
      {
        label: 'Workshop Serial',
        value: 'KM-MIC-014',
        humanMeaning: 'CNC-milled isolation cradle eliminates floor-borne rumble',
      },
    ],
    circuitNotes: [
      'Dual-layer open-weave brass grille dampens headbasket resonance for a velvety upper midrange.',
      'Open-flow neodymium magnet geometry tames proximity buildup during intimate vocal takes.',
    ],
    pairingNotes: [
      'First-call microphone for acoustic vocals, dreadnought guitars, fiddle, and brass sections.',
      'Matched directly to the KM-300B preamp for 62 dB of quiet, all-tube gain.',
    ],
  },
];

export const SIGNAL_STAGES: SignalStage[] = [
  {
    index: 0,
    code: 'STAGE 01',
    title: 'Class-A Tube Preamplifier',
    sensoryEffect: 'Deepens vocal weight and three-dimensional stage depth',
    detail:
      'Your mix enters through balanced transformers into matched 300B Class-A triodes, adding natural 2nd-order harmonic density so vocals step forward without squashing dynamics.',
    metricLabel: 'Clean Headroom',
    metricValue: '+14.0 dBu',
    metricMeaning: 'Generous analog margin for loud choruses without hard clipping',
    hardwareTag: 'KM-300B · Class-A Triode',
  },
  {
    index: 1,
    code: 'STAGE 02',
    title: 'Passive Inductor EQ',
    sensoryEffect: 'Carves clean instrument separation with open, silky air',
    detail:
      'Permalloy-core inductors on 0.5 dB stepped rotary switches tighten 60Hz weight and lift 12kHz sheen identically across left and right channels with minimal phase shift.',
    metricLabel: 'Recall Precision',
    metricValue: '±0.05 dB',
    metricMeaning: 'Exact left/right stereo matching with under 2.8° phase shift',
    hardwareTag: 'EQ-P2 · Stepped Switches',
  },
  {
    index: 2,
    code: 'STAGE 03',
    title: '1/4" Tape & Master Print',
    sensoryEffect: 'Binds every element into a cohesive release-ready master',
    detail:
      'The signal prints through a calibrated 15 ips Studer 1/4" deck to glue transients together before 24-bit/96kHz capture for streaming, CD DDP, or 180g vinyl lacquer cutting.',
    metricLabel: 'Print Standard',
    metricValue: '15 ips · 96kHz',
    metricMeaning: 'Consistent tonal translation from earbuds to 180g vinyl',
    hardwareTag: 'TX-600 · 1/4" Tape Deck',
  },
];

export const STUDIO_BRANCHES: StudioBranch[] = [
  {
    id: 'nashville',
    city: 'Nashville',
    roomName: 'Studio A & Custom Shop',
    address: '1208 16th Ave S, Music Row, Nashville',
    specialty:
      'Acoustic Tracking · Full Analog Mastering · Lacquer Reference Cuts · Tube Calibration',
    acousticHighlight: 'Red Cedar Room RT60 0.24s · NC-14 Floor',
    hours: 'Mon – Sat · 09:00 – 20:00',
    defaultRoomOption: 'nashville-a',
  },
  {
    id: 'london',
    city: 'London',
    roomName: 'Room B · Soho',
    address: '24 Berwick Street, Soho, London',
    specialty:
      'Vocal & Acoustic Tracking · Class-A Tube Mastering · Attended Playback with Engineer',
    acousticHighlight: 'Matched KM-300B Chain & 1/4" Studer Deck',
    hours: 'Mon – Sat · 09:30 – 20:30',
    defaultRoomOption: 'london-b',
  },
];

export const SESSION_PACKAGES: SessionPackage[] = [
  {
    id: 'mastering-single',
    name: 'Single Mastering',
    category: 'mastering',
    branches: ['nashville', 'london'],
    branchLabel: 'Nashville & London',
    durationNote: '1 track · Up to 6 min · 48-hour turnaround',
    outcomeNote: 'Forward vocals and competitive loudness tuned for Spotify & Apple Music',
    signalPathNote: 'KM-300B Class-A Tube + Passive EQ · 24-bit/96kHz & Streaming Masters',
    availabilityLabel: 'Open this week',
    availabilityTone: 'open',
    priceUsd: 180,
    defaultFormat: 'hires-24-96',
    deliverables: [
      '24-bit/96kHz studio archival WAV master',
      'Apple Digital Masters & Spotify calibrated release master (-14 LUFS)',
      '2 complimentary revision passes with engineer notes',
    ],
  },
  {
    id: 'analog-vocal-session',
    name: 'Analog Vocal & Acoustic Session',
    category: 'recording',
    branches: ['nashville', 'london'],
    branchLabel: 'Nashville & London',
    durationNote: '4-hour block · Senior engineer & acoustic live room',
    outcomeNote: 'Intimate live vocal and acoustic takes through ribbon mics and Class-A tubes',
    signalPathNote: 'RB-14 Ribbon Mic + KM-300B Tube Preamp + 96kHz Conversion',
    availabilityLabel: 'Open this week',
    availabilityTone: 'open',
    priceUsd: 360,
    defaultFormat: 'hires-24-96',
    deliverables: [
      '4-hour attended tracking session in Studio A (Nashville) or Room B (London)',
      'Comp-ready 24-bit/96kHz multitrack stems with full recall sheets',
      'Same-day analog reference mix delivered at session close',
    ],
  },
  {
    id: 'mastering-album',
    name: 'Full Album Mastering (8–12 Tracks)',
    category: 'mastering',
    branches: ['nashville', 'london'],
    branchLabel: 'Nashville & London',
    durationNote: '8–12 tracks · Cohesive sequencing & tonal continuity',
    outcomeNote: 'Unified emotional pacing and tonal balance from opener to closer',
    signalPathNote: 'Full Analog Chain + 1/4" 15 ips Tape Print + DDP CD Master',
    availabilityLabel: '5-day lead time',
    availabilityTone: 'scheduled',
    priceUsd: 1450,
    defaultFormat: 'tape-quarter',
    deliverables: [
      'Hi-Res 24/96, Streaming, and verified DDP CD production image',
      '1 archival 1/4" SM900 master tape reel of the sequenced album',
      'Attended approval listening session in Nashville or London',
    ],
  },
  {
    id: 'lacquer-cut',
    name: '12" Reference Lacquer Cut',
    category: 'craft',
    branches: ['nashville'],
    branchLabel: 'Nashville Custom Shop',
    durationNote: '12-inch acetate reference · 33⅓ or 45 RPM',
    outcomeNote: 'Verify real-world vinyl playback before committing to factory stampers',
    signalPathNote: 'RIAA Pre-Emphasis + Mono-Safe Sub Alignment below 35Hz',
    availabilityLabel: 'Waitlist this month',
    availabilityTone: 'full',
    priceUsd: 480,
    defaultFormat: 'vinyl-180g',
    deliverables: [
      '1 physical 12-inch reference lacquer audited on our calibration turntable',
      'Groove excursion and low-frequency phase verification report',
      'Pressing-plant ready 24-bit/96kHz side A/B pre-cutting masters',
    ],
  },
  {
    id: 'tube-calibration',
    name: 'Class-A Tube & Transformer Calibration',
    category: 'craft',
    branches: ['nashville'],
    branchLabel: 'Nashville Custom Shop',
    durationNote: 'Outboard bench service · 48-hour turnaround',
    outcomeNote: 'Restores ultra-quiet noise floor and stereo balance on outboard tube gear',
    signalPathNote: 'THD+N Bench Sweep, Matched Triode Pairing & Bias Trim',
    availabilityLabel: '5-day lead time',
    availabilityTone: 'scheduled',
    priceUsd: 260,
    defaultFormat: 'hires-24-96',
    deliverables: [
      'Before/after frequency response and harmonic distortion bench plots',
      'Matched triode tube pairing and channel-balanced cathode bias calibration',
      'Full socket, relay, and gold-plated XLR contact restoration',
    ],
  },
];

export const STUDIO_CONTACT = {
  phone: '+1 (615) 555-0194',
  email: 'sessions@kestrelmastering.com',
  nashvilleAddress: '1208 16th Ave S, Music Row, Nashville',
  londonAddress: '24 Berwick Street, Soho, London',
  hours: 'Mon - Sat · 09:00 - 20:00',
};
