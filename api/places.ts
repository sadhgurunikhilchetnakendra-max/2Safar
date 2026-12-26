import type { ServerResponse } from 'node:http';
import { searchPlaces } from '../server/places.js';
import {
  applyRateLimit,
  checkMethod,
  getQueryParam,
  sendJson,
  type ServerlessRequest,
} from '../server/serverless.js';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  if (!checkMethod(req, res, 'GET')) return;
  if (!applyRateLimit(req, res, 'places', 45, 60_000)) return;

  const query = getQueryParam(req, 'q').trim().slice(0, 80);
  if (query.length < 2) {
    sendJson(res, 200, { places: [] });
    return;
  }

  try {
    const places = await searchPlaces(query);
    sendJson(res, 200, { places });
  } catch (error) {
    console.warn('[places] Search failed:', error instanceof Error ? error.message : 'unknown error');
    sendJson(res, 502, {
      places: [],
      error: 'Autocomplete is unavailable right now. Type the place name and continue.',
    });
  }
}
