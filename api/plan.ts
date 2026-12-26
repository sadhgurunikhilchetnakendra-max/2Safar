import type { ServerResponse } from 'node:http';
import { generatePlan, redactSecrets } from '../server/planService.js';
import {
  applyRateLimit,
  checkMethod,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
} from '../server/serverless.js';
import { sanitizeTripRequest } from '../src/lib/trip.js';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  if (!checkMethod(req, res, 'POST')) return;
  if (!applyRateLimit(req, res, 'plan', 15, 60_000)) return;

  const parsed = await readJsonBody(req, 32 * 1024);
  if (!parsed.ok) {
    sendJson(res, 400, { error: parsed.error });
    return;
  }

  const request = sanitizeTripRequest(parsed.data);
  if (!request) {
    sendJson(res, 400, {
      error: 'Please check the trip details. From and To need at least 2 characters. Travellers: 1–30. Budget: ₹500–₹5,00,000. Days: 1–14.',
    });
    return;
  }

  if (request.from.toLowerCase() === request.to.toLowerCase()) {
    sendJson(res, 400, {
      error: 'Destination must be different from origin.',
    });
    return;
  }

  try {
    const response = await generatePlan(request);
    sendJson(res, 200, response);
  } catch (error) {
    console.error('[plan] Unhandled server error:', redactSecrets(error instanceof Error ? error.message : String(error)));
    sendJson(res, 500, {
      error: 'The planner hit an unexpected server error. Please try again.',
      debugStatus: 'server_error',
    });
  }
}
