import type { Language, QuickLink, TripRequest } from '../types.js';
import { getStrings } from '../i18n/translations.js';
import { nightsForDays } from './trip.js';
import { todayISO } from './format.js';

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const PLACE_SUFFIX = /\s*,\s*(gujarat|maharashtra|rajasthan|madhya pradesh|uttar pradesh|uttarakhand|himachal pradesh|punjab|haryana|delhi|karnataka|kerala|tamil nadu|telangana|andhra pradesh|odisha|west bengal|bihar|jharkhand|chhattisgarh|goa|assam|sikkim|jammu and kashmir|ladakh|tripura|manipur|meghalaya|mizoram|nagaland|arunachal pradesh)$/i;

/** Short city name for search boxes where a state suffix adds noise. */
export function shortPlace(value: string): string {
  const stripped = value.replace(/\s+/g, ' ').trim();
  const city = stripped.replace(PLACE_SUFFIX, '').trim();
  return city || stripped;
}

export function youtubeRecentLink(request: TripRequest, language?: Language): QuickLink {
  const l = getStrings(language ?? request.language).links;
  const query = `${shortPlace(request.to)} travel vlog from ${shortPlace(request.from)}`;
  return {
    label: l.youtubeLabel,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgQIBRAB`,
    note: l.youtubeNote,
    icon: 'youtube',
  };
}

export function googleGuidesLink(request: TripRequest, language?: Language): QuickLink {
  const l = getStrings(language ?? request.language).links;
  const query = `${shortPlace(request.to)} travel guide from ${shortPlace(request.from)}`;
  return {
    label: l.googleGuidesLabel,
    url: `https://www.google.com/search?q=${encodeURIComponent(query)}&tbs=qdr:m3`,
    note: l.googleGuidesNote,
    icon: 'search',
  };
}

export function mapsReviewsLink(request: TripRequest, language?: Language): QuickLink {
  const l = getStrings(language ?? request.language).links;
  return {
    label: l.mapsReviewsLabel,
    url: `https://www.google.com/maps/search/${encodeURIComponent(`${shortPlace(request.to)} traveller reviews`)}`,
    note: l.mapsReviewsNote,
    icon: 'map',
  };
}

export function googleMapsRouteLink(request: TripRequest, language?: Language): QuickLink {
  const l = getStrings(language ?? request.language).links;
  return {
    label: l.mapsRouteLabel,
    url: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(request.from)}&destination=${encodeURIComponent(request.to)}&travelmode=transit`,
    note: l.mapsRouteNote,
    icon: 'route',
  };
}

export function redBusLink(request: TripRequest, language?: Language): QuickLink {
  const l = getStrings(language ?? request.language).links;
  return {
    label: l.redBusLabel,
    url: `https://www.redbus.in/bus-tickets/${slugify(shortPlace(request.from))}-to-${slugify(shortPlace(request.to))}`,
    note: l.redBusNote,
    icon: 'bus',
  };
}

export function irctcLink(language?: Language): QuickLink {
  const l = getStrings(language).links;
  return {
    label: l.irctcLabel,
    url: 'https://www.irctc.co.in/nget/train-search',
    note: l.irctcNote,
    icon: 'train',
  };
}

export function ntesLink(language?: Language): QuickLink {
  const l = getStrings(language).links;
  return {
    label: l.ntesLabel,
    url: 'https://enquiry.indianrail.gov.in/ntes/',
    note: l.ntesNote,
    icon: 'train',
  };
}

export function googleHotelsLink(request: TripRequest): { url: string; checkIn: string; checkOut: string } {
  const checkIn = todayISO(14);
  const checkOut = todayISO(14 + nightsForDays(request.days));
  const query = `hotels in ${shortPlace(request.to)}`;
  return {
    checkIn,
    checkOut,
    url: `https://www.google.com/travel/search?q=${encodeURIComponent(query)}&checkin=${checkIn}&checkout=${checkOut}&adults=${request.travelers}&hl=en-IN&gl=in&curr=INR`,
  };
}

export function googleMapsStaysLink(request: TripRequest): string {
  return `https://www.google.com/maps/search/${encodeURIComponent(`hotels near ${shortPlace(request.to)}`)}`;
}

/** Links that never depend on AI grounding and always lead to live pages. */
export function buildFreshResultLinks(request: TripRequest, language?: Language): QuickLink[] {
  const lang = language ?? request.language;
  return [
    youtubeRecentLink(request, lang),
    googleGuidesLink(request, lang),
    mapsReviewsLink(request, lang),
    irctcLink(lang),
    redBusLink(request, lang),
    googleMapsRouteLink(request, lang),
    ntesLink(lang),
  ];
}

/** Pre-filled links shown when the AI plan cannot be created. */
export function buildFallbackLinks(request: TripRequest, language?: Language): QuickLink[] {
  const lang = language ?? request.language;
  return [
    youtubeRecentLink(request, lang),
    googleGuidesLink(request, lang),
    mapsReviewsLink(request, lang),
    irctcLink(lang),
    redBusLink(request, lang),
    googleMapsRouteLink(request, lang),
  ];
}

export function whatsappShareUrl(summary: string): string {
  return `https://wa.me/?text=${encodeURIComponent(summary)}`;
}
