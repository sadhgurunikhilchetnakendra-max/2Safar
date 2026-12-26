import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer } from 'node:http';
import path from 'node:path';
import { searchPlaces } from './server/places';
import { generatePlan, redactSecrets } from './server/planService';
import { sanitizeTripRequest } from './src/lib/trip';

// Load local .env if present (never overrides already-set environment variables).
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(path.resolve(process.cwd(), '.env'));
  }
} catch (error) {
  const code = (error as NodeJS.ErrnoException)?.code;
  if (code !== 'ENOENT') {
    console.warn('[env] Could not load .env:', error instanceof Error ? error.message : String(error));
  }
}

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);

/* ----------------------------- Security headers ----------------------------- */
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(express.json({ limit: '32kb' }));

/* ------------------------------ Rate limiting ------------------------------- */
function createRateLimiter(limit: number, windowMs: number) {
  const clients = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
    let entry = clients.get(clientKey);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(clientKey, entry);
    }
    entry.count += 1;

    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - entry.count)));

    if (entry.count > limit) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({ error: `Too many requests. Please wait ${retryAfter} seconds and try again.` });
      return;
    }

    if (clients.size > 2000) {
      for (const [key, value] of clients) {
        if (value.resetAt <= now) clients.delete(key);
      }
    }
    next();
  };
}

const planLimiter = createRateLimiter(15, 60_000);
const placesLimiter = createRateLimiter(45, 60_000);

/* ---------------------------------- Routes ---------------------------------- */

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'SafarEasy',
    aiConfigured: Boolean((process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim()),
    time: new Date().toISOString(),
  });
});

app.get('/api/places', placesLimiter, async (req: Request, res: Response) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
  const query = rawQuery.trim().slice(0, 80);
  if (query.length < 2) {
    res.json({ places: [] });
    return;
  }

  try {
    const places = await searchPlaces(query);
    res.json({ places });
  } catch (error) {
    console.warn('[places] Search failed:', error instanceof Error ? error.message : 'unknown error');
    res.status(502).json({
      places: [],
      error: 'Autocomplete is unavailable right now. Type the place name and continue.',
    });
  }
});

app.post('/api/plan', planLimiter, async (req: Request, res: Response) => {
  const request = sanitizeTripRequest(req.body);
  if (!request) {
    res.status(400).json({
      error: 'Please check the trip details. From and To need at least 2 characters. Travellers: 1–30. Budget: ₹500–₹5,00,000. Days: 1–14.',
    });
    return;
  }
  if (request.from.toLowerCase() === request.to.toLowerCase()) {
    res.status(400).json({
      error: 'Destination must be different from origin.',
    });
    return;
  }

  try {
    const response = await generatePlan(request);
    res.json(response);
  } catch (error) {
    console.error('[plan] Unhandled server error:', redactSecrets(error instanceof Error ? error.message : String(error)));
    res.status(500).json({
      error: 'The planner hit an unexpected server error. Please try again.',
      debugStatus: 'server_error',
    });
  }
});

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (req.path.startsWith('/api')) {
    const isBadJson = Boolean(error && typeof error === 'object' && (error as { type?: string }).type === 'entity.parse.failed');
    const isTooLarge = Boolean(error && typeof error === 'object' && (error as { type?: string }).type === 'entity.too.large');
    res.status(isBadJson || isTooLarge ? 400 : 500).json({
      error: isBadJson
        ? 'The request body is not valid JSON.'
        : isTooLarge
          ? 'The request body is too large.'
          : 'The server could not complete this request.',
    });
    return;
  }
  next(error);
});

/* ------------------------------- Frontend ----------------------------------- */

const httpServer = createServer(app);

if (isProduction) {
  const distPath = path.resolve(process.cwd(), 'dist');
  app.use('/assets', express.static(path.join(distPath, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(distPath, { index: false, maxAge: '1h' }));
  app.get(/^(?!\/api(?:\/|$)).*/, (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      ws: { server: httpServer },
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`SafarEasy is running on http://localhost:${port} (${isProduction ? 'production' : 'development'})`);
});
