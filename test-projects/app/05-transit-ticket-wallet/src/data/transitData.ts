export type TransitMode = 'flight' | 'metro' | 'rail';

export type WalletNetworkState = 'online' | 'loading' | 'empty' | 'offline';

export type TabKey = 'journey' | 'metro' | 'history' | 'wallet';

export interface JourneyMilestone {
  id: string;
  time: string;
  title: string;
  detail: string;
  status: 'done' | 'active' | 'upcoming';
  tag: string;
}

export interface JourneyTipGroup {
  id: string;
  title: string;
  summary: string;
  items: { label: string; value: string }[];
}

export interface TransitPass {
  id: string;
  shortChipLabel: string;
  humanTitle: string;
  verdictHeadline: string;
  verdictSubline: string;
  mode: TransitMode;
  operator: string;
  vehicleLabel: string;
  routeCode: string;
  originCode: string;
  originName: string;
  originTerminal: string;
  destCode: string;
  destName: string;
  destTerminal: string;
  durationLabel: string;
  dateLabel: string;
  gateLabel: string;
  gateTitle: string;
  seatLabel: string;
  seatTitle: string;
  boardingTime: string;
  boardingTitle: string;
  departureTime: string;
  arrivalTime: string;
  pnr: string;
  passengerName: string;
  cabinClass: string;
  statusText: string;
  statusTone: 'ok' | 'warn' | 'neutral';
  cachedAt: string;
  qrPayload: string;
  milestones: JourneyMilestone[];
  tipGroups: JourneyTipGroup[];
}

export interface MetroStation {
  id: string;
  index: number;
  code: string;
  name: string;
  shortName: string;
  district: string;
  landmark: string;
  exitHint: string;
  busConnections: string;
  miles: number;
  type: 'underground' | 'elevated';
  /** Normalized geographical map coordinates (0..1000 x 0..920) along SW -> NE corridor */
  mapX: number;
  mapY: number;
}

export interface PastTrip {
  id: string;
  mode: TransitMode;
  routeTitle: string;
  code: string;
  operator: string;
  date: string;
  shortDate: string;
  pnr: string;
  distanceMi: number;
  fareUsd: number;
  durationLabel: string;
  receiptNote: string;
  weekIndex: number;
}

export interface WeeklyCommuteBucket {
  id: string;
  label: string;
  periodTitle: string;
  metroTrips: number;
  flightTrips: number;
  railTrips: number;
  metroSpendUsd: number;
  flightSpendUsd: number;
  railSpendUsd: number;
  highlightNote: string;
}

export const INITIAL_PASSES: TransitPass[] = [
  {
    id: 'dl412',
    shortChipLabel: 'Flight',
    humanTitle: 'Flight to New York',
    verdictHeadline: 'Head to Gate 14B before\u00A02:25\u00A0PM',
    verdictSubline: 'About 33 min left · Boarding on schedule',
    mode: 'flight',
    operator: 'Delta Air Lines',
    vehicleLabel: 'Boeing 767-400ER',
    routeCode: 'DL 412',
    originCode: 'SFO',
    originName: 'San Francisco',
    originTerminal: 'Terminal 2',
    destCode: 'JFK',
    destName: 'New York',
    destTerminal: 'Terminal 4 · Arrivals B',
    durationLabel: '5h 10m',
    dateLabel: 'Today',
    gateLabel: '14B',
    gateTitle: 'Gate',
    seatLabel: '12A',
    seatTitle: 'Seat',
    boardingTime: '2:25 PM',
    boardingTitle: 'Boarding',
    departureTime: '3:00 PM',
    arrivalTime: '11:10 PM',
    pnr: 'DL84K9',
    passengerName: 'Hannah Morales',
    cabinClass: 'Main Cabin · Boarding Group 2',
    statusText: 'On time',
    statusTone: 'ok',
    cachedAt: 'Saved offline on device at 1:52 PM',
    qrPayload: 'WAYPASS|FLIGHT|DL412|DL84K9|SFO-JFK|GATE14B|SEAT12A|20261227',
    milestones: [
      {
        id: 'm1',
        time: '1:10 PM',
        title: 'Check-in & bag drop',
        detail: 'Counters D04–D12 · Terminal 2',
        status: 'done',
        tag: 'Done',
      },
      {
        id: 'm2',
        time: '1:45 PM',
        title: 'Security · Fast Track',
        detail: 'Checkpoint B cleared · 6 min wait',
        status: 'done',
        tag: 'Done',
      },
      {
        id: 'm3',
        time: '2:25 PM',
        title: 'Boarding at Gate 14B',
        detail: '7 min walk from Security B to Gate 14B',
        status: 'active',
        tag: 'Next',
      },
      {
        id: 'm4',
        time: '3:00 PM',
        title: 'Departure from SFO',
        detail: 'Clear skies · Nonstop to JFK',
        status: 'upcoming',
        tag: 'On time',
      },
      {
        id: 'm5',
        time: '11:10 PM',
        title: 'Arrive at JFK',
        detail: 'Terminal 4, Carousel 6 · AirTrain',
        status: 'upcoming',
        tag: 'Scheduled',
      },
    ],
    tipGroups: [
      {
        id: 'baggage',
        title: 'Baggage & Airport Transit',
        summary: '1 carry-on · 1 checked bag (23 kg)',
        items: [
          { label: 'Carry-on allowance', value: '1 standard cabin bag plus 1 personal item' },
          { label: 'Checked baggage', value: '1 bag checked · Claim tag DL-0738-4920' },
          { label: 'JFK arrival transit', value: 'AirTrain to Jamaica Station runs every 8 min ($8.50)' },
        ],
      },
    ],
  },
  {
    id: 'metro-m1',
    shortChipLabel: 'Metro Line 1',
    humanTitle: 'Metro to Eastwood',
    verdictHeadline: 'Next train arrives in ~4 min',
    verdictSubline: 'Platform 2 · Eastbound · 5 stops',
    mode: 'metro',
    operator: 'Metro Line 1',
    vehicleLabel: 'Train Set 07 · 6 Cars',
    routeCode: 'Line 1',
    originCode: 'Central',
    originName: 'Concourse B1 · Gate C2',
    originTerminal: 'Central Station · B1',
    destCode: 'Eastwood',
    destName: 'North Exit · Skybridge',
    destTerminal: 'Eastwood · Elevated',
    durationLabel: '14 min',
    dateLabel: 'Today',
    gateLabel: '02',
    gateTitle: 'Platform',
    seatLabel: '5 stops',
    seatTitle: 'Ride',
    boardingTime: '2:32 PM',
    boardingTitle: 'Arrives',
    departureTime: '2:32 PM',
    arrivalTime: '2:46 PM',
    pnr: 'M19042',
    passengerName: 'Single-Ride Pass · $2.75',
    cabinClass: 'Valid 90 min from tap-in at faregate',
    statusText: 'Every 8 min',
    statusTone: 'ok',
    cachedAt: 'Saved offline on device at 2:20 PM',
    qrPayload: 'WAYPASS|METRO|M1-07|M19042|CS-EW|FARE275|20261227',
    milestones: [
      {
        id: 'mm1',
        time: '2:26 PM',
        title: 'Tapped in at Concourse B1',
        detail: 'Faregate 4, Market St lower entrance',
        status: 'done',
        tag: 'Done',
      },
      {
        id: 'mm2',
        time: '2:32 PM',
        title: 'Board on Platform 2',
        detail: 'Eastbound toward East Terminal · Doors right',
        status: 'active',
        tag: 'In 4 min',
      },
      {
        id: 'mm3',
        time: '2:39 PM',
        title: 'Pass Harborfront & River Crossing',
        detail: 'Line transitions from tunnel to river viaduct',
        status: 'upcoming',
        tag: '3 stops',
      },
      {
        id: 'mm4',
        time: '2:46 PM',
        title: 'Exit at Eastwood Station',
        detail: 'Scan QR at exit gate · North Bridge to Bus 155',
        status: 'upcoming',
        tag: 'Arrival',
      },
    ],
    tipGroups: [
      {
        id: 'metro-gate',
        title: 'Faregate & Bus Transfers',
        summary: 'Scan QR at both entry and exit',
        items: [
          { label: 'Exiting the station', value: 'Re-scan this same QR pass at the Eastwood exit gate' },
          { label: 'Bus connections', value: 'Electric shuttles 155 & 156 stop below North Skybridge' },
          { label: 'Peak-hour note', value: 'Middle cars 3 and 4 typically have the most seating' },
        ],
      },
    ],
  },
  {
    id: 'acela-2173',
    shortChipLabel: 'Rail',
    humanTitle: 'Acela to Washington',
    verdictHeadline: 'Board Car 4 at 8:00\u00A0PM · Track 07',
    verdictSubline: 'Arrive at Moynihan Hall by 7:40 PM · On schedule',
    mode: 'rail',
    operator: 'Amtrak Acela',
    vehicleLabel: 'Acela Express 2173',
    routeCode: 'AC 2173',
    originCode: 'NYP',
    originName: 'Penn Station',
    originTerminal: 'Moynihan Hall · Track 7',
    destCode: 'WAS',
    destName: 'Union Station',
    destTerminal: 'Concourse B · Track 14',
    durationLabel: '2h 55m',
    dateLabel: 'Sun, Dec 29',
    gateLabel: '07',
    gateTitle: 'Track',
    seatLabel: 'C4 · 12C',
    seatTitle: 'Car · Seat',
    boardingTime: '8:00 PM',
    boardingTitle: 'Boarding',
    departureTime: '8:15 PM',
    arrivalTime: '11:10 PM',
    pnr: 'AM482P',
    passengerName: 'Hannah Morales',
    cabinClass: 'Business Class · Quiet Car',
    statusText: 'On schedule',
    statusTone: 'warn',
    cachedAt: 'Saved offline on device at 11:05 AM',
    qrPayload: 'WAYPASS|RAIL|AC2173|AM482P|NYP-WAS|CAR04-12C|20261229',
    milestones: [
      {
        id: 'mr1',
        time: '7:40 PM',
        title: 'Arrive at Moynihan Train Hall',
        detail: 'Check departure board for Track 07 east escalator',
        status: 'upcoming',
        tag: '20m prior',
      },
      {
        id: 'mr2',
        time: '8:00 PM',
        title: 'Board Car 4 · Seat 12C',
        detail: 'Quiet Car window seat · Power outlet at seat',
        status: 'active',
        tag: 'Boarding',
      },
      {
        id: 'mr3',
        time: '8:15 PM',
        title: 'Depart New York Penn Station',
        detail: 'Stops at Newark, Philadelphia 30th St & Baltimore',
        status: 'upcoming',
        tag: 'Departure',
      },
      {
        id: 'mr4',
        time: '11:10 PM',
        title: 'Arrive Washington Union Station',
        detail: 'Direct Metro Red Line & taxi stand at Main Hall',
        status: 'upcoming',
        tag: 'Scheduled',
      },
    ],
    tipGroups: [
      {
        id: 'rail-tips',
        title: 'Onboard Amenities & ID',
        summary: '2 carry-on bags · Quiet Car',
        items: [
          { label: 'Ticket inspection', value: 'Conductor scans QR after departure; keep photo ID handy' },
          { label: 'Luggage storage', value: 'Overhead racks and end-of-car luggage towers in Car 4' },
          { label: 'Quiet Car policy', value: 'Phone calls muted; cafe car located in Car 3' },
        ],
      },
    ],
  },
];

export const METRO_LINE_1_STATIONS: MetroStation[] = [
  {
    id: 'm1-01',
    index: 0,
    code: 'CS',
    name: 'Central Station',
    shortName: 'Central',
    district: 'Downtown',
    landmark: 'Union Square & Main Concourse',
    exitHint: 'Exit 1 to Union Square Plaza, Exit 2 to Market Boulevard',
    busConnections: 'Electric Shuttle 153, 154, Routes 1, 3, 19',
    miles: 0.0,
    type: 'underground',
    mapX: 130,
    mapY: 790,
  },
  {
    id: 'm1-02',
    index: 1,
    code: 'OP',
    name: 'Opera Plaza',
    shortName: 'Opera Plaza',
    district: 'Downtown',
    landmark: 'Civic Arts District & Symphony Hall',
    exitHint: 'North escalator to Civic Park and Galleria concourse',
    busConnections: 'Electric Shuttle 154, Airport Express 152',
    miles: 0.5,
    type: 'underground',
    mapX: 205,
    mapY: 745,
  },
  {
    id: 'm1-03',
    index: 2,
    code: 'HF',
    name: 'Harborfront',
    shortName: 'Harborfront',
    district: 'Waterfront',
    landmark: 'Ferry Terminal & Pier Promenade',
    exitHint: 'Exit 1 directly to Embarcadero Walk and Ferry Pier 2',
    busConnections: 'Electric Shuttle 155, Waterfront Loop 56',
    miles: 1.2,
    type: 'underground',
    mapX: 280,
    mapY: 685,
  },
  {
    id: 'm1-04',
    index: 3,
    code: 'VP',
    name: 'Valley Park',
    shortName: 'Valley Park',
    district: 'Midtown',
    landmark: 'Botanical Gardens & Park Avenue',
    exitHint: 'Footbridge to Park Avenue South and Greenbelt Trail',
    busConnections: 'Electric Shuttle 156, Routes 6, 30',
    miles: 2.4,
    type: 'elevated',
    mapX: 335,
    mapY: 600,
  },
  {
    id: 'm1-05',
    index: 4,
    code: 'RC',
    name: 'River Crossing',
    shortName: 'River Crossing',
    district: 'Midtown',
    landmark: 'Skyline Tower & River Bridge',
    exitHint: 'West stairs to Riverside Park and Tower Plaza',
    busConnections: 'Electric Shuttle 156, Routes 53, 56',
    miles: 3.1,
    type: 'elevated',
    mapX: 395,
    mapY: 545,
  },
  {
    id: 'm1-06',
    index: 5,
    code: 'EW',
    name: 'Eastwood',
    shortName: 'Eastwood',
    district: 'Eastside',
    landmark: 'Eastwood Market & Canal Walk',
    exitHint: 'North Skybridge connects directly to Spring Street',
    busConnections: 'Electric Shuttles 155 & 157 into Eastwood Village',
    miles: 3.9,
    type: 'elevated',
    mapX: 475,
    mapY: 505,
  },
  {
    id: 'm1-07',
    index: 6,
    code: 'BV',
    name: 'Bayview',
    shortName: 'Bayview',
    district: 'Eastside',
    landmark: 'Bayview Galleria & Waterfront Ave',
    exitHint: 'Elevated walkway into Galleria Level 2 & Frontage Rd',
    busConnections: 'Electric Shuttles 157, 158',
    miles: 4.7,
    type: 'elevated',
    mapX: 545,
    mapY: 470,
  },
  {
    id: 'm1-08',
    index: 7,
    code: 'SP',
    name: 'Sports Complex',
    shortName: 'Sports Park',
    district: 'Eastside',
    landmark: 'National Arena & Aquatics Center',
    exitHint: 'South Exit to Arena Plaza with covered bike & commuter lot',
    busConnections: 'Electric Shuttle 159, Route 104',
    miles: 5.7,
    type: 'elevated',
    mapX: 615,
    mapY: 430,
  },
  {
    id: 'm1-09',
    index: 8,
    code: 'GR',
    name: 'Greenway',
    shortName: 'Greenway',
    district: 'North East',
    landmark: 'Greenway Commons & Park-and-Ride',
    exitHint: 'East stairs to Parkway Ave and Commuter Parking Deck',
    busConnections: 'Electric Shuttle 160, Route 56',
    miles: 6.7,
    type: 'elevated',
    mapX: 670,
    mapY: 380,
  },
  {
    id: 'm1-10',
    index: 9,
    code: 'OR',
    name: 'Oakridge',
    shortName: 'Oakridge',
    district: 'North East',
    landmark: 'Oakridge Junction & Terrace Row',
    exitHint: 'Footbridge to Oakridge Crossing and Terrace Boulevard',
    busConnections: 'Electric Shuttle 161, Route 6',
    miles: 7.6,
    type: 'elevated',
    mapX: 720,
    mapY: 330,
  },
  {
    id: 'm1-11',
    index: 10,
    code: 'ME',
    name: 'Midtown East',
    shortName: 'Midtown East',
    district: 'Tech Corridor',
    landmark: 'East Market & Polytechnic Campus',
    exitHint: 'South exit to College Avenue and Central Library',
    busConnections: 'Electric Shuttle 162, Routes 8, 56',
    miles: 8.8,
    type: 'elevated',
    mapX: 765,
    mapY: 275,
  },
  {
    id: 'm1-12',
    index: 11,
    code: 'TD',
    name: 'Tech District',
    shortName: 'Tech District',
    district: 'Tech Corridor',
    landmark: 'Innovation Park Main Gate',
    exitHint: 'Direct skybridge to Innovation Park Visitor Center',
    busConnections: 'Electric Shuttle 163 campus loop every 6 min',
    miles: 10.1,
    type: 'elevated',
    mapX: 820,
    mapY: 225,
  },
  {
    id: 'm1-13',
    index: 12,
    code: 'UN',
    name: 'University Park',
    shortName: 'University',
    district: 'Campus Zone',
    landmark: 'State University & Research Plaza',
    exitHint: 'North Gate to Science Quad, South Gate to Campus Transit',
    busConnections: 'Electric Shuttle 164, Routes 8, 19, 33',
    miles: 11.2,
    type: 'elevated',
    mapX: 865,
    mapY: 170,
  },
  {
    id: 'm1-14',
    index: 13,
    code: 'ET',
    name: 'East Terminal',
    shortName: 'East Terminal',
    district: 'Terminal Hub',
    landmark: 'Regional Coach & Intercity Hub',
    exitHint: 'Covered walkway directly to Intercity Departures Hall',
    busConnections: 'Electric Shuttle 165, Regional Coaches 55 & 93',
    miles: 12.2,
    type: 'elevated',
    mapX: 905,
    mapY: 118,
  },
];

/** Zone-stepped single-ride fare ($2.25–$4.75) and travel time estimate for Metro Line 1 */
export function computeMetroQuote(fromIdx: number, toIdx: number): {
  stops: number;
  distanceMi: number;
  minutes: number;
  fareUsd: number;
} {
  const start = METRO_LINE_1_STATIONS[fromIdx];
  const end = METRO_LINE_1_STATIONS[toIdx];
  const stops = Math.abs(toIdx - fromIdx);
  const distanceMi = Math.round(Math.abs(end.miles - start.miles) * 10) / 10;

  if (stops === 0) {
    return { stops: 0, distanceMi: 0, minutes: 0, fareUsd: 2.25 };
  }

  let fareUsd = 2.25;
  if (stops <= 2) fareUsd = 2.25;
  else if (stops <= 4) fareUsd = 2.5;
  else if (stops <= 6) fareUsd = 2.75;
  else if (stops <= 8) fareUsd = 3.25;
  else if (stops <= 10) fareUsd = 3.75;
  else if (stops <= 12) fareUsd = 4.25;
  else fareUsd = 4.75;

  const minutes = Math.max(2, Math.min(29, Math.round(stops * 2.15 + 1)));
  return { stops, distanceMi, minutes, fareUsd };
}

export const WEEKLY_COMMUTE_SERIES: WeeklyCommuteBucket[] = [
  {
    id: 'w1',
    label: 'Nov 17',
    periodTitle: 'Nov 17–23',
    metroTrips: 4,
    flightTrips: 0,
    railTrips: 0,
    metroSpendUsd: 11.0,
    flightSpendUsd: 0,
    railSpendUsd: 0,
    highlightNote: 'Steady Metro commute week · $11.00 total transit spend',
  },
  {
    id: 'w2',
    label: 'Nov 24',
    periodTitle: 'Nov 24–30',
    metroTrips: 5,
    flightTrips: 0,
    railTrips: 1,
    metroSpendUsd: 13.75,
    flightSpendUsd: 0,
    railSpendUsd: 64.0,
    highlightNote: 'Included coastal Amtrak run from Boston to New York',
  },
  {
    id: 'w3',
    label: 'Dec 1',
    periodTitle: 'Dec 1–7',
    metroTrips: 6,
    flightTrips: 1,
    railTrips: 0,
    metroSpendUsd: 16.5,
    flightSpendUsd: 284.0,
    railSpendUsd: 0,
    highlightNote: 'Included work flight SEA → SFO (expensed to company)',
  },
  {
    id: 'w4',
    label: 'Dec 8',
    periodTitle: 'Dec 8–14',
    metroTrips: 7,
    flightTrips: 0,
    railTrips: 1,
    metroSpendUsd: 12.0,
    flightSpendUsd: 0,
    railSpendUsd: 48.0,
    highlightNote: 'Monthly pass covered 3 rides · $0 out-of-pocket on return legs',
  },
  {
    id: 'w5',
    label: 'Dec 15',
    periodTitle: 'Dec 15–21',
    metroTrips: 6,
    flightTrips: 1,
    railTrips: 0,
    metroSpendUsd: 15.25,
    flightSpendUsd: 218.0,
    railSpendUsd: 0,
    highlightNote: '6 Metro rides plus 1 regional flight to Los Angeles',
  },
  {
    id: 'w6',
    label: 'This wk',
    periodTitle: 'Dec 22–28',
    metroTrips: 8,
    flightTrips: 0,
    railTrips: 0,
    metroSpendUsd: 21.5,
    flightSpendUsd: 0,
    railSpendUsd: 0,
    highlightNote: 'Most active Metro week this month · Saved ~$78 vs rideshare',
  },
];

export const PAST_TRIPS: PastTrip[] = [
  {
    id: 'h-01',
    mode: 'flight',
    routeTitle: 'SFO → LAX',
    code: 'DL 1428',
    operator: 'Delta Air Lines',
    date: 'Dec 19, 2026',
    shortDate: 'Dec 19',
    pnr: 'DL62M4',
    distanceMi: 337,
    fareUsd: 218.0,
    durationLabel: '1h 25m',
    receiptNote: 'Client trip to Los Angeles · Corporate invoice issued',
    weekIndex: 4,
  },
  {
    id: 'h-02',
    mode: 'metro',
    routeTitle: 'Central → Tech District',
    code: 'Line 1',
    operator: 'Metro Line 1',
    date: 'Dec 16, 2026',
    shortDate: 'Dec 16',
    pnr: 'M17731',
    distanceMi: 10.1,
    fareUsd: 4.25,
    durationLabel: '25 min',
    receiptNote: 'Contactless QR single-ride pass · Paid via Apple Pay',
    weekIndex: 4,
  },
  {
    id: 'h-03',
    mode: 'rail',
    routeTitle: 'Penn Station → Philadelphia',
    code: 'AC 2154',
    operator: 'Amtrak Acela',
    date: 'Dec 11, 2026',
    shortDate: 'Dec 11',
    pnr: 'AM910K',
    distanceMi: 95,
    fareUsd: 48.0,
    durationLabel: '1h 12m',
    receiptNote: 'Business Class · Car 4, Seat 22A',
    weekIndex: 3,
  },
  {
    id: 'h-04',
    mode: 'metro',
    routeTitle: 'Eastwood → Central',
    code: 'Line 1',
    operator: 'Metro Line 1',
    date: 'Dec 9, 2026',
    shortDate: 'Dec 9',
    pnr: 'M16502',
    distanceMi: 3.9,
    fareUsd: 0,
    durationLabel: '14 min',
    receiptNote: 'Covered by Commuter Monthly Pass · $0 additional fare',
    weekIndex: 3,
  },
  {
    id: 'h-05',
    mode: 'flight',
    routeTitle: 'SEA → SFO',
    code: 'AS 1241',
    operator: 'Alaska Airlines',
    date: 'Dec 2, 2026',
    shortDate: 'Dec 2',
    pnr: 'AS39T8',
    distanceMi: 679,
    fareUsd: 284.0,
    durationLabel: '2h 10m',
    receiptNote: 'Main Cabin Flex · Expensed via corporate travel account',
    weekIndex: 2,
  },
  {
    id: 'h-06',
    mode: 'rail',
    routeTitle: 'Boston → Penn Station',
    code: 'NE 175',
    operator: 'Amtrak Northeast',
    date: 'Nov 25, 2026',
    shortDate: 'Nov 25',
    pnr: 'AM314Q',
    distanceMi: 231,
    fareUsd: 64.0,
    durationLabel: '3h 40m',
    receiptNote: 'Reserved Coach window seat · Coastal corridor route',
    weekIndex: 1,
  },
  {
    id: 'h-07',
    mode: 'metro',
    routeTitle: 'University Park → Harborfront',
    code: 'Line 1',
    operator: 'Metro Line 1',
    date: 'Nov 21, 2026',
    shortDate: 'Nov 21',
    pnr: 'M15098',
    distanceMi: 10.0,
    fareUsd: 3.75,
    durationLabel: '23 min',
    receiptNote: 'Exited via Harborfront Pier 2 faregate',
    weekIndex: 0,
  },
];

export function formatUsd(amount: number): string {
  if (amount === 0) return '$0 · Pass';
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function formatUsdPlain(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function modeLabel(mode: TransitMode): string {
  if (mode === 'flight') return 'Flight';
  if (mode === 'metro') return 'Metro';
  return 'Rail';
}
