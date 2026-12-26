import type { TripPlan, TripRequest } from '../types.js';

export type TripMoodId = 'default' | 'temple' | 'hills' | 'beach' | 'heritage';

export interface TripMoodMeta {
  id: TripMoodId;
  primary: string;
  deep: string;
  bright: string;
  accent: string;
  surfaceTint: string;
  postcardTop: string;
  postcardBottom: string;
}

export const MOOD_META: Record<TripMoodId, TripMoodMeta> = {
  default: {
    id: 'default',
    primary: '#0b6e75',
    deep: '#0f4c5c',
    bright: '#1a8a7d',
    accent: '#ff6b4a',
    surfaceTint: '#f4f7fa',
    postcardTop: '#0f4c5c',
    postcardBottom: '#13807b',
  },
  temple: {
    id: 'temple',
    primary: '#b45309',
    deep: '#7c2d12',
    bright: '#d97706',
    accent: '#ea580c',
    surfaceTint: '#fdf8f3',
    postcardTop: '#7c2d12',
    postcardBottom: '#c2410c',
  },
  hills: {
    id: 'hills',
    primary: '#2d6a4f',
    deep: '#1b4332',
    bright: '#40916c',
    accent: '#e07a5f',
    surfaceTint: '#f3f8f5',
    postcardTop: '#1b4332',
    postcardBottom: '#2d6a4f',
  },
  beach: {
    id: 'beach',
    primary: '#0369a1',
    deep: '#0c4a6e',
    bright: '#0891b2',
    accent: '#f97316',
    surfaceTint: '#f2f9fc',
    postcardTop: '#0c4a6e',
    postcardBottom: '#0891b2',
  },
  heritage: {
    id: 'heritage',
    primary: '#9a3412',
    deep: '#5c2410',
    bright: '#b45309',
    accent: '#ca8a04',
    surfaceTint: '#fbf7f0',
    postcardTop: '#5c2410',
    postcardBottom: '#a16207',
  },
};

const TEMPLE_RE =
  /temple|mandir|darshan|shirdi|tirupati|varanasi|kashi|ayodhya|mathura|vrindavan|haridwar|rishikesh|ujjain|mahakal|somnath|dwarka|badrinath|kedarnath|vaishno|puri|jagannath|amritsar|golden temple|rameshwaram|madurai|nashik|trimbakeshwar|omkareshwar|dharamshala|shani|jyotirling|temple|तीर्थ|मंदिर|दर्शन|शिर्डी|वाराणसी|काशी|अयोध्या|उज्जैन|हरिद्वार|पुरी|मथुरा|वृंदावन/i;

const BEACH_RE =
  /beach|goa|gokarna|alibaug|varkala|kovalam|pondicherry|puducherry|andaman|lakshadweep|diu|daman|karwar|tarkarli|murud|konkan|puri beach|mahabalipuram|kanyakumari|marina|sea|coast|island|समुद्र|बीच|गोवा|अलीबाग|कोवलम|पुडुचेरी|अंडमान|दमन|दीव/i;

const HILLS_RE =
  /hill|mountain|valley|manali|shimla|mussoorie|nainital|darjeeling|gangtok|sikkim|munnar|ooty|kodaikanal|coorg|chikmagalur|lonavala|mahabaleshwar|matheran|panchgani|spiti|leh|ladakh|kasol|mcleod|auli|lansdowne|saputara|mount abu|shillong|meghalaya|pahad|parvat|पहाड़|घाटी|मनाली|शिमला|मसूरी|नैनीताल|ऊटी|कूर्ग|मुन्नार|दार्जिलिंग|लेह|लद्दाख|लोनावला/i;

const HERITAGE_RE =
  /fort|palace|heritage|hampi|jaipur|udaipur|jodhpur|jaisalmer|agra|taj|khajuraho|ajanta|ellora|mysore|mysuru|orchha|gwalior|bikaner|chittorgarh|lucknow|hyderabad|fatehpur|qutub|mahal|kila|किला|महल|जयपुर|उदयपुर|जोधपुर|जैसलमेर|आगरा|हम्पी|खजुराहो|अजंता|एलोरा|विरासत/i;

export function detectTripMood(request: TripRequest, plan?: TripPlan | null): TripMoodId {
  const dest = request.to.toLowerCase();
  if (TEMPLE_RE.test(dest)) return 'temple';
  if (BEACH_RE.test(dest)) return 'beach';
  if (HILLS_RE.test(dest)) return 'hills';
  if (HERITAGE_RE.test(dest)) return 'heritage';

  if (plan) {
    const bag = [
      plan.summary,
      ...plan.unexploredSpots.flatMap((s) => [s.name, s.why, ...s.tags]),
      ...plan.itinerary.slice(0, 2).flatMap((d) => [d.title, d.theme, ...d.stops.map((st) => st.name)]),
    ]
      .join(' ')
      .toLowerCase();

    const scores: { id: TripMoodId; score: number }[] = [
      { id: 'temple', score: countMatches(bag, TEMPLE_RE) },
      { id: 'beach', score: countMatches(bag, BEACH_RE) },
      { id: 'hills', score: countMatches(bag, HILLS_RE) },
      { id: 'heritage', score: countMatches(bag, HERITAGE_RE) },
    ];
    scores.sort((a, b) => b.score - a.score);
    if (scores[0].score > 0) return scores[0].id;
  }

  return 'default';
}

function countMatches(text: string, baseRegex: RegExp): number {
  const global = new RegExp(baseRegex.source, 'gi');
  return text.match(global)?.length ?? 0;
}

export function makeTripCode(request: TripRequest): string {
  const from = request.from.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '').slice(0, 2).toUpperCase() || 'IN';
  const to = request.to.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '').slice(0, 2).toUpperCase() || 'TR';
  const raw = `${request.from}|${request.to}|${request.days}|${request.travelers}|${request.budgetPerPerson}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  const num = String(Math.abs(hash) % 9000 + 1000);
  return `SE-${from}${to}-${num}`.replace(/[^\x20-\x7E]/g, 'X');
}
