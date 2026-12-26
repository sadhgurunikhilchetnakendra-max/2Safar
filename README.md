# SafarEasy

SafarEasy is a calm, mobile-first Indian travel planner. Enter five details and get one clear plan: routes and timings, costs, a day-by-day itinerary, offbeat spots, nearby +1 day options, stay tiers, guides and a final budget builder.

All fares, schedules and tariffs are approximate planning estimates. The app never shows live seat counts, room inventory or invented vlog names.

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- Framer Motion
- Recharts
- Express (`server.ts`) + `@google/genai`

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For a production build:

```bash
npm run build
npm start
```

## Deploy on Vercel

The repository includes Vercel serverless functions (`api/health.ts`, `api/places.ts`, `api/plan.ts`) and `vercel.json`.

- Import the repo in Vercel (it builds the static frontend with `vite build` into `dist/` and deploys `/api/*` as Node.js functions).
- Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) under **Project Settings → Environment Variables**.

## Environment

Set these as project secrets or environment variables. Do not put keys in the repository.

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes for AI plans | Server-side Gemini key. `API_KEY` is also accepted as a fallback name. |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite`. Invalid values are ignored; retired models remap to the default. |
| `PORT` | No | Defaults to `3000`. |

Without an API key, `/api/plan` returns a clear fallback with live quick links instead of a plan. Fares, map links and places autocomplete still work.

## How planning works

1. `POST /api/plan` validates and normalizes the trip request.
2. **Step A:** Gemini with Google Search grounding. JSON is accepted only after it parses. A 5-minute cooldown starts after a quota or permission error.
3. **Step B:** Gemini without search, with JSON output. If the JSON is incomplete, it retries once in ultra-compact mode.
4. **Step C:** If both steps fail, the API returns `usedFallbackLinksOnly: true` with real quick links, a plain-English reason and technical details.

Guides are shown only when live Search Grounding returns real URLs. Otherwise the Vlogs tab shows an "Open fresh results" card.

## Cost rules

The cost engine lives in `src/lib/trip.ts` and is used by both the server (default estimate) and the browser (live choices).

- Transport round trip = sum of one-way per-person cost items × 2 (or one-way fare × 2 when no items).
- Stay per person = average room rate × `ceil(travelers / 2)` ÷ travelers × nights. Nights = `max(1, days - 1)`.
- Food and local travel = daily base × days × style multiplier × tier multiplier.
- Entries = base entry estimate × style multiplier.
- Nearby +1 day = stay + food + local transport + entry (exact sum of its itemized costs).
- Subtotal = transport + stay + food + local travel + entries + nearby days.
- Buffer = exact percentage of subtotal (default 10%). Total per person = subtotal + buffer. Group total = total per person × travelers.
- Own vehicle = `(2 × distance ÷ mileage × fuel price + tolls + parking) ÷ travelers`.

Budget style multipliers: Budget `0.85×`, Balanced `1.0×`, Comfort `1.3×` (applies to food, local travel and entries only).

## API

- `GET /api/health` — health and whether the AI key is configured.
- `GET /api/places?q=...` — live Indian place suggestions from Open-Meteo and Photon, merged and ranked. 24-hour in-memory cache, 45 requests/minute per IP.
- `POST /api/plan` — trip request body `{ from, to, travelers, budgetPerPerson, days, style }`. 15 requests/minute per IP. Successful plans are cached for 15 minutes on the server and in browser `sessionStorage` under keys starting with `safareasy:v5:`.

## Privacy and safety

- All Gemini calls happen on the server. The API key never reaches the browser.
- Error text is redacted before logs or responses.
- API routes always answer with JSON.
- External links are checked for `http` or `https` before rendering.
