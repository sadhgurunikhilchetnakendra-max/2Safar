import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ServerlessRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

const rateBuckets = new Map<string, Map<string, { count: number; resetAt: number }>>();

export function setApiHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  setApiHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function checkMethod(req: ServerlessRequest, res: ServerResponse, allowed: string): boolean {
  if ((req.method ?? '').toUpperCase() === allowed) return true;
  res.setHeader('Allow', allowed);
  sendJson(res, 405, { error: `Method not allowed. Use ${allowed}.` });
  return false;
}

export function getQueryParam(req: ServerlessRequest, name: string): string {
  const queryVal = req.query?.[name];
  if (typeof queryVal === 'string') return queryVal;
  if (Array.isArray(queryVal) && typeof queryVal[0] === 'string') return queryVal[0];

  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    return url.searchParams.get(name) ?? '';
  } catch {
    return '';
  }
}

function getClientIp(req: ServerlessRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (raw) {
    const first = raw.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function applyRateLimit(
  req: ServerlessRequest,
  res: ServerResponse,
  bucketName: string,
  limit: number,
  windowMs: number,
): boolean {
  let clients = rateBuckets.get(bucketName);
  if (!clients) {
    clients = new Map();
    rateBuckets.set(bucketName, clients);
  }

  const now = Date.now();
  const key = getClientIp(req);
  let entry = clients.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    clients.set(key, entry);
  }
  entry.count += 1;

  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - entry.count)));

  if (entry.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    sendJson(res, 429, { error: `Too many requests. Please wait ${retryAfter} seconds and try again.` });
    return false;
  }

  if (clients.size > 2000) {
    for (const [clientKey, value] of clients) {
      if (value.resetAt <= now) clients.delete(clientKey);
    }
  }
  return true;
}

export type BodyParseResult =
  | { ok: true; data: unknown }
  | { ok: false; error: string };

export async function readJsonBody(req: ServerlessRequest, maxBytes = 32 * 1024): Promise<BodyParseResult> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        return { ok: false, error: 'The request body is too large.' };
      }
      try {
        return { ok: true, data: req.body ? JSON.parse(req.body) : null };
      } catch {
        return { ok: false, error: 'The request body is not valid JSON.' };
      }
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.byteLength > maxBytes) {
        return { ok: false, error: 'The request body is too large.' };
      }
      try {
        const text = req.body.toString('utf8');
        return { ok: true, data: text ? JSON.parse(text) : null };
      } catch {
        return { ok: false, error: 'The request body is not valid JSON.' };
      }
    }
    return { ok: true, data: req.body };
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const finish = (result: BodyParseResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.byteLength;
      if (total > maxBytes) {
        finish({ ok: false, error: 'The request body is too large.' });
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      const text = Buffer.concat(chunks).toString('utf8');
      try {
        finish({ ok: true, data: text ? JSON.parse(text) : null });
      } catch {
        finish({ ok: false, error: 'The request body is not valid JSON.' });
      }
    });

    req.on('error', () => {
      finish({ ok: false, error: 'The request body could not be read.' });
    });
  });
}
