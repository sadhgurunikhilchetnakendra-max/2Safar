import type { BudgetBreakdown, BudgetCategory, BudgetInputs, BudgetStatus, ExtensionBreakdown, NearbyPlace, RouteOption, StayTier, TransportMode, TravelStyle, TripPlan, TripRequest } from '../types.js';
import { CORE_TRANSPORT_MODES } from '../types.js';

export const BUDGET_STYLES: TravelStyle[] = ['Budget', 'Balanced', 'Comfort'];

export const BUDGET_STYLE_MULTIPLIER: Record<TravelStyle, number> = {
  Budget: 0.85,
  Balanced: 1,
  Comfort: 1.3,
};

export const FOOD_TIERS = [
  { id: 'minimal', label: 'Minimal', hint: 'Own food, fruit, tea', multiplier: 0.4 },
  { id: 'basic', label: 'Basic', hint: 'Local dhaba / canteen', multiplier: 0.7 },
  { id: 'standard', label: 'Standard', hint: 'Veg thali / normal cafe', multiplier: 1 },
  { id: 'comfort', label: 'Comfort', hint: 'AC dining / more snacks', multiplier: 1.35 },
] as const;

export const LOCAL_TIERS = [
  { id: 'walk', label: 'Walking only', hint: 'Short walks; no local fare', multiplier: 0 },
  { id: 'shared', label: 'Shared auto / bus', hint: 'Shared autos and city buses', multiplier: 0.65 },
  { id: 'auto', label: 'Auto / local cab', hint: 'Auto or cab for key hops', multiplier: 1 },
  { id: 'cab', label: 'Private full-day cab', hint: 'Cab with you all day', multiplier: 1.8 },
] as const;

export const BUFFER_OPTIONS = [0, 5, 10, 15] as const;

export const MODE_META: Record<TransportMode, { label: string; short: string; accent: string }> = {
  gov_bus: { label: 'Gov. Bus', short: 'State RTC bus', accent: '#0B6E75' },
  private_bus: { label: 'Private Bus', short: 'Private AC / sleeper', accent: '#2563EB' },
  cab_bus: { label: 'Cab + Bus', short: 'Shared cab + bus', accent: '#7C3AED' },
  train: { label: 'Train', short: 'Rail + onward transfer', accent: '#0F4C5C' },
  auto: { label: 'Auto / Shared', short: 'Auto or shared ride', accent: '#F59E0B' },
  road: { label: 'Cab / Drive', short: 'Full road trip', accent: '#1A8A7D' },
  flight: { label: 'Flight', short: 'Fly + airport transfer', accent: '#EC4899' },
};

export const CATEGORY_COLORS: Record<string, string> = {
  transport: '#2563EB',
  stay: '#7C3AED',
  food: '#F59E0B',
  local: '#0EA5E9',
  entries: '#EC4899',
  extension: '#1A8A7D',
  buffer: '#64748B',
};

export const DEFAULT_BUFFER_PERCENT = 10;

/** Normalize a trip form and enforce all product limits. */
export function sanitizeTripRequest(input: unknown): TripRequest | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const cleanText = (value: unknown) =>
    typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  const from = cleanText(raw.from);
  const to = cleanText(raw.to);
  if (from.length < 2 || to.length < 2) return null;

  const clampInt = (value: unknown, fallback: number, min: number, max: number) => {
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  };

  const travelers = clampInt(raw.travelers, 2, 1, 30);
  const budgetPerPerson = clampInt(raw.budgetPerPerson, 5000, 500, 500000);
  const days = clampInt(raw.days, 3, 1, 14);
  const style: TravelStyle = raw.style === 'Budget' || raw.style === 'Comfort' ? raw.style : 'Balanced';
  const language = raw.language === 'en' || raw.language === 'hinglish' || raw.language === 'hi' ? raw.language : 'hi';

  return { from, to, travelers, budgetPerPerson, days, style, language };
}

/** Stable cache key shared by the browser and the server. */
export function buildTripKey(request: TripRequest): string {
  const part = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim();
  const lang = request.language === 'en' || request.language === 'hinglish' || request.language === 'hi' ? request.language : 'hi';
  return `safareasy:v6:${lang}:${part(request.from)}|${part(request.to)}|${request.travelers}|${request.budgetPerPerson}|${request.days}|${request.style}`;
}

export function nightsForDays(days: number): number {
  return Math.max(1, days - 1);
}

export function routeOneWayPerPerson(route: RouteOption): number {
  if (route.costItems.length > 0) {
    return route.costItems.reduce((sum, item) => sum + Math.max(0, Math.round(item.amount)), 0);
  }
  return Math.max(0, Math.round(route.oneWayFarePerPerson));
}

/** Required deterministic fare rule: itemized one-way sum x 2. */
export function routeRoundTripPerPerson(route: RouteOption): number {
  return routeOneWayPerPerson(route) * 2;
}

export function routeBestTags(routes: RouteOption[]): { fastestId: string | null; bestValueId: string | null } {
  if (routes.length === 0) return { fastestId: null, bestValueId: null };
  let fastest = routes[0];
  let bestValue = routes[0];
  for (const route of routes) {
    if (route.durationMin < fastest.durationMin) fastest = route;
    if (routeRoundTripPerPerson(route) < routeRoundTripPerPerson(bestValue)) bestValue = route;
  }
  return { fastestId: fastest.id, bestValueId: bestValue.id };
}

export function extensionPerPerson(place: NearbyPlace): number {
  const cost = place.extraCost;
  return (
    Math.max(0, Math.round(cost.stayPerPerson)) +
    Math.max(0, Math.round(cost.foodPerPerson)) +
    Math.max(0, Math.round(cost.localTransportPerPerson)) +
    Math.max(0, Math.round(cost.entryPerPerson))
  );
}

export function averageRoomRate(tier: StayTier): number {
  if (Number.isFinite(tier.averageRoomRate) && tier.averageRoomRate > 0) return Math.round(tier.averageRoomRate);
  return Math.round((Math.max(0, tier.roomRateMin) + Math.max(0, tier.roomRateMax)) / 2);
}

export function roomsForTravelers(travelers: number): number {
  return Math.ceil(Math.max(1, travelers) / 2);
}

/** Own vehicle fuel + tolls + parking, split across travelers (round trip road distance). */
export function ownVehicleCost(input: BudgetInputs, travelers: number) {
  const cfg = input.ownVehicleConfig;
  const safeTravelers = Math.max(1, travelers);
  const distance = Math.max(0, cfg.distanceKm);
  const roundTripKm = Math.round(distance * 2);
  const mileage = Math.max(1, cfg.mileage);
  const fuelPrice = Math.max(0, cfg.fuelPrice);
  const fuel = Math.round((roundTripKm / mileage) * fuelPrice);
  const tolls = Math.max(0, Math.round(cfg.tolls));
  const parking = Math.max(0, Math.round(cfg.parking));
  const total = fuel + tolls + parking;
  return {
    roundTripKm,
    fuelCost: fuel,
    tolls,
    parking,
    total,
    perPerson: Math.round(total / safeTravelers),
  };
}

/**
 * Single source of truth for every rupee shown in the app.
 * The server and browser call this same pure function.
 */
export function computeBudget(plan: TripPlan, request: TripRequest, inputs: BudgetInputs): BudgetBreakdown {
  const baseDays = request.days;
  const nights = nightsForDays(baseDays);
  const rooms = roomsForTravelers(request.travelers);
  const styleMultiplier = BUDGET_STYLE_MULTIPLIER[inputs.selectedBudgetStyle] ?? 1;
  const foodTier = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const localTier = LOCAL_TIERS[inputs.localTier] ?? LOCAL_TIERS[2];
  const bufferPercent = (BUFFER_OPTIONS as readonly number[]).includes(inputs.bufferPercent) ? inputs.bufferPercent : DEFAULT_BUFFER_PERCENT;

  const route = plan.howToReach[inputs.selectedReachIndex] ?? plan.howToReach[0];
  const routeOneWay = route ? routeOneWayPerPerson(route) : 0;

  const own = ownVehicleCost(inputs, request.travelers);
  const ownVehicleRoundTripKm = own.roundTripKm;
  const ownVehicleFuelCost = own.fuelCost;
  const ownVehicleTotal = own.total;
  const transportPerPerson = inputs.ownVehicle
    ? own.perPerson
    : route
      ? routeOneWay * 2
      : 0;

  const tier = plan.stayTiers[inputs.selectedTierIndex] ?? plan.stayTiers[0];
  const avgRoom = tier ? averageRoomRate(tier) : 0;
  const stayPerPerson = inputs.noStay || !tier ? 0 : Math.round((avgRoom * rooms * nights) / Math.max(1, request.travelers));

  const foodPerPerson = Math.round(Math.max(0, plan.foodPerPersonPerDay) * baseDays * styleMultiplier * foodTier.multiplier);
  const localPerPerson = Math.round(Math.max(0, plan.localTransportPerPersonPerDay) * baseDays * styleMultiplier * localTier.multiplier);
  const entriesPerPerson = Math.round(Math.max(0, plan.entriesPerPerson) * styleMultiplier);

  const chosenNearby = plan.nearbyPlaces.filter((place) => inputs.selectedNearbyIds.includes(place.id));
  const extensions: ExtensionBreakdown[] = chosenNearby.map((place) => {
    const perPerson = extensionPerPerson(place);
    return {
      id: place.id,
      name: place.name,
      perPerson,
      groupTotal: perPerson * request.travelers,
      items: {
        stayPerPerson: Math.max(0, Math.round(place.extraCost.stayPerPerson)),
        foodPerPerson: Math.max(0, Math.round(place.extraCost.foodPerPerson)),
        localTransportPerPerson: Math.max(0, Math.round(place.extraCost.localTransportPerPerson)),
        entryPerPerson: Math.max(0, Math.round(place.extraCost.entryPerPerson)),
      },
    };
  });
  const extensionsPerPerson = extensions.reduce((sum, extension) => sum + extension.perPerson, 0);
  const extensionDays = extensions.length;

  const subtotalPerPerson = transportPerPerson + stayPerPerson + foodPerPerson + localPerPerson + entriesPerPerson + extensionsPerPerson;
  // Buffer is an exact percentage of subtotal, rounded to the nearest rupee once.
  const bufferPerPerson = Math.round((subtotalPerPerson * bufferPercent) / 100);
  const totalPerPerson = subtotalPerPerson + bufferPerPerson;
  const groupTotal = totalPerPerson * request.travelers;
  const categoryTotal = totalPerPerson;

  const allCategories: BudgetCategory[] = [
    { key: 'transport', label: 'Transport', color: CATEGORY_COLORS.transport, value: transportPerPerson },
    { key: 'stay', label: 'Stay', color: CATEGORY_COLORS.stay, value: stayPerPerson },
    { key: 'food', label: 'Food', color: CATEGORY_COLORS.food, value: foodPerPerson },
    { key: 'local', label: 'Local travel', color: CATEGORY_COLORS.local, value: localPerPerson },
    { key: 'entries', label: 'Entries', color: CATEGORY_COLORS.entries, value: entriesPerPerson },
  ];
  if (extensionsPerPerson > 0) {
    allCategories.push({ key: 'extension', label: '+1 day trips', color: CATEGORY_COLORS.extension, value: extensionsPerPerson });
  }
  allCategories.push({ key: 'buffer', label: `Buffer ${bufferPercent}%`, color: CATEGORY_COLORS.buffer, value: bufferPerPerson });
  const categories = allCategories.filter((category) => category.value > 0);

  return {
    baseDays,
    extensionDays,
    totalDays: baseDays + extensionDays,
    nights,
    rooms,
    styleMultiplier,
    foodMultiplier: foodTier.multiplier,
    localMultiplier: localTier.multiplier,
    routeOneWayPerPerson: routeOneWay,
    transportPerPerson,
    stayPerPerson,
    foodPerPerson,
    localPerPerson,
    entriesPerPerson,
    extensionsPerPerson,
    subtotalPerPerson,
    bufferPerPerson,
    totalPerPerson,
    groupTotal,
    categoryTotal,
    categories,
    extensions,
    ownVehicleRoundTripKm,
    ownVehicleFuelCost,
    ownVehicleTotal,
  };
}

export function budgetStatus(totalPerPerson: number, targetPerPerson: number): BudgetStatus {
  const difference = totalPerPerson - targetPerPerson;
  if (totalPerPerson <= targetPerPerson) return { label: 'Within budget', tone: 'ok', difference };
  if (totalPerPerson <= targetPerPerson * 1.15) return { label: 'Slightly over', tone: 'warning', difference };
  return { label: 'Over budget', tone: 'over', difference };
}

export function defaultBudgetInputs(plan: TripPlan, request: TripRequest): BudgetInputs {
  const styleTier: Record<TravelStyle, number> = { Budget: 0, Balanced: 1, Comfort: 2 };
  const { fastestId, bestValueId } = routeBestTags(plan.howToReach);
  let preferredId = bestValueId ?? fastestId;
  if (!preferredId && plan.howToReach.length > 0) preferredId = plan.howToReach[0].id;
  // A route that is both fast and cheap is a good calm default.
  const cheapest = plan.howToReach
    .slice()
    .sort((a, b) => routeRoundTripPerPerson(a) - routeRoundTripPerPerson(b))[0];
  if (!preferredId && cheapest) preferredId = cheapest.id;
  const selectedReachIndex = Math.max(0, plan.howToReach.findIndex((route) => route.id === preferredId));
  const tierIndex = Math.min(plan.stayTiers.length - 1, styleTier[request.style] ?? 1);
  return {
    selectedBudgetStyle: request.style,
    selectedReachIndex,
    selectedTierIndex: Math.max(0, tierIndex),
    noStay: false,
    foodTier: 2,
    localTier: 2,
    bufferPercent: DEFAULT_BUFFER_PERCENT,
    ownVehicle: false,
    ownVehicleConfig: defaultOwnVehicleConfig(plan),
    selectedNearbyIds: [],
  };
}

export function defaultOwnVehicleConfig(plan: TripPlan): BudgetInputs['ownVehicleConfig'] {
  const distanceKm = Math.max(1, Math.round(plan.distanceKm || 100));
  return {
    distanceKm,
    fuelPrice: 105,
    mileage: 18,
    tolls: Math.round(distanceKm * 2 * 0.9),
    parking: 200,
  };
}

export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Client-side guard against raw JSON or error dumps being displayed as prose. */
export function looksLikeRawJson(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text) return false;
  if (/^```(?:json)?/i.test(text) || /^[[{]/.test(text)) return true;
  if (/"(?:howToReach|itinerary|stayTiers|recentGuides|nearbyPlaces|foodPerPersonPerDay)"\s*:/.test(text)) return true;
  return false;
}

export { CORE_TRANSPORT_MODES };
