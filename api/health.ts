import type { ServerResponse } from 'node:http';
import { checkMethod, sendJson, type ServerlessRequest } from '../server/serverless.js';

export default async function handler(req: ServerlessRequest, res: ServerResponse): Promise<void> {
  if (!checkMethod(req, res, 'GET')) return;

  sendJson(res, 200, {
    ok: true,
    service: 'SafarEasy',
    aiConfigured: Boolean((process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim()),
    time: new Date().toISOString(),
  });
}
