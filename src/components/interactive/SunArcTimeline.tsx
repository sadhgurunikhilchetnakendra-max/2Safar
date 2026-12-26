import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  Lightbulb,
  Plus,
  RotateCcw,
  Sun,
  Sunset,
  Sunrise,
  Trash2,
  Utensils,
} from 'lucide-react';
import type { BudgetInputs, DayStop, TripPlan, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { formatINR } from '../../lib/format';
import { buildTripKey, extensionPerPerson } from '../../lib/trip';
import {
  buildInitialItineraryState,
  loadJsonStorage,
  saveJsonStorage,
  type ItineraryState,
} from '../../lib/tripExtras';

interface SunArcTimelineProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
}

const PERIOD_BADGE: Record<DayStop['period'], string> = {
  Morning: 'border-amber-200 bg-amber-50/90 text-amber-900',
  Afternoon: 'border-sky-200 bg-sky-50/90 text-sky-900',
  Evening: 'border-indigo-200 bg-indigo-50/90 text-indigo-900',
};

const PERIOD_ICON: Record<DayStop['period'], typeof Sunrise> = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
};

export function SunArcTimeline({ plan, request, inputs, setInputs }: SunArcTimelineProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).timeline;
  const storageKey = `${buildTripKey(request)}:itinerary`;

  const [state, setState] = useState<ItineraryState>(() =>
    loadJsonStorage<ItineraryState>(storageKey, buildInitialItineraryState(plan)),
  );
  const [dragItem, setDragItem] = useState<{ dayIdx: number; stopIdx: number } | null>(null);

  useEffect(() => {
    saveJsonStorage(storageKey, state);
  }, [storageKey, state]);

  const totalStops = state.order.reduce((sum, day) => sum + day.stops.length, 0);
  const visitedCount = state.order.reduce(
    (sum, day) => sum + day.stops.filter((st) => state.visitedIds.includes(st.id)).length,
    0,
  );

  const toggleVisited = (id: string) => {
    setState((prev) => ({
      ...prev,
      visitedIds: prev.visitedIds.includes(id)
        ? prev.visitedIds.filter((item) => item !== id)
        : [...prev.visitedIds, id],
    }));
  };

  const moveStop = (fromDay: number, fromStop: number, toDay: number, toStop: number) => {
    if (fromDay === toDay && fromStop === toStop) return;
    setState((prev) => {
      const order = prev.order.map((d) => ({ ...d, stops: [...d.stops] }));
      const sourceDay = order[fromDay];
      const targetDay = order[toDay];
      if (!sourceDay || !targetDay) return prev;
      const [moved] = sourceDay.stops.splice(fromStop, 1);
      if (!moved) return prev;
      const safeToStop = Math.max(0, Math.min(targetDay.stops.length, toStop));
      targetDay.stops.splice(safeToStop, 0, moved);
      return { ...prev, order };
    });
  };

  const resetOrder = () => {
    setState(buildInitialItineraryState(plan));
  };

  const toggleNearbySnap = (id: string) => {
    setInputs((prev) => ({
      ...prev,
      selectedNearbyIds: prev.selectedNearbyIds.includes(id)
        ? prev.selectedNearbyIds.filter((item) => item !== id)
        : [...prev.selectedNearbyIds, id],
    }));
  };

  const snappedPlaces = plan.nearbyPlaces.filter((p) => inputs.selectedNearbyIds.includes(p.id));
  const availablePlaces = plan.nearbyPlaces.filter((p) => !inputs.selectedNearbyIds.includes(p.id));

  return (
    <div className="space-y-5">
      {/* Progress & controls strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="chip bg-ocean/10 text-ocean num">{s.visitedCount(visitedCount, totalStops)}</span>
          <span className="text-muted">{s.dragHint}</span>
        </div>
        <button type="button" onClick={resetOrder} className="btn btn-ghost min-h-9 px-3 text-xs">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {s.resetOrder}
        </button>
      </div>

      {/* Days */}
      <div className="relative space-y-5">
        {state.order.map((dayBucket, dayIdx) => {
          const meta = plan.itinerary[dayIdx];
          return (
            <article
              key={dayBucket.day}
              className="card p-4 print-break-avoid sm:p-5"
              onDragOver={(e) => {
                if (dragItem) e.preventDefault();
              }}
              onDrop={(e) => {
                if (!dragItem) return;
                e.preventDefault();
                if (dayBucket.stops.length === 0) {
                  moveStop(dragItem.dayIdx, dragItem.stopIdx, dayIdx, 0);
                }
                setDragItem(null);
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-ocean text-sm font-extrabold text-white num">
                  {dayBucket.day}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip bg-ocean/10 text-ocean">
                      {t.itinerary.dayPrefix} {dayBucket.day}
                    </span>
                    <h3 className="font-display text-lg font-bold text-ink sm:text-xl">{meta?.title ?? `${t.itinerary.dayPrefix} ${dayBucket.day}`}</h3>
                  </div>
                  {meta?.theme && <p className="mt-0.5 text-xs text-muted">{meta.theme}</p>}
                </div>
              </div>

              {meta && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <p className="flex items-start gap-2 rounded-xl border border-line bg-mist/55 px-3 py-2 text-xs text-muted">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
                    <span>
                      <strong className="text-ink">{t.itinerary.pacing} </strong>
                      {meta.pacing}
                    </span>
                  </p>
                  <p className="flex items-start gap-2 rounded-xl border border-line bg-mist/55 px-3 py-2 text-xs text-muted">
                    <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                    <span>
                      <strong className="text-ink">{t.itinerary.mealHint} </strong>
                      {meta.mealHint}
                    </span>
                  </p>
                </div>
              )}

              {/* Horizontal Sun-Arc visual indicator */}
              <div className="mt-4 rounded-2xl border border-line/70 bg-gradient-to-r from-amber-50/70 via-sky-50/60 to-indigo-50/70 px-3 pt-2 pb-1">
                <div className="flex items-center justify-between text-[0.65rem] font-bold text-muted">
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.periods.Morning}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-700">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.periods.Afternoon}
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-700">
                    <Sunset className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.periods.Evening}
                  </span>
                </div>
                <svg viewBox="0 0 400 32" className="mt-0.5 h-7 w-full" aria-hidden="true">
                  <path d="M 16 28 Q 200 -6 384 28" fill="none" stroke="rgba(15,76,92,0.22)" strokeWidth="2.5" strokeDasharray="5 5" />
                  <circle cx="16" cy="28" r="5" fill="#d97706" />
                  <circle cx="200" cy="11" r="6" fill="#0284c7" />
                  <circle cx="384" cy="28" r="5" fill="#4f46e5" />
                </svg>
              </div>

              {/* Horizontal scrollable cards on desktop, vertical stack on small mobile */}
              <ol className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {dayBucket.stops.map((stop, stopIdx) => {
                  const visited = state.visitedIds.includes(stop.id);
                  const PeriodIcon = PERIOD_ICON[stop.period];
                  const isDragging = dragItem?.dayIdx === dayIdx && dragItem?.stopIdx === stopIdx;
                  return (
                    <li
                      key={stop.id}
                      draggable
                      onDragStart={() => setDragItem({ dayIdx, stopIdx })}
                      onDragEnd={() => setDragItem(null)}
                      onDragOver={(e) => {
                        if (dragItem) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (dragItem) moveStop(dragItem.dayIdx, dragItem.stopIdx, dayIdx, stopIdx);
                        setDragItem(null);
                      }}
                      className={`group flex flex-col rounded-2xl border p-3.5 transition-all ${PERIOD_BADGE[stop.period]} ${
                        visited ? 'opacity-75 ring-1 ring-emerald-400/50' : ''
                      } ${isDragging ? 'scale-[0.98] opacity-50' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted/70" aria-hidden="true" />
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[0.66rem] font-bold">
                            <PeriodIcon className="h-3 w-3" aria-hidden="true" />
                            {t.periods[stop.period]}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleVisited(stop.id)}
                          aria-pressed={visited}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.66rem] font-bold transition-colors ${
                            visited
                              ? 'bg-emerald-600 text-white'
                              : 'border border-line bg-white/85 text-muted hover:border-emerald-400 hover:text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          {visited ? s.visited : s.markVisited}
                        </button>
                      </div>

                      <h4 className={`mt-2.5 font-display text-[0.98rem] leading-snug font-bold text-ink ${visited ? 'line-through' : ''}`}>
                        {stop.name}
                      </h4>
                      <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-700">{stop.why}</p>
                      <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-white/75 px-2.5 py-2 text-[0.7rem] leading-relaxed text-muted">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                        <span>{stop.tip}</span>
                      </p>

                      {/* Accessible reorder & move controls for touch/keyboard */}
                      <div className="no-print mt-2.5 flex flex-wrap items-center gap-1 border-t border-black/5 pt-2">
                        <button
                          type="button"
                          disabled={stopIdx === 0}
                          onClick={() => moveStop(dayIdx, stopIdx, dayIdx, stopIdx - 1)}
                          aria-label={s.moveUp}
                          className="rounded-lg bg-white/75 p-1.5 text-muted hover:bg-white hover:text-ink disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={stopIdx === dayBucket.stops.length - 1}
                          onClick={() => moveStop(dayIdx, stopIdx, dayIdx, stopIdx + 1)}
                          aria-label={s.moveDown}
                          className="rounded-lg bg-white/75 p-1.5 text-muted hover:bg-white hover:text-ink disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {state.order.length > 1 &&
                          state.order.map((other, otherIdx) =>
                            otherIdx === dayIdx ? null : (
                              <button
                                key={other.day}
                                type="button"
                                onClick={() => moveStop(dayIdx, stopIdx, otherIdx, other.stops.length)}
                                className="rounded-lg bg-white/75 px-2 py-1 text-[0.62rem] font-bold text-muted hover:bg-white hover:text-ocean"
                              >
                                → {s.moveToDay(other.day)}
                              </button>
                            ),
                          )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </article>
          );
        })}

        {/* Snapped +1 Day cards directly in the timeline */}
        {snappedPlaces.map((place, idx) => (
          <article key={place.id} className="card border-coral/40 bg-gradient-to-br from-coral/[0.04] to-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-coral text-xs font-extrabold text-white num">
                  +{idx + 1}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="chip bg-coral/15 text-coral-dark">{s.dayAddedBadge}</span>
                    <span className="text-xs font-semibold text-muted num">~{place.distanceKm} km</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-ink">{place.name}</h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-extrabold text-ocean-deep num">+{formatINR(extensionPerPerson(place))}</span>
                <button
                  type="button"
                  onClick={() => toggleNearbySnap(place.id)}
                  className="btn btn-ghost min-h-8 px-2.5 text-xs text-over hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.removeSnap}
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">{place.why}</p>
          </article>
        ))}
      </div>

      {/* Snap tray for unselected nearby excursions */}
      {availablePlaces.length > 0 && (
        <section className="no-print card border-dashed border-ocean/30 bg-ocean/[0.03] p-4 sm:p-5">
          <h3 className="font-display text-base font-bold text-ink">{s.snapTitle}</h3>
          <p className="mt-0.5 text-xs text-muted">{s.snapSubtitle}</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {availablePlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => toggleNearbySnap(place.id)}
                className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white px-3.5 py-3 text-left transition-all hover:border-ocean/45 hover:shadow-xs"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{place.name}</p>
                  <p className="text-[0.7rem] text-muted num">
                    ~{place.distanceKm} km · +{formatINR(extensionPerPerson(place))}/{t.perPerson}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ocean/10 px-2.5 py-1 text-[0.68rem] font-bold text-ocean">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.dayAddedBadge}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
