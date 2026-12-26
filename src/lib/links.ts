import type { QuickLink, TripRequest } from '../types.js';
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

export function youtubeRecentLink(request: TripRequest): QuickLink {
  const query = `${shortPlace(request.to)} travel vlog from ${shortPlace(request.from)}`;
  return {
    label: 'Recent YouTube vlogs',
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgQIBRAB`,
    note: 'Sorted by latest upload date. No vlog names are invented by SafarEasy.',
    icon: 'youtube',
  };
}

export function googleGuidesLink(request: TripRequest): QuickLink {
  const query = `${shortPlace(request.to)} travel guide from ${shortPlace(request.from)}`;
  return {
    label: 'Google travel guides — past 3 months',
    url: `https://www.google.com/search?q=${encodeURIComponent(query)}&tbs=qdr:m3`,
    note: 'Fresh guides from the last 3 months.',
    icon: 'search',
  };
}

export function mapsReviewsLink(request: TripRequest): QuickLink {
  return {
    label: 'Google Maps reviews',
    url: `https://www.google.com/maps/search/${encodeURIComponent(`${shortPlace(request.to)} traveller reviews`)}`,
    note: 'See recent photos, reviews and opening hours.',
    icon: 'map',
  };
}

export function googleMapsRouteLink(request: TripRequest): QuickLink {
  return {
    label: 'Google Maps route',
    url: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(request.from)}&destination=${encodeURIComponent(request.to)}&travelmode=transit`,
    note: 'Check the current road route, traffic and transit options.',
    icon: 'route',
  };
}

export function redBusLink(request: TripRequest): QuickLink {
  return {
    label: 'RedBus search',
    url: `https://www.redbus.in/bus-tickets/${slugify(shortPlace(request.from))}-to-${slugify(shortPlace(request.to))}`,
    note: 'Check today’s private and state bus options.',
    icon: 'bus',
  };
}

export function irctcLink(): QuickLink {
  return {
    label: 'IRCTC train search',
    url: 'https://www.irctc.co.in/nget/train-search',
    note: 'Official Indian Railways booking site.',
    icon: 'train',
  };
}

export function ntesLink(): QuickLink {
  return {
    label: 'NTES train status',
    url: 'https://enquiry.indianrail.gov.in/ntes/',
    note: 'Official live train running status and schedules.',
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
export function buildFreshResultLinks(request: TripRequest): QuickLink[] {
  return [
    youtubeRecentLink(request),
    googleGuidesLink(request),
    mapsReviewsLink(request),
    irctcLink(),
    redBusLink(request),
    googleMapsRouteLink(request),
    ntesLink(),
  ];
}

/** Pre-filled links shown when the AI plan cannot be created. */
export function buildFallbackLinks(request: TripRequest): QuickLink[] {
  return [
    { ...youtubeRecentLink(request), note: 'Open recent videos sorted by upload date.' },
    { ...googleGuidesLink(request), note: 'Open travel guides from the past 3 months.' },
    { ...mapsReviewsLink(request), note: 'Check live reviews and opening hours.' },
    { ...irctcLink(), note: 'Verify trains, seats and fares on IRCTC.' },
    { ...redBusLink(request), note: 'Verify buses, seats and fares on RedBus.' },
    { ...googleMapsRouteLink(request), note: 'Check the live route and travel time.' },
  ];
}

export function whatsappShareUrl(summary: string): string {
  return `https://wa.me/?text=${encodeURIComponent(summary)}`;
}
