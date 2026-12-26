export type Language = 'hi' | 'en' | 'hinglish';

export type TravelStyle = 'Budget' | 'Balanced' | 'Comfort';

export type PlaceKind = 'City' | 'Town' | 'Village' | 'Temple' | 'Station' | 'Airport';

export interface PlaceSuggestion {
  id: string;
  name: string;
  district: string;
  state: string;
  kind: PlaceKind;
  lat?: number;
  lon?: number;
  population?: number;
  source: 'open-meteo' | 'photon';
}

export interface TripRequest {
  from: string;
  to: string;
  travelers: number;
  budgetPerPerson: number;
  days: number;
  style: TravelStyle;
  language?: Language;
}

export type TransportMode =
  | 'gov_bus'
  | 'private_bus'
  | 'cab_bus'
  | 'train'
  | 'auto'
  | 'road'
  | 'flight';

export const CORE_TRANSPORT_MODES: TransportMode[] = [
  'gov_bus',
  'private_bus',
  'cab_bus',
  'train',
  'auto',
];

export interface CostItem {
  label: string;
  amount: number;
}

export interface TimeSlot {
  depart: string;
  arrive: string;
  note?: string;
}

export interface RouteOption {
  id: string;
  mode: TransportMode;
  title: string;
  summary: string;
  durationMin: number;
  durationMax: number;
  whyTime: string;
  frequency: string;
  departureWindow: string;
  corridor: string[];
  morning: TimeSlot[];
  evening: TimeSlot[];
  arrivalNote: string;
  arrivalTip: string;
  oneWayFarePerPerson: number;
  costItems: CostItem[];
}

export interface DayStop {
  period: 'Morning' | 'Afternoon' | 'Evening';
  name: string;
  why: string;
  tip: string;
}

export interface DayPlan {
  day: number;
  title: string;
  theme: string;
  pacing: string;
  mealHint: string;
  stops: DayStop[];
}

export interface NearbyExtraCost {
  stayPerPerson: number;
  foodPerPerson: number;
  localTransportPerPerson: number;
  entryPerPerson: number;
}

export interface NearbyPlace {
  id: string;
  name: string;
  distanceKm: number;
  travelTime: string;
  bestFor: string;
  why: string;
  tip: string;
  extraCost: NearbyExtraCost;
}

export interface StayTier {
  id: string;
  name: string;
  label: string;
  area: string;
  roomRateMin: number;
  roomRateMax: number;
  averageRoomRate: number;
  amenities: string[];
  ratingGuidance: string;
  bookingNote: string;
  bestFor: string;
}

export interface GuideCard {
  title: string;
  url: string;
  source: string;
  snippet?: string;
  kind: 'Vlog' | 'Blog' | 'Guide' | 'Source';
}

export interface SpotCard {
  name: string;
  distance: string;
  why: string;
  tip: string;
  tags: string[];
}

export interface FoodPlace {
  name: string;
  area: string;
  mustTry: string;
  why: string;
  priceHint: string;
  veg: boolean;
  jain: boolean;
  familyFriendly: boolean;
  tags: string[];
}

export interface ChecklistGroup {
  title: string;
  items: string[];
}

export interface OfficialLink {
  label: string;
  url: string;
}

export interface TripPlan {
  from: string;
  to: string;
  distanceKm: number;
  destinationHasAirport: boolean;
  summary: string;
  bestTime: string;
  howToReach: RouteOption[];
  itinerary: DayPlan[];
  unexploredSpots: SpotCard[];
  foodFavorites: FoodPlace[];
  nearbyPlaces: NearbyPlace[];
  stayTiers: StayTier[];
  checklist: ChecklistGroup[];
  officialLinks: OfficialLink[];
  foodPerPersonPerDay: number;
  localTransportPerPersonPerDay: number;
  entriesPerPerson: number;
  estimatedDays: number;
}

export interface OwnVehicleConfig {
  distanceKm: number;
  fuelPrice: number;
  mileage: number;
  tolls: number;
  parking: number;
}

export interface BudgetInputs {
  selectedBudgetStyle: TravelStyle;
  selectedReachIndex: number;
  selectedTierIndex: number;
  noStay: boolean;
  foodTier: number;
  localTier: number;
  bufferPercent: number;
  ownVehicle: boolean;
  ownVehicleConfig: OwnVehicleConfig;
  selectedNearbyIds: string[];
}

export type CategoryKey = 'transport' | 'stay' | 'food' | 'local' | 'entries' | 'extension' | 'buffer';

export interface BudgetCategory {
  key: CategoryKey;
  label: string;
  color: string;
  value: number;
}

export interface ExtensionBreakdown {
  id: string;
  name: string;
  perPerson: number;
  groupTotal: number;
  items: NearbyExtraCost;
}

export interface BudgetBreakdown {
  baseDays: number;
  extensionDays: number;
  totalDays: number;
  nights: number;
  rooms: number;
  styleMultiplier: number;
  foodMultiplier: number;
  localMultiplier: number;
  routeOneWayPerPerson: number;
  transportPerPerson: number;
  stayPerPerson: number;
  foodPerPerson: number;
  localPerPerson: number;
  entriesPerPerson: number;
  extensionsPerPerson: number;
  subtotalPerPerson: number;
  bufferPerPerson: number;
  totalPerPerson: number;
  groupTotal: number;
  categoryTotal: number;
  categories: BudgetCategory[];
  extensions: ExtensionBreakdown[];
  ownVehicleRoundTripKm: number;
  ownVehicleFuelCost: number;
  ownVehicleTotal: number;
}

export type BudgetStatusTone = 'ok' | 'warning' | 'over';

export interface BudgetStatus {
  label: 'Within budget' | 'Slightly over' | 'Over budget';
  tone: BudgetStatusTone;
  difference: number;
}

export interface QuickLink {
  label: string;
  url: string;
  note: string;
  icon?: 'youtube' | 'search' | 'map' | 'train' | 'bus' | 'route';
}

export interface FallbackInfo {
  title: string;
  reason: string;
  links: QuickLink[];
}

export type DataSource = 'grounded' | 'estimated' | 'fallback';

export interface PlanResponse {
  plan: TripPlan | null;
  /** Default estimate computed on the server with the same shared cost engine. */
  defaultBudget?: BudgetBreakdown;
  dataSource: DataSource;
  usedFallbackLinksOnly: boolean;
  recentGuides: GuideCard[];
  recentSources: { title: string; url: string }[];
  debugStatus: string;
  debugReason?: string;
  fallback?: FallbackInfo;
  cached?: boolean;
  model?: string;
  language?: Language;
}

export type TabId = 'cost' | 'routes' | 'itinerary' | 'gems' | 'nearby' | 'stay' | 'guides' | 'final';
