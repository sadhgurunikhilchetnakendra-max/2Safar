import { useState } from 'react';
import { Check, Clock, Moon, Route, Sun } from 'lucide-react';
import type { RouteOption, TransportMode, TripPlan, TripRequest } from '../../types';
import { MODE_META, routeBestTags, routeOneWayPerPerson, routeRoundTripPerPerson } from '../../lib/trip';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatDurationRange, formatINR } from '../../lib/format';
import { MODE_ICON } from '../transportIcons';
import { Notice, SectionHeading } from '../ui';
import { RouteCorridorCanvas } from '../interactive/RouteCorridorCanvas';
import { RouteRaceCompare } from '../interactive/RouteRaceCompare';

interface RoutesTabProps {
  plan: TripPlan;
  request: TripRequest;
  selectedReachIndex: number;
  ownVehicle: boolean;
  onSelectRoute: (index: number) => void;
}

type ModeFilter = 'all' | TransportMode;

function RouteCard({
  route,
  selected,
  isFastest,
  isBestValue,
  onSelect,
}: {
  route: RouteOption;
  selected: boolean;
  isFastest: boolean;
  isBestValue: boolean;
  onSelect: () => void;
}) {
  const { t } = useLanguage();
  const Icon = MODE_ICON[route.mode];
  const meta = MODE_META[route.mode];
  const oneWay = routeOneWayPerPerson(route);
  const roundTrip = routeRoundTripPerPerson(route);

  return (
    <article
      className={`card overflow-hidden transition-shadow print-break-avoid ${
        selected ? 'border-ocean/60 ring-2 ring-ocean/15' : ''
      }`}
      aria-label={`${t.modes[route.mode]}: ${route.title}`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mist"
              style={{ color: meta.accent }}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[0.68rem] font-bold tracking-[0.08em] text-muted uppercase">{t.modes[route.mode]}</span>
                {isFastest && <span className="chip bg-sky-50 text-sky-700">{t.cost.fastest}</span>}
                {isBestValue && <span className="chip bg-emerald-50 text-emerald-700">{t.cost.bestValue}</span>}
                {selected && <span className="chip bg-ocean text-white">{t.routes.inYourBudget}</span>}
              </div>
              <h3 className="mt-1 font-display text-xl leading-snug font-bold text-ink">{route.title}</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{route.summary}</p>
            </div>
          </div>

          <div className="w-full rounded-2xl border border-line bg-mist/60 px-3.5 py-2.5 sm:w-auto sm:min-w-[11.5rem]">
            <p className="text-[0.62rem] font-bold tracking-[0.08em] text-muted uppercase">{t.routes.travelTimeApprox}</p>
            <p className="mt-0.5 flex items-center gap-1.5 font-display text-base leading-snug font-extrabold text-ocean-deep num">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              {formatDurationRange(route.durationMin, route.durationMax)}
            </p>
            <p className="mt-1 text-[0.7rem] leading-relaxed text-muted">{route.frequency}</p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink">{t.routes.whyThisTime}</span> {route.whyTime}
        </p>

        {/* Corridor stepper */}
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-[0.65rem] font-bold tracking-[0.08em] text-muted uppercase">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            {t.routes.corridor}
          </p>
          <div className="no-scrollbar mt-2 overflow-x-auto pb-1">
            <ol className="flex min-w-max items-center gap-1.5">
              {route.corridor.map((stop, index) => {
                const isFirst = index === 0;
                const isLast = index === route.corridor.length - 1;
                return (
                  <li key={`${stop}-${index}`} className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex max-w-[13.5rem] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        isFirst || isLast
                          ? 'border-ocean/25 bg-ocean/[0.06] text-ocean-deep'
                          : 'border-line bg-white text-muted'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${isFirst || isLast ? 'bg-ocean' : 'bg-slate-300'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{stop}</span>
                    </span>
                    {!isLast && <span className="w-5 border-t-2 border-dotted border-line sm:w-8" aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Departure slots */}
          <div className="rounded-2xl border border-line bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-ink">{t.routes.departureWindowsFrom} {route.corridor[0]}</h4>
              <span className="text-[0.65rem] font-semibold text-muted">{t.routes.approxTimes}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">{route.departureWindow}</p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-[0.68rem] font-bold tracking-wide text-amber-700 uppercase">
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.periods.Morning}
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {route.morning.map((slot, index) => (
                    <li key={`${slot.depart}-${index}`} className="flex items-center gap-2 rounded-xl bg-amber-50/60 px-3 py-2 text-sm font-semibold text-ink">
                      <span className="num">{slot.depart}</span>
                      <span className="text-muted" aria-hidden="true">
                        →
                      </span>
                      <span className="num text-muted">{slot.arrive}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[0.68rem] font-bold tracking-wide text-indigo-700 uppercase">
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.periods.Evening}
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {route.evening.map((slot, index) => (
                    <li key={`${slot.depart}-${index}`} className="flex items-center gap-2 rounded-xl bg-indigo-50/60 px-3 py-2 text-sm font-semibold text-ink">
                      <span className="num">{slot.depart}</span>
                      <span className="text-muted" aria-hidden="true">
                        →
                      </span>
                      <span className="num text-muted">{slot.arrive}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs leading-relaxed text-muted">
              <p>
                <span className="font-semibold text-ink">{t.routes.arrivalNote}</span> {route.arrivalNote}
              </p>
              <p className="rounded-xl bg-ocean/[0.045] px-3 py-2 text-ocean-deep">
                <span className="font-semibold">{t.routes.afterArrive}</span> {route.arrivalTip}
              </p>
            </div>
          </div>

          {/* Cost breakdown */}
          <div className="rounded-2xl border border-ocean/15 bg-gradient-to-br from-ocean/[0.055] to-white p-3.5">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-bold text-ink">{t.routes.fareBreakdown}</h4>
              <span className="chip bg-white text-muted">{t.approx}</span>
            </div>
            <p className="mt-0.5 text-[0.68rem] text-muted">{t.routes.perPersonOneWayRound}</p>

            <ul className="mt-3 space-y-1.5 text-xs">
              {route.costItems.length > 0 ? (
                route.costItems.map((item, index) => (
                  <li key={`${item.label}-${index}`} className="flex items-start justify-between gap-3">
                    <span className="leading-relaxed text-muted">{item.label}</span>
                    <span className="shrink-0 font-semibold text-ink num">{formatINR(item.amount)}</span>
                  </li>
                ))
              ) : (
                <li className="flex items-start justify-between gap-3">
                  <span className="leading-relaxed text-muted">{t.cost.approxOneWayFare}</span>
                  <span className="shrink-0 font-semibold text-ink num">{formatINR(oneWay)}</span>
                </li>
              )}
            </ul>

            <div className="mt-3 space-y-1.5 border-t border-ocean/15 pt-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">{t.routes.oneWayTotal}</span>
                <span className="font-semibold text-ink num">{formatINR(oneWay)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-ocean px-3 py-2 text-white">
                <span className="text-xs font-semibold">{t.routes.roundTripX2}</span>
                <span className="font-display text-lg font-extrabold num">{formatINR(roundTrip)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-line bg-mist/45 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-[0.7rem] leading-relaxed text-muted">{t.routes.footerNote}</p>
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className={`btn min-h-10 shrink-0 self-start px-4 text-xs sm:self-auto ${selected ? 'btn-ghost border-ocean/30 text-ocean' : 'btn-ghost'}`}
        >
          {selected ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              {t.routes.selectedInCost}
            </>
          ) : (
            t.routes.useThisRoute
          )}
        </button>
      </div>
    </article>
  );
}

export function RoutesTab({ plan, request, selectedReachIndex, ownVehicle, onSelectRoute }: RoutesTabProps) {
  const { t } = useLanguage();
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const routes = plan.howToReach;
  const modes = Array.from(new Set(routes.map((route) => route.mode)));
  const activeFilter: ModeFilter = modeFilter === 'all' || modes.includes(modeFilter) ? modeFilter : 'all';
  const visibleRoutes = routes
    .map((route, index) => ({ route, index }))
    .filter((item) => activeFilter === 'all' || item.route.mode === activeFilter);
  const { fastestId, bestValueId } = routeBestTags(routes);

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow={t.routes.eyebrow} title={t.routes.title} subtitle={t.routes.subtitle(request.from, request.to)} />

      <RouteCorridorCanvas
        plan={plan}
        request={request}
        selectedReachIndex={selectedReachIndex}
        ownVehicle={ownVehicle}
        onSelectRoute={onSelectRoute}
      />

      <RouteRaceCompare plan={plan} request={request} />

      {/* Mode filters */}
      <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-1" role="group" aria-label={t.routes.eyebrow}>
        <div className="flex w-max gap-2">
          <button
            type="button"
            aria-pressed={activeFilter === 'all'}
            onClick={() => setModeFilter('all')}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeFilter === 'all' ? 'border-ocean bg-ocean text-white' : 'border-line bg-white text-ink hover:border-ocean/35'
            }`}
          >
            {t.routes.all} <span className="num opacity-75">({routes.length})</span>
          </button>
          {modes.map((mode) => {
            const Icon = MODE_ICON[mode];
            const count = routes.filter((route) => route.mode === mode).length;
            const active = activeFilter === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setModeFilter(mode)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active ? 'border-ocean bg-ocean text-white' : 'border-line bg-white text-ink hover:border-ocean/35'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.modes[mode]} <span className="num opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeFilter !== 'all' && (
        <p className="text-xs leading-relaxed text-muted" aria-live="polite">
          {t.routes.filterNote(t.modes[activeFilter])}
        </p>
      )}

      <div className="space-y-4">
        {visibleRoutes.map(({ route, index }) => (
          <RouteCard
            key={route.id}
            route={route}
            selected={!ownVehicle && Boolean(plan.howToReach[index]) && selectedReachIndex === index}
            isFastest={fastestId === route.id}
            isBestValue={bestValueId === route.id}
            onSelect={() => onSelectRoute(index)}
          />
        ))}
      </div>

      <Notice tone="muted">{t.routes.notice}</Notice>
    </div>
  );
}
