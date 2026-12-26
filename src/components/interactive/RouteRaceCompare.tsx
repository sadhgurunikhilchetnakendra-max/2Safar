import { useMemo, useState } from 'react';
import { Car, ChevronDown, Clock, Gauge, Trophy, Users } from 'lucide-react';
import type { TransportMode, TripPlan, TripRequest } from '../../types';
import { defaultBudgetInputs, ownVehicleCost, routeRoundTripPerPerson } from '../../lib/trip';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { formatDurationRange, formatINR } from '../../lib/format';
import { MODE_ICON } from '../transportIcons';

interface RouteRaceCompareProps {
  plan: TripPlan;
  request: TripRequest;
}

interface RaceEntry {
  id: string;
  label: string;
  mode: TransportMode | 'own';
  roundTripPP: number;
  groupTotal: number;
  durationAvg: number;
  durationText: string;
  comfort: number; // 1..5
}

const COMFORT_SCORE: Record<TransportMode | 'own', number> = {
  auto: 1,
  gov_bus: 2,
  cab_bus: 3,
  private_bus: 3,
  train: 4,
  road: 4,
  own: 5,
  flight: 5,
};

export function RouteRaceCompare({ plan, request }: RouteRaceCompareProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).race;

  const ownCalc = useMemo(() => ownVehicleCost(defaultBudgetInputs(plan, request), request.travelers), [plan, request]);

  const entries: RaceEntry[] = useMemo(() => {
    const list: RaceEntry[] = plan.howToReach.map((route) => {
      const pp = routeRoundTripPerPerson(route);
      return {
        id: route.id,
        label: `${t.modes[route.mode]} — ${route.title}`,
        mode: route.mode,
        roundTripPP: pp,
        groupTotal: pp * request.travelers,
        durationAvg: (route.durationMin + route.durationMax) / 2,
        durationText: formatDurationRange(route.durationMin, route.durationMax),
        comfort: COMFORT_SCORE[route.mode] ?? 3,
      };
    });

    const estRoadHours = Math.max(1, (plan.distanceKm * 1.15) / 50);
    list.push({
      id: '__own_vehicle__',
      label: s.ownVehicleOpt,
      mode: 'own',
      roundTripPP: ownCalc.perPerson,
      groupTotal: ownCalc.total,
      durationAvg: estRoadHours,
      durationText: formatDurationRange(Math.max(1, estRoadHours * 0.9), estRoadHours * 1.15),
      comfort: COMFORT_SCORE.own,
    });
    return list;
  }, [plan, request.travelers, t.modes, s.ownVehicleOpt, ownCalc]);

  const [idA, setIdA] = useState(entries[0]?.id ?? '');
  const [idB, setIdB] = useState(entries[Math.min(1, entries.length - 1)]?.id ?? '');

  if (entries.length < 2) return null;

  const entryA = entries.find((e) => e.id === idA) ?? entries[0];
  const entryB = entries.find((e) => e.id === idB) ?? entries[1];

  const maxFare = Math.max(entryA.roundTripPP, entryB.roundTripPP, 1);
  const maxTime = Math.max(entryA.durationAvg, entryB.durationAvg, 1);

  const cheaperWinner = entryA.roundTripPP === entryB.roundTripPP ? 'tie' : entryA.roundTripPP < entryB.roundTripPP ? 'a' : 'b';
  const fasterWinner = Math.abs(entryA.durationAvg - entryB.durationAvg) < 0.1 ? 'tie' : entryA.durationAvg < entryB.durationAvg ? 'a' : 'b';
  const groupDiff = Math.abs(entryA.groupTotal - entryB.groupTotal);

  // Break-even calculation when comparing Own Vehicle vs a transit option
  const ownSide = entryA.mode === 'own' ? entryA : entryB.mode === 'own' ? entryB : null;
  const transitSide = entryA.mode !== 'own' ? entryA : entryB.mode !== 'own' ? entryB : null;
  const breakEvenN =
    ownSide && transitSide && transitSide.roundTripPP > 0 ? Math.ceil(ownCalc.total / transitSide.roundTripPP) : null;

  const renderIcon = (mode: TransportMode | 'own') => {
    if (mode === 'own') return <Car className="h-4 w-4 text-ocean" aria-hidden="true" />;
    const Icon = MODE_ICON[mode];
    return <Icon className="h-4 w-4 text-ocean" aria-hidden="true" />;
  };

  return (
    <section className="card min-w-0 overflow-hidden p-4 sm:p-5 print-break-avoid" aria-label={s.title}>
      <div className="flex items-start gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
          <Gauge className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ocean uppercase">{s.eyebrow}</p>
          <h3 className="font-display text-lg font-bold text-ink">{s.title}</h3>
          <p className="mt-0.5 text-xs text-muted">{s.subtitle}</p>
        </div>
      </div>

      {/* Two option selectors */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="race-a" className="s-label text-xs">
            {s.optionA}
          </label>
          <div className="relative">
            <select id="race-a" className="field min-h-10 py-2 text-xs font-semibold" value={entryA.id} onChange={(e) => setIdA(e.target.value)}>
              {entries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          </div>
        </div>
        <div>
          <label htmlFor="race-b" className="s-label text-xs">
            {s.optionB}
          </label>
          <div className="relative">
            <select id="race-b" className="field min-h-10 py-2 text-xs font-semibold" value={entryB.id} onChange={(e) => setIdB(e.target.value)}>
              {entries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Head-to-head race cards */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {[
          { entry: entryA, side: 'a' as const },
          { entry: entryB, side: 'b' as const },
        ].map(({ entry, side }) => {
          const isCheaper = cheaperWinner === side;
          const isFaster = fasterWinner === side;
          const farePct = Math.max(8, Math.round((entry.roundTripPP / maxFare) * 100));
          const timePct = Math.max(8, Math.round((entry.durationAvg / maxTime) * 100));

          return (
            <div
              key={`${side}-${entry.id}`}
              className={`rounded-2xl border p-4 transition-all ${
                isCheaper ? 'border-emerald-300 bg-emerald-50/40' : 'border-line bg-mist/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {renderIcon(entry.mode)}
                  <p className="truncate text-sm font-bold text-ink">{entry.label}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1">
                  {isCheaper && (
                    <span className="chip bg-emerald-100 text-emerald-800">
                      <Trophy className="h-3 w-3" aria-hidden="true" />
                      {s.winnerCheaper}
                    </span>
                  )}
                  {isFaster && <span className="chip bg-sky-100 text-sky-800">{s.winnerFaster}</span>}
                </div>
              </div>

              <div className="mt-3 space-y-2.5 text-xs">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-muted">{s.roundTripPP}</span>
                    <span className="font-bold text-ink num">{formatINR(entry.roundTripPP)}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isCheaper ? 'bg-emerald-500' : 'bg-ocean'}`}
                      style={{ width: `${farePct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {s.timeLabel}
                    </span>
                    <span className="font-semibold text-ink num">{entry.durationText}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isFaster ? 'bg-sky-500' : 'bg-slate-400'}`}
                      style={{ width: `${timePct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-line/70 pt-2">
                  <span className="text-muted">
                    {s.comfortLabel}: <strong className="text-ink">{s.comfortLevels[entry.comfort - 1]}</strong>
                  </span>
                  <span className="font-semibold text-ocean-deep num">
                    {s.groupTotal}: {formatINR(entry.groupTotal)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Savings & Break-even summary */}
      <div className="mt-3 space-y-2">
        {groupDiff > 0 && cheaperWinner !== 'tie' && (
          <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900 num">
            {s.savingsNote(formatINR(groupDiff), cheaperWinner === 'a' ? entryA.label : entryB.label)}
          </p>
        )}

        {ownSide && transitSide && breakEvenN !== null && (
          <div className="flex items-start gap-2 rounded-xl border border-ocean/20 bg-ocean/[0.045] px-3.5 py-2.5 text-xs text-ocean-deep">
            <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <span className="font-bold">{s.breakEvenTitle} </span>
              {breakEvenN <= 1
                ? s.breakEvenAlready(t.modes[transitSide.mode as TransportMode] ?? transitSide.label)
                : breakEvenN <= 12
                  ? s.breakEvenText(breakEvenN, t.modes[transitSide.mode as TransportMode] ?? transitSide.label)
                  : s.breakEvenNever(t.modes[transitSide.mode as TransportMode] ?? transitSide.label)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
