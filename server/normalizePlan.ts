import type {
  ChecklistGroup,
  CostItem,
  DayPlan,
  DayStop,
  FoodPlace,
  GuideCard,
  NearbyExtraCost,
  NearbyPlace,
  OfficialLink,
  RouteOption,
  SpotCard,
  StayTier,
  TimeSlot,
  TransportMode,
  TripPlan,
  TripRequest,
} from '../src/types.js';
import { CORE_TRANSPORT_MODES, MODE_META, looksLikeRawJson } from '../src/lib/trip.js';
import { extractJsonObject } from './extractJson.js';

type UnknownRecord = Record<string, unknown>;

const ALL_MODES: TransportMode[] = [...CORE_TRANSPORT_MODES, 'road', 'flight'];
const FIXED_STAY_NAMES = ['Budget', 'Mid-Range', 'Comfort'] as const;
const CHECKLIST_TITLES = ['Packing & weather', 'Local tips & scams', 'Tickets & darshan'] as const;

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function records(value: unknown): UnknownRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function firstNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const matches = value.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return null;
  const first = Number(matches[0]);
  return Number.isFinite(first) ? first : null;
}

function toNumber(value: unknown, fallback: number, min = 0, max = 1_000_000): number {
  const parsed = firstNumber(value);
  if (parsed === null) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function toInt(value: unknown, fallback: number, min = 0, max = 1_000_000): number {
  return Math.round(toNumber(value, fallback, min, max));
}

function toBool(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', 'yes', 'y', '1'].includes(normalized)) return true;
    if (['false', 'no', 'n', '0'].includes(normalized)) return false;
  }
  return fallback;
}

function cleanText(value: unknown, fallback = '', max = 320): string {
  const raw = typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean || looksLikeRawJson(clean)) return fallback;
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function uniqueStrings(value: unknown, maxItems: number, maxLength = 100): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    const clean = cleanText(item, '', maxLength);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxItems) break;
  }
  return result;
}

/* ------------------------------- Clock helpers ------------------------------ */

function clockToMinutes(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = value
    .trim()
    .replace(/\s+/g, ' ')
    .match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? '0');
  const meridiem = (match[3] ?? '').toLowerCase();
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'am' && hours === 12) hours = 0;
    if (meridiem === 'pm' && hours !== 12) hours += 12;
  } else {
    if (hours > 23) return null;
  }
  return hours * 60 + minutes;
}

function minutesToClock(total: number): string {
  const normalized = ((Math.round(total) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const meridiem = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${meridiem}`;
}

function normalizeClock(value: unknown, fallback: string): string {
  const minutes = clockToMinutes(typeof value === 'string' ? value : '');
  return minutes === null ? fallback : minutesToClock(minutes);
}

function normalizeSlots(value: unknown, fallbackStarts: string[], durationMin: number): TimeSlot[] {
  const result: TimeSlot[] = [];
  const rawList = Array.isArray(value) ? value : [];

  for (const raw of rawList) {
    let depart = '';
    let arrive = '';
    let note = '';

    if (typeof raw === 'string') {
      const parts = raw.split(/\s*(?:→|->|–|—|\bto\b)\s*/i);
      depart = normalizeClock(parts[0], '');
      arrive = normalizeClock(parts[1], '');
    } else if (isRecord(raw)) {
      depart = normalizeClock(raw.depart, '');
      arrive = normalizeClock(raw.arrive, '');
      note = cleanText(raw.note, '', 80);
    }

    const departMin = clockToMinutes(depart);
    const arriveMin = clockToMinutes(arrive);
    if (departMin === null && arriveMin === null) continue;
    const finalDepart = departMin ?? (arriveMin ?? 0) - durationMin;
    const finalArrive = arriveMin ?? finalDepart + durationMin;
    result.push({
      depart: minutesToClock(finalDepart),
      arrive: minutesToClock(finalArrive),
      ...(note ? { note } : {}),
    });
    if (result.length >= 2) break;
  }

  for (const start of fallbackStarts) {
    if (result.length >= 2) break;
    const departMin = clockToMinutes(start) ?? 8 * 60;
    const duplicate = result.some((slot) => clockToMinutes(slot.depart) === departMin);
    if (duplicate) continue;
    result.push({ depart: minutesToClock(departMin), arrive: minutesToClock(departMin + durationMin) });
  }
  return result.slice(0, 2);
}

/* ---------------------------------- Routes ---------------------------------- */

const CORE_DEFAULT_PREFIX: Record<string, string> = {
  gov_bus: 'State RTC bus',
  private_bus: 'Private bus',
  cab_bus: 'Shared cab + bus',
  train: 'Train + onward transfer',
  auto: 'Auto / shared ride',
  road: 'Cab / self-drive',
  flight: 'Flight + airport transfer',
};

function normalizeRoute(raw: UnknownRecord, request: TripRequest): RouteOption | null {
  const rawMode = cleanText(raw.mode, '', 30).toLowerCase().replace(/[\s-]+/g, '_') as TransportMode;
  if (!ALL_MODES.includes(rawMode)) return null;
  const meta = MODE_META[rawMode];

  const modeSpeed: Record<TransportMode, number> = {
    gov_bus: 38,
    private_bus: 45,
    cab_bus: 48,
    train: 55,
    auto: 34,
    road: 52,
    flight: 500,
  };
  const fallbackDuration = Math.max(30, Math.round((220 / modeSpeed[rawMode]) * 60));
  const durationMin = toInt(raw.durationMin, fallbackDuration, 10, 4320);
  const durationMax = Math.max(durationMin, toInt(raw.durationMax, Math.round(durationMin * 1.12), 10, 5000));

  const costItems: CostItem[] = records(raw.costItems)
    .map((item) => ({
      label: cleanText(item.label, 'Fare component', 90),
      amount: toInt(item.amount, 0, 0, 500_000),
    }))
    .filter((item) => item.amount > 0)
    .slice(0, 4);

  const itemSum = costItems.reduce((sum, item) => sum + item.amount, 0);
  const rawOneWay = toInt(raw.oneWayFarePerPerson, itemSum, 0, 500_000);
  const oneWay = itemSum > 0 ? itemSum : rawOneWay;

  let corridor = uniqueStrings(raw.corridor, 10, 90);
  if (corridor.length < 2) corridor = [request.from, request.to];

  const summary = cleanText(
    raw.summary,
    `Approx. ${meta.label.toLowerCase()} option. Confirm the schedule and fare with the operator.`,
    260,
  );

  return {
    id: `route-${rawMode}`,
    mode: rawMode,
    title: cleanText(raw.title, CORE_DEFAULT_PREFIX[rawMode] ?? meta.label, 100),
    summary,
    durationMin,
    durationMax,
    whyTime: cleanText(raw.whyTime, 'Time depends on stops, traffic and the number of highway changes.', 240),
    frequency: cleanText(raw.frequency, 'Several services a day; confirm the current timetable locally.', 180),
    departureWindow: cleanText(raw.departureWindow, 'Early morning or late evening is usually calmer.', 180),
    corridor,
    morning: normalizeSlots(raw.morning, ['6:30 AM', '8:30 AM'], durationMin),
    evening: normalizeSlots(raw.evening, ['5:00 PM', '9:00 PM'], durationMin),
    arrivalNote: cleanText(raw.arrivalNote, 'Arrival time is approximate and can change with traffic or delays.', 240),
    arrivalTip: cleanText(raw.arrivalTip, 'Keep 30–60 minutes free after arrival before a timed visit or darshan.', 240),
    oneWayFarePerPerson: oneWay,
    // Keep the itemized list only when it adds up to the fare being used.
    costItems: itemSum > 0 ? costItems : [],
  };
}

function syntheticRoute(mode: TransportMode, request: TripRequest, distanceKm: number): RouteOption {
  const road = Math.max(10, Math.round(distanceKm));
  const travelers = Math.max(1, request.travelers);
  const meta = MODE_META[mode];
  const roundToTen = (value: number) => Math.max(10, Math.round(value / 10) * 10);
  const crew = Math.max(1, request.travelers);

  let speed = 42;
  let fare = roundToTen(road * 1.5);
  let costItems: CostItem[] = [{ label: `${meta.label} fare`, amount: fare }];
  let title = `${meta.label} (approx.)`;
  let summary = `Approx. ${meta.short.toLowerCase()} estimate. Confirm the operator, schedule and fare locally.`;
  let arrivalTip = 'Keep 30–60 minutes free after arrival before a timed visit or darshan.';

  if (mode === 'gov_bus') {
    speed = 38;
    fare = roundToTen(Math.max(60, road * 1.25));
    costItems = [{ label: 'State RTC bus fare', amount: fare }];
    title = 'State RTC bus';
    summary = 'Approx. state transport bus fare and run time for the road distance. Confirm the current timetable at the depot.';
  } else if (mode === 'private_bus') {
    speed = 45;
    fare = roundToTen(Math.max(120, road * 2.0));
    costItems = [{ label: 'Private bus fare', amount: fare }];
    title = 'Private AC / sleeper bus';
    summary = 'Approx. private bus fare for the road distance. Seat availability and AC/sleeper type vary by operator.';
  } else if (mode === 'cab_bus') {
    speed = 48;
    fare = roundToTen(Math.max(160, road * 2.4));
    costItems = [
      { label: 'Shared cab to hub', amount: roundToTen(fare * 0.45) },
      { label: 'Bus from hub', amount: fare - roundToTen(fare * 0.45) },
    ];
    title = 'Shared cab + bus';
    summary = 'Approx. shared cab to a nearby hub, then bus to the destination. Change time is not included.';
  } else if (mode === 'train') {
    speed = 55;
    const railFare = roundToTen(Math.max(80, road * 0.95));
    const transfer = 80;
    fare = railFare + transfer;
    costItems = [
      { label: 'Train fare (sleeper / general estimate)', amount: railFare },
      { label: 'Onward bus or auto transfer', amount: transfer },
    ];
    title = 'Train + onward transfer';
    summary = 'Approx. rail fare plus an onward bus or auto transfer. Confirm the nearest railhead before booking.';
  } else if (mode === 'auto') {
    if (road <= 35) {
      speed = 30;
      const autos = Math.ceil(travelers / 3);
      fare = roundToTen(Math.max(30, (road * 13 * autos) / travelers));
      costItems = [{ label: 'Shared auto fare share', amount: fare }];
      title = 'Direct auto / shared auto';
      summary = 'Short direct auto ride. The per-person share depends on how many travellers share the vehicle.';
    } else {
      speed = 35;
      const hubAuto = 40;
      const connectingFare = roundToTen(Math.max(60, road * 1.35) - hubAuto);
      fare = hubAuto + connectingFare;
      costItems = [
        { label: 'Auto to local hub', amount: hubAuto },
        { label: 'Connecting bus / shared ride', amount: connectingFare },
      ];
      title = 'Auto to hub + connecting ride';
      summary = 'Auto or shared ride to a nearby bus hub, then a connecting bus or shared auto. Not a single direct vehicle.';
    }
  } else if (mode === 'road') {
    speed = 52;
    fare = roundToTen(Math.max(120, (road * 2 * 7.5 + 300) / crew));
    costItems = [
      { label: 'Cab share (fuel + driver, per person)', amount: fare },
      { label: 'Tolls and parking share', amount: roundToTen(road * 0.35) },
    ];
    fare = costItems.reduce((sum, item) => sum + item.amount, 0);
    title = 'Full cab / self-drive';
    summary = 'Approx. shared cab cost for the whole road trip. Use the own-vehicle calculator in Final Budget for fuel and tolls.';
  } else if (mode === 'flight') {
    speed = 500;
    fare = roundToTen(Math.max(2200, 1800 + road * 3.5));
    costItems = [
      { label: 'Hand-baggage-only flight fare', amount: fare - 500 },
      { label: 'Airport transfers / baggage estimate', amount: 500 },
    ];
    title = 'Flight + airport transfer';
    summary = 'Approx. hand-baggage-only fare plus airport transfers. Fares change daily; check the airline before booking.';
    arrivalTip = 'Keep at least 2 hours before departure for security and boarding.';
  }

  const durationMin = Math.max(20, Math.round((road / speed) * 60));
  const durationMax = Math.round(durationMin * 1.15);
  const fallbackMorning = ['6:30 AM', '8:30 AM'];
  const fallbackEvening = ['5:00 PM', '9:00 PM'];

  return {
    id: `route-${mode}`,
    mode,
    title,
    summary,
    durationMin,
    durationMax,
    whyTime: 'Approx. time for the road distance. Stops, traffic and transfers can change it.',
    frequency: mode === 'auto' || mode === 'road' ? 'On demand; agree on the fare before starting.' : 'Multiple services a day; verify the current timetable.',
    departureWindow: 'Early morning or late evening is usually calmer.',
    corridor: [request.from, 'Highway / local hub', request.to],
    morning: normalizeSlots([], fallbackMorning, durationMin),
    evening: normalizeSlots([], fallbackEvening, durationMin),
    arrivalNote: 'Arrival time is approximate and can change with traffic or delays.',
    arrivalTip,
    oneWayFarePerPerson: fare,
    costItems,
  };
}

function normalizeRoutes(raw: unknown, request: TripRequest, distanceKm: number, destinationHasAirport: boolean): RouteOption[] {
  const parsed = records(raw)
    .map((item) => normalizeRoute(item, request))
    .filter((item): item is RouteOption => Boolean(item))
    .filter((route) => route.mode !== 'flight' || (distanceKm >= 250 && destinationHasAirport));

  const byMode = new Map<TransportMode, RouteOption>();
  for (const route of parsed) {
    if (!byMode.has(route.mode)) byMode.set(route.mode, route);
  }
  for (const mode of CORE_TRANSPORT_MODES) {
    if (!byMode.has(mode)) byMode.set(mode, syntheticRoute(mode, request, distanceKm));
  }

  const order: TransportMode[] = [...CORE_TRANSPORT_MODES, 'road', 'flight'];
  return order
    .filter((mode) => byMode.has(mode))
    .map((mode, index) => ({ ...(byMode.get(mode) as RouteOption), id: `route-${index + 1}-${mode}` }));
}

/* -------------------------------- Itinerary --------------------------------- */

function fallbackStops(request: TripRequest, destination: string): DayStop[] {
  const baseStops: DayStop[] = [
    {
      period: 'Morning',
      name: `Slow start in ${destination}`,
      why: 'A calm first morning helps you settle in without rushing.',
      tip: 'Start after breakfast and keep a buffer for local transport.',
    },
    {
      period: 'Afternoon',
      name: 'Local market and lunch',
      why: 'Markets are a simple way to see everyday local life and taste regional food.',
      tip: 'Carry small notes for autos and small shops. Confirm prices before ordering.',
    },
    {
      period: 'Evening',
      name: 'Sunset point or evening aarti',
      why: 'Evenings are cooler and good for an unhurried first impression.',
      tip: 'Reach 30 minutes early for a good spot. Check local timings and dress rules.',
    },
  ];
  return baseStops.map((stop) => ({ ...stop, tip: `${stop.tip} This is a flexible placeholder for ${request.from} → ${request.to}.` }));
}

function normalizeStops(raw: unknown, request: TripRequest, destination: string): DayStop[] {
  const defaultPeriods: DayStop['period'][] = ['Morning', 'Afternoon', 'Evening'];
  const stops: DayStop[] = [];

  records(raw).forEach((item, index) => {
    const name = cleanText(item.name, '', 110);
    if (!name) return;
    const rawPeriod = cleanText(item.period, '', 20).toLowerCase();
    const period: DayStop['period'] =
      rawPeriod === 'morning' || rawPeriod === 'subah' || rawPeriod === 'सुबह'
        ? 'Morning'
        : rawPeriod === 'afternoon' || rawPeriod === 'dopahar' || rawPeriod === 'दोपहर'
          ? 'Afternoon'
          : rawPeriod === 'evening' || rawPeriod === 'shaam' || rawPeriod === 'शाम'
            ? 'Evening'
            : defaultPeriods[Math.min(index, 2)];
    stops.push({
      period,
      name,
      why: cleanText(item.why, 'A useful stop that fits the pace of this day.', 240),
      tip: cleanText(item.tip, 'Check current timings locally and keep some buffer time.', 240),
    });
  });

  const fallback = fallbackStops(request, destination);
  const cleaned = stops.slice(0, 3);
  if (cleaned.length === 0) return fallback;
  if (cleaned.length === 1) {
    return [cleaned[0], ...fallback.filter((stop) => stop.period !== cleaned[0].period)].slice(0, 2);
  }
  return cleaned;
}

function normalizeItinerary(raw: unknown, request: TripRequest): DayPlan[] {
  const destination = request.to.split(',')[0].trim() || request.to;
  const parsed = records(raw)
    .map((item) => ({
      title: cleanText(item.title, '', 110),
      theme: cleanText(item.theme, '', 140),
      pacing: cleanText(item.pacing, '', 200),
      mealHint: cleanText(item.mealHint, '', 220),
      stops: normalizeStops(item.stops, request, destination),
    }))
    .filter((day) => day.title || day.theme || day.stops.length > 0)
    .slice(0, request.days);

  const days: DayPlan[] = parsed.map((day, index) => ({
    day: index + 1,
    title: day.title || `Day ${index + 1} in ${destination}`,
    theme: day.theme || 'Explore at an easy pace',
    pacing: day.pacing || 'Easy pace with time to rest and eat without rushing.',
    mealHint: day.mealHint || 'Try one local, freshly cooked meal near your route.',
    stops: day.stops,
  }));

  while (days.length < request.days) {
    const dayNumber = days.length + 1;
    days.push({
      day: dayNumber,
      title: `Day ${dayNumber}: Flexible local day`,
      theme: 'Keep this day light and choose what suits your energy',
      pacing: 'Flexible pace. This is a backup plan, not a fixed booking.',
      mealHint: 'Pick a busy, clean eatery and ask for less spice if needed.',
      stops: fallbackStops(request, destination),
    });
  }
  return days;
}

/* ------------------------- Stays, spots, food, nearby ------------------------ */

function normalizeStayTiers(raw: unknown, request: TripRequest): StayTier[] {
  const defaults = [
    {
      label: 'Clean guesthouse, homestay or dharamshala room',
      area: `Central ${request.to.split(',')[0].trim()}`,
      min: 800,
      max: 2200,
      amenities: ['Clean bed and attached bath', 'Basic Wi-Fi', 'Family-friendly host'],
      rating: 'Look for 3.5+ rating with recent reviews mentioning cleanliness.',
      booking: 'Book a refundable option if your plans can change. Call and confirm the room type.',
      bestFor: 'Simple sleep and more spend on experiences',
    },
    {
      label: 'Mid-range hotel or serviced apartment',
      area: `Near the main market or transport hub in ${request.to.split(',')[0].trim()}`,
      min: 1800,
      max: 4500,
      amenities: ['AC room', 'Hot water and Wi-Fi', 'Breakfast option', 'Parking or easy auto access'],
      rating: 'Look for 4.0+ rating with 100+ recent reviews and clear room photos.',
      booking: 'Compare the final price with taxes on Google Hotels before booking.',
      bestFor: 'Balanced comfort for couples and families',
    },
    {
      label: 'Comfort hotel or boutique stay',
      area: `Best-rated area in ${request.to.split(',')[0].trim()}`,
      min: 4500,
      max: 11000,
      amenities: ['AC room with view or balcony', 'Breakfast included', '24-hour front desk', 'Airport or station pickup on request'],
      rating: 'Look for 4.3+ rating with recent reviews about service and noise.',
      booking: 'Confirm cancellation terms and taxes. Ask for an early check-in in writing.',
      bestFor: 'Restful stay with extra help and amenities',
    },
  ];
  const rawTiers = records(raw);
  const usedIndices = new Set<number>();

  const matchStayTier = (name: (typeof FIXED_STAY_NAMES)[number], fallbackIndex: number): UnknownRecord => {
    const key = name.toLowerCase().replace(/[^a-z]/g, '');
    const byName = rawTiers.findIndex((item, i) => {
      if (usedIndices.has(i)) return false;
      const rawName = cleanText(item.name, '', 40).toLowerCase();
      const itemKey = rawName.replace(/[^a-z]/g, '');
      if (key === 'budget' && (itemKey.includes('budget') || rawName.includes('बजट') || rawName.includes('सस्त'))) return true;
      if (key === 'midrange' && (itemKey.includes('mid') || rawName.includes('मिड') || rawName.includes('मध्यम'))) return true;
      if (key === 'comfort' && (itemKey.includes('comfort') || rawName.includes('कम्फर्ट') || rawName.includes('कम्फ़र्ट') || rawName.includes('आराम'))) return true;
      return itemKey.length > 0 && itemKey === key;
    });
    if (byName !== -1) {
      usedIndices.add(byName);
      return rawTiers[byName];
    }
    if (!usedIndices.has(fallbackIndex) && rawTiers[fallbackIndex]) {
      usedIndices.add(fallbackIndex);
      return rawTiers[fallbackIndex];
    }
    return {};
  };

  return FIXED_STAY_NAMES.map((name, index) => {
    const base = defaults[index];
    const item = matchStayTier(name, index);
    const min = toInt(item.roomRateMin, base.min, 100, 500_000);
    const max = Math.max(min, toInt(item.roomRateMax, Math.max(base.max, min), 100, 500_000));
    const midpoint = Math.round((min + max) / 2);
    const rawAvg = toInt(item.averageRoomRate, midpoint, 100, 500_000);
    const average = rawAvg >= min * 0.7 && rawAvg <= max * 1.4 ? rawAvg : midpoint;
    let amenities = uniqueStrings(item.amenities, 5, 70);
    if (amenities.length < 2) amenities = base.amenities;

    return {
      id: `stay-${index + 1}`,
      name,
      label: cleanText(item.label ?? item.exampleName ?? item.example, base.label, 100),
      area: cleanText(item.area, base.area, 100),
      roomRateMin: min,
      roomRateMax: max,
      averageRoomRate: Math.max(100, average),
      amenities,
      ratingGuidance: cleanText(item.ratingGuidance, base.rating, 200),
      bookingNote: cleanText(item.bookingNote, base.booking, 220),
      bestFor: cleanText(item.bestFor, base.bestFor, 110),
    };
  });
}

function normalizeSpots(raw: unknown): SpotCard[] {
  return records(raw)
    .map((item) => {
      const name = cleanText(item.name, '', 100);
      return {
        name,
        distance: cleanText(item.distance, 'Nearby', 70),
        why: cleanText(item.why, 'A quieter local stop away from the main crowd.', 240),
        tip: cleanText(item.tip, 'Go early, carry water and check the route locally.', 240),
        tags: uniqueStrings(item.tags, 3, 24),
      };
    })
    .filter((item) => item.name)
    .slice(0, 4);
}

function normalizeFood(raw: unknown): FoodPlace[] {
  return records(raw)
    .map((item) => {
      const name = cleanText(item.name, '', 100);
      return {
        name,
        area: cleanText(item.area, 'In town', 90),
        mustTry: cleanText(item.mustTry, 'Ask for the day’s local special.', 100),
        why: cleanText(item.why, 'A relaxed place for a local meal.', 200),
        priceHint: cleanText(item.priceHint, 'Budget-friendly', 70),
        veg: toBool(item.veg, true),
        jain: toBool(item.jain, false),
        familyFriendly: toBool(item.familyFriendly, true),
        tags: uniqueStrings(item.tags, 4, 24),
      };
    })
    .filter((item) => item.name)
    .slice(0, 4);
}

function normalizeNearby(raw: unknown): NearbyPlace[] {
  return records(raw)
    .map((item, index) => {
      const name = cleanText(item.name, '', 100);
      const cost = isRecord(item.extraCost) ? item.extraCost : item;
      const extraCost: NearbyExtraCost = {
        stayPerPerson: toInt(cost.stayPerPerson ?? cost.stay ?? item.extraStayPerPerson, 0, 0, 100_000),
        foodPerPerson: toInt(cost.foodPerPerson ?? cost.food ?? item.extraFoodPerPerson, 0, 0, 100_000),
        localTransportPerPerson: toInt(
          cost.localTransportPerPerson ?? cost.localTransport ?? cost.local ?? item.extraLocalTransportPerPerson,
          0,
          0,
          100_000,
        ),
        entryPerPerson: toInt(cost.entryPerPerson ?? cost.entry ?? item.extraEntryPerPerson, 0, 0, 100_000),
      };
      return {
        id: `nearby-${index + 1}`,
        name,
        distanceKm: Math.round(toNumber(item.distanceKm, 0, 0, 1000)),
        travelTime: cleanText(item.travelTime, 'About 1.5–2.5 hrs each way', 90),
        bestFor: cleanText(item.bestFor, 'A slower local detour', 70),
        why: cleanText(item.why, 'A nearby change of scene that can fit into one extra day.', 240),
        tip: cleanText(item.tip, 'Start early and confirm the return transport before leaving.', 240),
        extraCost,
      };
    })
    .filter((item) => item.name)
    .slice(0, 4);
}

/* -------------------------- Checklist and official links -------------------- */

function normalizeChecklist(raw: unknown): ChecklistGroup[] {
  const fallbackItems = [
    ['Carry a photo ID and a light rain layer or sun hat.', 'Pack a power bank, basic medicines and a refillable bottle.', 'Wear easy shoes and modest clothes for temples.'],
    ['Agree on auto or cab fares before starting.', 'Buy tickets from official counters or websites only.', 'Keep one day lighter in case of delays or weather.'],
    ['Book trains early and check the current train status.', 'Carry a printed or offline copy of bookings.', 'Check darshan, entry and camera rules one day before.'],
  ];

  let groups: UnknownRecord[] = [];
  if (Array.isArray(raw)) {
    groups = raw.filter(isRecord);
  } else if (isRecord(raw)) {
    const packing = uniqueStrings(raw.packing ?? raw.packingWeather, 6, 180);
    const local = uniqueStrings(raw.local ?? raw.localTips, 6, 180);
    const tickets = uniqueStrings(raw.tickets ?? raw.ticketsDarshan, 6, 180);
    groups = [{ items: packing }, { items: local }, { items: tickets }];
  }

  const usedIndices = new Set<number>();
  const matchKeywords = [
    ['packing', 'weather', 'पैकिंग', 'मौसम', 'mausam'],
    ['local', 'scam', 'tip', 'लोकल', 'स्कैम', 'सावधान', 'savdhan'],
    ['ticket', 'darshan', 'टिकट', 'दर्शन'],
  ];

  const matchGroup = (index: number): UnknownRecord => {
    const keywords = matchKeywords[index] ?? [];
    const byTitle = groups.findIndex((item, i) => {
      if (usedIndices.has(i)) return false;
      const itemTitle = cleanText(item.title, '', 80).toLowerCase();
      return itemTitle.length > 0 && keywords.some((kw) => itemTitle.includes(kw));
    });
    if (byTitle !== -1) {
      usedIndices.add(byTitle);
      return groups[byTitle];
    }
    if (!usedIndices.has(index) && groups[index]) {
      usedIndices.add(index);
      return groups[index];
    }
    return {};
  };

  return CHECKLIST_TITLES.map((title, index) => {
    const item = matchGroup(index);
    let items = uniqueStrings(item.items, 3, 170);
    if (items.length < 3) {
      for (const fallback of fallbackItems[index]) {
        if (items.length >= 3) break;
        if (!items.some((existing) => existing.toLowerCase() === fallback.toLowerCase())) items.push(fallback);
      }
    }
    return { title, items: items.slice(0, 3) };
  });
}

function isAllowedOfficialHost(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host.endsWith('.gov.in') || host.endsWith('.nic.in') || host.endsWith('.gov')) return true;
    return ['irctc.co.in', 'indianrail.gov.in', 'redbus.in', 'abhibus.com'].includes(host);
  } catch {
    return false;
  }
}

function normalizeOfficialLinks(raw: unknown): OfficialLink[] {
  const seen = new Set<string>();
  const links: OfficialLink[] = [];
  for (const item of records(raw)) {
    const url = cleanText(item.url, '', 500);
    const label = cleanText(item.label, '', 80);
    if (!label || !url || !isAllowedOfficialHost(url)) continue;
    const key = url.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    links.push({ label, url });
    if (links.length >= 5) break;
  }
  return links;
}

/* --------------------------------- Top level -------------------------------- */

export function normalizePlan(raw: UnknownRecord, request: TripRequest): TripPlan {
  const distanceKm = Math.round(toNumber(raw.distanceKm, 150, 1, 5000));
  const destinationHasAirport = toBool(raw.destinationHasAirport ?? raw.hasDestinationAirport ?? raw.airportAtDestination, false);

  const rawFood = toInt(raw.foodPerPersonPerDay, 700, 0, 100_000);
  const rawLocal = toInt(raw.localTransportPerPersonPerDay, 350, 0, 100_000);
  const rawEntries = toInt(raw.entriesPerPerson, 300, 0, 100_000);

  return {
    from: request.from,
    to: request.to,
    distanceKm,
    destinationHasAirport,
    summary: cleanText(
      raw.summary,
      `A calm ${request.days}-day plan from ${request.from} to ${request.to}, with approximate fares and flexible timings.`,
      520,
    ),
    bestTime: cleanText(raw.bestTime, 'Check the local weather forecast for the week before you travel.', 260),
    howToReach: normalizeRoutes(raw.howToReach, request, distanceKm, destinationHasAirport),
    itinerary: normalizeItinerary(raw.itinerary, request),
    unexploredSpots: normalizeSpots(raw.unexploredSpots),
    foodFavorites: normalizeFood(raw.foodFavorites),
    nearbyPlaces: normalizeNearby(raw.nearbyPlaces),
    stayTiers: normalizeStayTiers(raw.stayTiers, request),
    checklist: normalizeChecklist(raw.checklist),
    officialLinks: normalizeOfficialLinks(raw.officialLinks),
    foodPerPersonPerDay: rawFood,
    localTransportPerPersonPerDay: rawLocal,
    entriesPerPerson: rawEntries,
    estimatedDays: request.days,
  };
}

/** Parse a raw model response and normalize it in one guarded step. */
export function parseAndNormalizePlan(text: string, request: TripRequest): { plan: TripPlan; raw: UnknownRecord } {
  const raw = extractJsonObject(text);
  return { plan: normalizePlan(raw, request), raw };
}

function normalizeUrlKey(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    parsed.hash = '';
    return parsed.href.replace(/\/$/, '').toLowerCase();
  } catch {
    return null;
  }
}

/** Build verified guide cards from Search Grounding chunks plus matching AI suggestions. */
export function buildGroundedGuides(raw: UnknownRecord, groundingChunks: unknown): GuideCard[] {
  const chunks = Array.isArray(groundingChunks) ? groundingChunks : [];
  const verified = new Map<string, { title: string; url: string }>();

  for (const chunk of chunks) {
    if (!isRecord(chunk) || !isRecord(chunk.web)) continue;
    const url = cleanText(chunk.web.uri, '', 800);
    const title = cleanText(chunk.web.title, '', 140);
    const key = normalizeUrlKey(url);
    if (!key) continue;
    if (!verified.has(key)) verified.set(key, { title: title || new URL(url).hostname.replace(/^www\./, ''), url });
  }

  if (verified.size === 0) return [];

  const guides: GuideCard[] = [];
  const used = new Set<string>();

  for (const item of records(raw.recentGuides)) {
    const url = cleanText(item.url, '', 800);
    const title = cleanText(item.title, '', 140);
    const source = cleanText(item.source, '', 80);
    const snippet = cleanText(item.snippet ?? item.summary, '', 220);
    const key = normalizeUrlKey(url);
    const matched = key ? verified.get(key) ?? null : null;
    if (!matched || !key || used.has(key)) continue;
    used.add(key);
    guides.push({
      title: title || matched.title,
      url: matched.url,
      source: source || new URL(matched.url).hostname.replace(/^www\./, ''),
      snippet: snippet || 'Verified live source from Search Grounding. Open it to check current details.',
      kind: 'Guide',
    });
  }

  // Real grounding chunks are themselves verified sources, so use them when AI gave no matching guide.
  if (guides.length === 0) {
    let count = 0;
    for (const entry of verified.values()) {
      if (count >= 6) break;
      guides.push({
        title: entry.title,
        url: entry.url,
        source: new URL(entry.url).hostname.replace(/^www\./, ''),
        snippet: 'Verified live source from Search Grounding. Open it to check current details.',
        kind: 'Source',
      });
      count += 1;
    }
  }

  return guides.slice(0, 6);
}
