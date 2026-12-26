import { useMemo, useState } from 'react';
import { Check, Clock, IndianRupee } from 'lucide-react';
import type { TripPlan, TripRequest } from '../../types';
import { MODE_META, routeRoundTripPerPerson } from '../../lib/trip';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { formatDurationRange, formatINR } from '../../lib/format';
import { shortPlace } from '../../lib/links';
import { MODE_ICON } from '../transportIcons';

interface RouteCorridorCanvasProps {
  plan: TripPlan;
  request: TripRequest;
  selectedReachIndex: number;
  ownVehicle: boolean;
  onSelectRoute: (index: number) => void;
}

export function RouteCorridorCanvas({
  plan,
  request,
  selectedReachIndex,
  ownVehicle,
  onSelectRoute,
}: RouteCorridorCanvasProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).corridor;

  // Sort routes from Cheapest (Slow) -> Fastest
  const sorted = useMemo(() => {
    return plan.howToReach
      .map((route, originalIndex) => ({
        route,
        originalIndex,
        fare: routeRoundTripPerPerson(route),
        avgTime: (route.durationMin + route.durationMax) / 2,
      }))
      .sort((a, b) => a.fare - b.fare || b.avgTime - a.avgTime);
  }, [plan.howToReach]);

  const initialPos = Math.max(
    0,
    sorted.findIndex((item) => item.originalIndex === selectedReachIndex),
  );
  const [sliderIdx, setSliderIdx] = useState(initialPos);

  if (sorted.length === 0) return null;

  const safeIdx = Math.min(sliderIdx, sorted.length - 1);
  const active = sorted[safeIdx];
  const progress = sorted.length === 1 ? 0.5 : safeIdx / (sorted.length - 1);
  const Icon = MODE_ICON[active.route.mode];
  const accent = MODE_META[active.route.mode].accent;
  const isSelected = !ownVehicle && active.originalIndex === selectedReachIndex;

  // SVG curved journey coordinate along quadratic bezier (M 40 90 Q 260 arcY 480 90)
  const arcY = 90 - 24 - progress * 44; // higher arc for faster modes
  const markerT = 0.5;
  const markerX = (1 - markerT) ** 2 * 40 + 2 * (1 - markerT) * markerT * 260 + markerT ** 2 * 480;
  const markerY = (1 - markerT) ** 2 * 90 + 2 * (1 - markerT) * markerT * arcY + markerT ** 2 * 90;

  return (
    <section className="card min-w-0 max-w-full overflow-hidden p-4 sm:p-5 print-break-avoid" aria-label={s.title}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ocean uppercase">{s.eyebrow}</p>
          <h3 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">{s.title}</h3>
          <p className="mt-0.5 text-xs text-muted">{s.subtitle}</p>
        </div>
        <span className="chip bg-mist text-ink num">~{plan.distanceKm} km</span>
      </div>

      {/* Animated SVG Corridor Canvas */}
      <div className="mt-4 rounded-2xl border border-line bg-gradient-to-br from-mist/80 via-white to-ocean/[0.04] p-3 sm:p-4">
        <div className="relative">
          <svg viewBox="0 0 520 120" className="h-28 w-full sm:h-32" aria-hidden="true">
            {/* Baseline road */}
            <line x1="40" y1="90" x2="480" y2="90" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 6" />
            {/* Curved active corridor */}
            <path
              d={`M 40 90 Q 260 ${arcY} 480 90`}
              fill="none"
              stroke={accent}
              strokeWidth="4"
              strokeLinecap="round"
              style={{ transition: 'all 320ms ease' }}
            />
            {/* Origin pin */}
            <circle cx="40" cy="90" r="8" fill="#0f4c5c" />
            <circle cx="40" cy="90" r="3.5" fill="#ffffff" />
            {/* Destination pin */}
            <circle cx="480" cy="90" r="8" fill={accent} />
            <circle cx="480" cy="90" r="3.5" fill="#ffffff" />

            {/* Moving center node */}
            <circle
              cx={markerX}
              cy={markerY}
              r="18"
              fill="#ffffff"
              stroke={accent}
              strokeWidth="3"
              style={{ transition: 'all 320ms ease' }}
            />

            {/* Labels */}
            <text x="40" y="112" textAnchor="start" fontSize="11" fontWeight="700" fill="#102a33">
              {shortPlace(request.from).slice(0, 18)}
            </text>
            <text x="480" y="112" textAnchor="end" fontSize="11" fontWeight="700" fill="#102a33">
              {shortPlace(request.to).slice(0, 18)}
            </text>
          </svg>

          {/* HTML Icon overlay positioned smoothly over SVG center */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
            style={{
              left: `${(markerX / 520) * 100}%`,
              top: `${(markerY / 120) * 100}%`,
              color: accent,
            }}
            aria-hidden="true"
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Scrubber Slider */}
        {sorted.length > 1 && (
          <div className="mt-2 px-1">
            <input
              type="range"
              min={0}
              max={sorted.length - 1}
              step={1}
              value={safeIdx}
              onChange={(e) => setSliderIdx(Number(e.target.value))}
              aria-label={s.title}
              className="corridor-range w-full"
            />
            <div className="mt-1.5 flex items-center justify-between text-[0.68rem] font-semibold text-muted">
              <span className="text-emerald-700">{s.cheapSlow}</span>
              <span>{s.balanced}</span>
              <span className="text-coral-dark">{s.fast}</span>
            </div>
          </div>
        )}

        {/* Active preview strip */}
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mist"
              style={{ color: accent }}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[0.65rem] font-bold tracking-wider text-muted uppercase">{t.modes[active.route.mode]}</span>
                {isSelected && <span className="chip bg-ocean text-white">{s.selectedBadge}</span>}
              </div>
              <p className="truncate font-display text-base font-bold text-ink">{active.route.title}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-ink num">
                <Clock className="h-3.5 w-3.5 text-ocean" aria-hidden="true" />
                {formatDurationRange(active.route.durationMin, active.route.durationMax)}
              </span>
              <span className="inline-flex items-center gap-0.5 font-display text-base font-extrabold text-ocean-deep num">
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                {formatINR(active.fare).replace('₹', '')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectRoute(active.originalIndex)}
              disabled={isSelected}
              className={`btn min-h-9 px-3.5 text-xs ${isSelected ? 'btn-ghost text-ocean' : 'btn-ocean'}`}
            >
              {isSelected ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.selectedBadge}
                </>
              ) : (
                s.useBtn
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
