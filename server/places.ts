import type { PlaceKind, PlaceSuggestion } from '../src/types.js';

const PLACES_TTL_MS = 24 * 60 * 60 * 1000;
const PLACES_CACHE_MAX = 600;
const placeCache = new Map<string, { expires: number; places: PlaceSuggestion[] }>();

const INDIA_BBOX = '68.1,6.7,97.4,37.2';
const USER_AGENT = 'SafarEasy/1.0 (India travel planner)';

/**
 * Search spellings, not trip data. Some Indian towns are listed in Open-Meteo
 * under a different transliteration than travellers type. This only changes
 * the lookup text used for the geocoder.
 */
const OPEN_METEO_ALIASES: Record<string, { lookup: string; displayName?: string }> = {
  shivrinarayan: { lookup: 'seorinarayan', displayName: 'Shivrinarayan (Seorinarayan)' },
  sheorinarayan: { lookup: 'seorinarayan', displayName: 'Shivrinarayan (Seorinarayan)' },
  seorinarayan: { lookup: 'seorinarayan', displayName: 'Shivrinarayan (Seorinarayan)' },
};

export function stripDiacritics(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizePlaceQuery(value: string): string {
  return stripDiacritics(value).toLowerCase().replace(/[^\p{L}\p{N}\s.-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

function clean(value: unknown, max = 90): string {
  return typeof value === 'string'
    ? stripDiacritics(value).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
    : '';
}

function normKey(value: string): string {
  return stripDiacritics(value).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function textScore(name: string, query: string): number {
  const n = normKey(name);
  const q = normKey(query);
  if (!q) return 5;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.split(/[\s-]+/).some((part) => part.startsWith(q))) return 2;
  if (n.includes(q)) return 3;
  return 4;
}

function kindRank(kind: PlaceKind): number {
  switch (kind) {
    case 'City':
      return 0;
    case 'Town':
      return 1;
    case 'Temple':
      return 2;
    case 'Airport':
      return 3;
    case 'Station':
      return 4;
    default:
      return 5;
  }
}

const TEMPLE_RE = /\b(mandir|mandapam|temple|devasthanam|kovil|gurudwara|dargah|masjid|church|ashram|math|matha|kshetra|devalayam|devalaya)\b/i;
const STATION_RE = /\b(railway station|train station|junction|jn|halt|railway|terminal)\b/i;
const AIRPORT_RE = /\b(airport|aerodrome|airbase|air force station|airport terminal)\b/i;

function kindFromPopulation(population: number): PlaceKind {
  if (population >= 100000) return 'City';
  if (population >= 10000) return 'Town';
  return 'Village';
}

function normaliseOpenMeteoResult(raw: unknown, displayName?: string): PlaceSuggestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const name = displayName ? clean(displayName) : clean(item.name);
  if (!name) return null;
  const countryCode = clean(item.country_code, 4).toUpperCase();
  if (countryCode && countryCode !== 'IN') return null;

  const state = clean(item.admin1);
  const district = clean(item.admin2) || clean(item.admin3);
  const population = Number.isFinite(Number(item.population)) ? Math.max(0, Math.round(Number(item.population))) : 0;
  const feature = clean(item.feature_code, 12).toUpperCase();
  let kind: PlaceKind = kindFromPopulation(population);
  if (feature.startsWith('AIR')) kind = 'Airport';
  else if (feature === 'RSTN' || STATION_RE.test(name)) kind = 'Station';
  else if (TEMPLE_RE.test(name) && population < 100000) kind = 'Temple';

  return {
    id: `om-${item.id ?? `${name}-${state}`}`,
    name,
    district: district && normKey(district) !== normKey(name) ? district : '',
    state,
    kind,
    lat: Number.isFinite(Number(item.latitude)) ? Number(item.latitude) : undefined,
    lon: Number.isFinite(Number(item.longitude)) ? Number(item.longitude) : undefined,
    population,
    source: 'open-meteo',
  };
}

function inferPhotonKind(props: Record<string, unknown>, name: string): PlaceKind | null {
  const osmKey = clean(props.osm_key, 30).toLowerCase();
  const osmValue = clean(props.osm_value, 40).toLowerCase();
  const type = clean(props.type, 40).toLowerCase();

  if (AIRPORT_RE.test(name) || osmKey === 'aeroway' || ['aerodrome', 'airport', 'terminal'].includes(osmValue) && /\bairport\b/i.test(name)) {
    return 'Airport';
  }
  if (osmKey === 'railway' && ['station', 'halt', 'tram_stop', 'train_station'].includes(osmValue)) return 'Station';
  if (STATION_RE.test(name) && /\b(railway|train|junction|jn|halt)\b/i.test(name)) return 'Station';
  if (['place_of_worship', 'temple', 'shrine', 'monastery', 'religious'].includes(osmValue) || osmKey === 'historic' && TEMPLE_RE.test(name)) {
    return TEMPLE_RE.test(name) || ['place_of_worship', 'temple', 'shrine', 'monastery'].includes(osmValue) ? 'Temple' : null;
  }
  if (TEMPLE_RE.test(name) && ['place', 'building', 'amenity', 'tourism', 'historic', 'leisure'].includes(osmKey)) return 'Temple';
  if (osmKey === 'place') {
    if (['city', 'town', 'village', 'hamlet', 'isolated_dwelling', 'locality', 'suburb', 'neighbourhood', 'quarter'].includes(osmValue)) {
      if (osmValue === 'city' || type === 'city') return 'City';
      if (osmValue === 'town') return 'Town';
      if (['village', 'hamlet', 'isolated_dwelling'].includes(osmValue)) return 'Village';
      return 'Town';
    }
  }
  return null;
}

function normalisePhotonFeature(raw: unknown): PlaceSuggestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const feature = raw as { geometry?: { coordinates?: unknown }; properties?: Record<string, unknown> };
  const props = feature.properties ?? {};
  const countryCode = clean(props.countrycode, 4).toUpperCase();
  if (countryCode && countryCode !== 'IN') return null;

  const coords = Array.isArray(feature.geometry?.coordinates) ? feature.geometry.coordinates : [];
  const lon = Number(coords[0]);
  const lat = Number(coords[1]);
  const inBox = Number.isFinite(lat) && Number.isFinite(lon) && lon >= 68.1 && lon <= 97.4 && lat >= 6.7 && lat <= 37.2;
  if (!countryCode && !inBox) return null;

  const osmKey = clean(props.osm_key, 30).toLowerCase();
  const osmValue = clean(props.osm_value, 40).toLowerCase();
  const allowedOsmKeys = ['place', 'railway', 'aeroway', 'amenity', 'building', 'tourism', 'historic'];
  if (!allowedOsmKeys.includes(osmKey)) return null;
  if (osmKey === 'amenity' && osmValue !== 'place_of_worship') return null;

  const name = clean(props.name) || clean(props.city) || clean(props.district);
  if (!name) return null;
  const kind = inferPhotonKind(props, name);
  if (!kind) return null;

  const state = clean(props.state);
  const district = clean(props.district) || clean(props.city) || clean(props.county);
  if (!state && !district) return null;

  return {
    id: `ph-${clean(props.osm_type, 4)}-${clean(props.osm_id, 24) || `${normKey(name)}-${normKey(state)}`}`,
    name,
    district: district && normKey(district) !== normKey(name) ? district : '',
    state,
    kind,
    lat: Number.isFinite(lat) ? lat : undefined,
    lon: Number.isFinite(lon) ? lon : undefined,
    source: 'photon',
  };
}

async function fetchOpenMeteo(query: string, displayName?: string): Promise<PlaceSuggestion[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', query);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');
  url.searchParams.set('countryCode', 'IN');

  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(3500),
  });
  if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
  const data = (await response.json()) as { results?: unknown[] };
  const results = Array.isArray(data.results) ? data.results : [];
  return results
    .map((result) => normaliseOpenMeteoResult(result, displayName))
    .filter((item): item is PlaceSuggestion => Boolean(item));
}

async function fetchPhoton(query: string): Promise<PlaceSuggestion[]> {
  const url = new URL('https://photon.komoot.io/api/');
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '10');
  url.searchParams.set('lang', 'en');
  url.searchParams.set('bbox', INDIA_BBOX);

  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`Photon ${response.status}`);
  const data = (await response.json()) as { features?: unknown[] };
  const features = Array.isArray(data.features) ? data.features : [];
  return features.map(normalisePhotonFeature).filter((item): item is PlaceSuggestion => Boolean(item));
}

/** Merge both sources, deduplicate, and rank city matches with population first. */
export function mergePlaceSuggestions(openMeteo: PlaceSuggestion[], photon: PlaceSuggestion[], query: string, limit = 8): PlaceSuggestion[] {
  const merged = new Map<string, PlaceSuggestion>();
  const add = (place: PlaceSuggestion, prefer = false) => {
    if (place.name.length < 2) return;
    const key = `${normKey(place.name)}|${normKey(place.state)}`;
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, place);
      return;
    }
    if (prefer || (existing.source === 'photon' && place.source === 'open-meteo')) {
      merged.set(key, { ...place, district: place.district || existing.district });
    }
  };

  // Photon adds small places and landmark categories; Open-Meteo wins duplicates for population ranking.
  for (const place of photon) add(place);
  for (const place of openMeteo) add(place, true);

  return Array.from(merged.values())
    .map((place) => ({ place, score: textScore(place.name, query) }))
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      const kindDiff = kindRank(a.place.kind) - kindRank(b.place.kind);
      if (kindDiff !== 0) return kindDiff;
      const popDiff = (b.place.population ?? 0) - (a.place.population ?? 0);
      if (popDiff !== 0) return popDiff;
      const sourceDiff = (a.place.source === 'open-meteo' ? 0 : 1) - (b.place.source === 'open-meteo' ? 0 : 1);
      if (sourceDiff !== 0) return sourceDiff;
      return a.place.name.localeCompare(b.place.name);
    })
    .slice(0, limit)
    .map((item) => item.place);
}

export async function searchPlaces(rawQuery: string): Promise<PlaceSuggestion[]> {
  const query = normalizePlaceQuery(rawQuery);
  if (query.length < 2) return [];

  const now = Date.now();
  const cached = placeCache.get(query);
  if (cached && cached.expires > now) return cached.places;

  const alias = OPEN_METEO_ALIASES[query];
  const [openResult, photonResult] = await Promise.allSettled([
    fetchOpenMeteo(alias?.lookup ?? query, alias?.displayName),
    fetchPhoton(query),
  ]);
  const openPlaces = openResult.status === 'fulfilled' ? openResult.value : [];
  const photonPlaces = photonResult.status === 'fulfilled' ? photonResult.value : [];

  if (openResult.status === 'rejected' && photonResult.status === 'rejected') {
    throw new Error('Both place suggestion sources are unavailable right now.');
  }
  if (openResult.status === 'rejected') console.warn('[places] Open-Meteo unavailable:', openResult.reason instanceof Error ? openResult.reason.message : 'unknown error');
  if (photonResult.status === 'rejected') console.warn('[places] Photon unavailable:', photonResult.reason instanceof Error ? photonResult.reason.message : 'unknown error');

  const places = mergePlaceSuggestions(openPlaces, photonPlaces, query);

  // Expire old entries first; drop oldest only if still at capacity.
  if (placeCache.size >= PLACES_CACHE_MAX) {
    for (const [key, entry] of placeCache) {
      if (entry.expires <= now) placeCache.delete(key);
    }
    if (placeCache.size >= PLACES_CACHE_MAX) {
      const oldest = placeCache.keys().next().value;
      if (oldest) placeCache.delete(oldest);
    }
  }
  placeCache.set(query, { expires: now + PLACES_TTL_MS, places });
  return places;
}
