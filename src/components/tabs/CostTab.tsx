import type { Dispatch, SetStateAction } from 'react';
import { ArrowUpRight, Check, Clock, Fuel } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { BudgetBreakdown, BudgetInputs, BudgetStatus, TripPlan, TripRequest } from '../../types';
import { BUDGET_STYLES, FOOD_TIERS, MODE_META, averageRoomRate, ownVehicleCost, routeBestTags, routeRoundTripPerPerson } from '../../lib/trip';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatDurationRange, formatINR } from '../../lib/format';
import { MODE_ICON } from '../transportIcons';
import { Notice, SectionHeading, StatusPill } from '../ui';

interface CostTabProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
  budget: BudgetBreakdown;
  status: BudgetStatus;
  onJumpToRoutes: () => void;
}

export function CostTab({ plan, request, inputs, setInputs, budget, status, onJumpToRoutes }: CostTabProps) {
  const { t } = useLanguage();
  const routes = plan.howToReach;
  const safeRouteIndex = Math.min(Math.max(0, inputs.selectedReachIndex), Math.max(0, routes.length - 1));
  const selectedRoute = routes[safeRouteIndex];
  const safeTierIndex = Math.min(Math.max(0, inputs.selectedTierIndex), Math.max(0, plan.stayTiers.length - 1));
  const selectedTier = plan.stayTiers[safeTierIndex];
  const ownVehicleEstimate = ownVehicleCost(inputs, request.travelers);
  const foodMeta = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const foodLabel = t.foodTiers[inputs.foodTier]?.label ?? foodMeta.label;
  const { fastestId, bestValueId } = routeBestTags(routes);

  const reachSelectValue = inputs.ownVehicle ? 'own' : String(safeRouteIndex);
  const staySelectValue = inputs.noStay ? 'none' : String(safeTierIndex);

  const differenceText =
    status.difference === 0
      ? t.cost.onTarget
      : status.difference < 0
        ? t.cost.underTarget(formatINR(Math.abs(status.difference)))
        : t.cost.overTarget(formatINR(status.difference));

  const transportBasis = inputs.ownVehicle
    ? `${formatINR(budget.ownVehicleFuelCost)} + ${formatINR(inputs.ownVehicleConfig.tolls)} + ${formatINR(inputs.ownVehicleConfig.parking)} = ${formatINR(budget.ownVehicleTotal)} ÷ ${request.travelers}`
    : selectedRoute
      ? `${
          selectedRoute.costItems.length > 0
            ? selectedRoute.costItems.map((item) => `${item.label} ${formatINR(item.amount)}`).join(' + ')
            : t.cost.approxOneWayFare
        } × 2`
      : t.cost.noRouteSelected;

  const stayBasis =
    inputs.noStay || !selectedTier
      ? t.cost.noStaySelected
      : `${formatINR(averageRoomRate(selectedTier))} × ${budget.rooms} ÷ ${request.travelers} × ${budget.nights}`;

  const timingRoute = selectedRoute;

  return (
    <div className="space-y-5">
      <SectionHeading eyebrow={t.cost.eyebrow} title={t.cost.title} subtitle={t.cost.subtitle} />

      {/* Synchronized selectors */}
      <section className="card p-4 sm:p-5" aria-label={t.cost.eyebrow}>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="cost-style" className="s-label">
              {t.cost.budgetOption}
            </label>
            <select
              id="cost-style"
              className="field"
              value={inputs.selectedBudgetStyle}
              onChange={(event) => {
                const value = event.target.value as BudgetInputs['selectedBudgetStyle'];
                setInputs((previous) => ({ ...previous, selectedBudgetStyle: value }));
              }}
            >
              {BUDGET_STYLES.map((style) => (
                <option key={style} value={style}>
                  {t.styles[style]} ({style === 'Budget' ? '0.85×' : style === 'Balanced' ? '1.0×' : '1.3×'} {t.cost.styleScaleHint})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cost-route" className="s-label">
              {t.cost.transportMethod}
            </label>
            <select
              id="cost-route"
              className="field"
              value={reachSelectValue}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'own') {
                  setInputs((previous) => ({ ...previous, ownVehicle: true }));
                } else {
                  setInputs((previous) => ({ ...previous, ownVehicle: false, selectedReachIndex: Number(value) }));
                }
              }}
            >
              {routes.map((route, index) => (
                <option key={route.id} value={String(index)}>
                  {t.modes[route.mode]} — {formatINR(routeRoundTripPerPerson(route))} {t.cost.roundTrip}
                </option>
              ))}
              <option value="own">{t.cost.ownVehicleOption} — {formatINR(ownVehicleEstimate.perPerson)} {t.cost.roundTrip}</option>
            </select>
          </div>

          <div>
            <label htmlFor="cost-stay" className="s-label">
              {t.cost.stayOption}
            </label>
            <select
              id="cost-stay"
              className="field"
              value={staySelectValue}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'none') {
                  setInputs((previous) => ({ ...previous, noStay: true }));
                } else {
                  setInputs((previous) => ({ ...previous, noStay: false, selectedTierIndex: Number(value) }));
                }
              }}
            >
              {plan.stayTiers.map((tier, index) => (
                <option key={tier.id} value={String(index)}>
                  {t.stayNames[tier.name] ?? tier.name} — {formatINR(averageRoomRate(tier))}/{t.cost.perRoomNight}
                </option>
              ))}
              <option value="none">{t.cost.noStayOption}</option>
            </select>
          </div>
        </div>
        <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">{t.cost.selectorNote}</p>
      </section>

      {/* Estimate summary */}
      <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label={t.cost.estimatedPerPerson}>
        <div>
          <p className="text-[0.68rem] font-bold tracking-[0.12em] text-muted uppercase">{t.cost.estimatedPerPerson}</p>
          <p className="mt-1 font-display text-3xl leading-none font-extrabold text-ocean-deep num sm:text-4xl">
            {formatINR(budget.totalPerPerson)}
          </p>
          <p className="mt-2 text-sm text-muted num">
            {t.cost.groupTotalFor} ({request.travelers}): <span className="font-semibold text-ink">{formatINR(budget.groupTotal)}</span>
          </p>
        </div>
        <div className="sm:text-right">
          <StatusPill status={status} />
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {t.cost.targetLabel} {formatINR(request.budgetPerPerson)}/{t.perPerson}. {differenceText}
          </p>
          <p className="mt-1 text-[0.7rem] text-muted num">
            {budget.totalDays} {budget.totalDays === 1 ? t.form.dayOne : t.form.dayMany}
            {budget.extensionDays > 0 ? ` (${budget.baseDays} + ${budget.extensionDays})` : ''} · {t.styles[inputs.selectedBudgetStyle]} {t.cost.styleSuffix}
          </p>
        </div>
      </section>

      {/* Transport comparison */}
      <section aria-label={t.cost.compareTransport}>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{t.cost.compareTransport}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.cost.compareSubtitle}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {routes.map((route, index) => {
            const selected = !inputs.ownVehicle && safeRouteIndex === index;
            const Icon = MODE_ICON[route.mode];
            const meta = MODE_META[route.mode];
            return (
              <button
                key={route.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setInputs((previous) => ({ ...previous, ownVehicle: false, selectedReachIndex: index }))}
                className={`relative flex h-full flex-col rounded-2xl border p-4 text-left transition-all ${
                  selected
                    ? 'border-ocean bg-ocean/[0.045] shadow-[0_14px_32px_-24px_rgba(11,110,117,0.8)] ring-2 ring-ocean/15'
                    : 'border-line bg-white hover:border-ocean/35 hover:bg-mist/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mist text-ocean" style={{ color: meta.accent }} aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.66rem] font-bold tracking-[0.08em] text-muted uppercase">{t.modes[route.mode]}</span>
                      <span className="mt-0.5 line-clamp-1 block text-sm font-bold text-ink">{route.title}</span>
                    </span>
                  </span>
                  {selected && (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ocean text-white" aria-label={t.selected}>
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {fastestId === route.id && <span className="chip bg-sky-50 text-sky-700">{t.cost.fastest}</span>}
                  {bestValueId === route.id && <span className="chip bg-emerald-50 text-emerald-700">{t.cost.bestValue}</span>}
                  <span className="chip bg-mist text-muted">{formatDurationRange(route.durationMin, route.durationMax)}</span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-3 border-t border-line/80 pt-3">
                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-wide text-muted uppercase">{t.cost.roundTrip}</p>
                    <p className="font-display text-xl leading-tight font-extrabold text-ocean-deep num">{formatINR(routeRoundTripPerPerson(route))}</p>
                    <p className="text-[0.68rem] text-muted num">{t.cost.oneWayPerPerson} {formatINR(route.oneWayFarePerPerson)} / {t.perPerson}</p>
                  </div>
                  <span className="text-[0.65rem] font-semibold text-muted">{t.approx}</span>
                </div>
              </button>
            );
          })}
        </div>
        {inputs.ownVehicle && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-ocean/20 bg-ocean/[0.045] px-3.5 py-3 text-xs leading-relaxed text-ocean-deep">
            <Fuel className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.cost.ownVehicleBanner(formatINR(budget.transportPerPerson))}</span>
          </div>
        )}
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
        {/* Donut chart */}
        <section className="card p-4 sm:p-5 print-break-avoid" aria-label={t.cost.whereMoneyGoes}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">{t.cost.whereMoneyGoes}</h3>
              <p className="mt-0.5 text-xs text-muted">{t.cost.perPersonWithBuffer(inputs.bufferPercent)}</p>
            </div>
            <span className="chip bg-mist text-muted">{t.approx}</span>
          </div>

          <div className="relative mx-auto mt-2 h-52 w-full max-w-[16rem]">
            {budget.categories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budget.categories}
                    dataKey="value"
                    nameKey="label"
                    innerRadius="64%"
                    outerRadius="90%"
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {budget.categories.map((category) => (
                      <Cell key={category.key} fill={category.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatINR(Number(value))}
                    contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12, boxShadow: '0 12px 24px -16px rgba(15,76,92,.4)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-32 w-32 rounded-full border-[1.4rem] border-line" aria-hidden="true" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[0.62rem] font-bold tracking-[0.1em] text-muted uppercase">{t.perPerson}</span>
              <span className="mt-0.5 font-display text-2xl leading-none font-extrabold text-ocean-deep num">{formatINR(budget.totalPerPerson)}</span>
              <span className="mt-1 text-[0.65rem] text-muted">{t.cost.allInclusive}</span>
            </div>
          </div>

          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {budget.categories.map((category) => {
              const percent = budget.categoryTotal > 0 ? Math.round((category.value / budget.categoryTotal) * 100) : 0;
              const label =
                category.key === 'transport'
                  ? t.cost.rowTransport
                  : category.key === 'stay'
                    ? t.cost.rowStay
                    : category.key === 'food'
                      ? t.cost.rowFood
                      : category.key === 'local'
                        ? t.cost.rowLocal
                        : category.key === 'entries'
                          ? t.cost.rowEntries
                          : category.key === 'extension'
                            ? t.tabs.nearby
                            : `${t.cost.rowBuffer} ${inputs.bufferPercent}%`;
              return (
                <li key={category.key} className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: category.color }} aria-hidden="true" />
                    <span className="truncate text-muted">{label}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink num">
                    {formatINR(category.value)} <span className="font-normal text-muted">· {percent}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {budget.categories.length === 0 && <p className="mt-2 text-center text-xs text-muted">{t.cost.noCosts}</p>}
        </section>

        {/* Receipt table */}
        <section className="card overflow-hidden print-break-avoid" aria-label={t.cost.itemisedTitle}>
          <div className="flex items-start justify-between gap-2 p-4 pb-3 sm:p-5 sm:pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">{t.cost.itemisedTitle}</h3>
              <p className="mt-0.5 text-xs text-muted">{t.cost.itemisedSubtitle}</p>
            </div>
            <span className="chip bg-mist text-muted">{t.perPerson}</span>
          </div>

          <div className="px-4 pb-4 sm:px-5 sm:pb-5">
            <table className="w-full table-fixed border-collapse text-left text-sm break-words">
              <colgroup>
                <col className="w-[27%]" />
                <col className="w-[43%]" />
                <col className="w-[30%]" />
              </colgroup>
              <thead>
                <tr className="border-y border-line text-[0.65rem] font-bold tracking-[0.08em] text-muted uppercase">
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {t.cost.colItem}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {t.cost.colCalc}
                  </th>
                  <th scope="col" className="py-2 text-right font-bold">
                    {t.cost.colAmount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/80">
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowTransport} <span className="block text-[0.68rem] font-normal text-muted">{t.cost.rowTransportSub}</span>
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">{transportBasis}</td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.transportPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowStay} <span className="block text-[0.68rem] font-normal text-muted">{t.cost.rowStaySub}</span>
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">{stayBasis}</td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.stayPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowFood}
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.foodPerPersonPerDay)} × {budget.baseDays} × {budget.styleMultiplier}× × {budget.foodMultiplier}×
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.foodPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowLocal}
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.localTransportPerPersonPerDay)} × {budget.baseDays} × {budget.styleMultiplier}× × {budget.localMultiplier}×
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.localPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowEntries}
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.entriesPerPerson)} × {budget.styleMultiplier}×
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.entriesPerPerson)}</td>
                </tr>
                {budget.extensions.map((extension) => (
                  <tr key={extension.id}>
                    <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                      {t.tabs.nearby}: <span className="font-medium">{extension.name}</span>
                    </th>
                    <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                      {formatINR(extension.items.stayPerPerson)} + {formatINR(extension.items.foodPerPerson)} + {formatINR(extension.items.localTransportPerPerson)} + {formatINR(extension.items.entryPerPerson)}
                    </td>
                    <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(extension.perPerson)}</td>
                  </tr>
                ))}
                <tr className="bg-mist/60">
                  <th scope="row" className="py-2.5 pr-3 text-xs font-bold tracking-wide text-ink uppercase">
                    {t.cost.rowSubtotal}
                  </th>
                  <td className="py-2.5 pr-3 text-xs text-muted">{t.cost.rowSubtotalSub}</td>
                  <td className="py-2.5 text-right font-bold text-ink num">{formatINR(budget.subtotalPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    {t.cost.rowBuffer}
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(budget.subtotalPerPerson)} × {inputs.bufferPercent}%
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.bufferPerPerson)}</td>
                </tr>
                <tr className="border-t-2 border-ocean/20 bg-ocean/[0.045]">
                  <th scope="row" className="py-3 pr-3 font-display text-base font-extrabold text-ocean-deep">
                    {t.cost.rowTotalPerPerson}
                  </th>
                  <td className="py-3 pr-3 text-xs text-muted">{t.cost.rowTotalPerPersonSub}</td>
                  <td className="py-3 text-right font-display text-lg font-extrabold text-ocean-deep num">{formatINR(budget.totalPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 text-xs font-bold tracking-wide text-ink uppercase">
                    {t.cost.rowGroupTotal} ({request.travelers})
                  </th>
                  <td className="py-2.5 pr-3 text-xs text-muted">
                    {formatINR(budget.totalPerPerson)} × {request.travelers}
                  </td>
                  <td className="py-2.5 text-right font-bold text-ink num">{formatINR(budget.groupTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-line bg-mist/50 px-4 py-3 sm:px-5">
            <p className="text-[0.7rem] leading-relaxed text-muted">
              {t.cost.roomSharingNote(budget.rooms, request.travelers, foodLabel, foodMeta.multiplier)}
            </p>
          </div>
        </section>
      </div>

      {/* Timing snapshot */}
      <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label={t.cost.timingSnapshot}>
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
            <Clock className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-ink">{t.cost.timingSnapshot}</h3>
            {inputs.ownVehicle ? (
              <>
                <p className="mt-1 text-sm leading-relaxed text-muted">{t.cost.ownVehicleTiming(budget.ownVehicleRoundTripKm)}</p>
                {timingRoute && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t.cost.suggestedCorridor} {timingRoute.corridor.join(' → ')}
                  </p>
                )}
              </>
            ) : timingRoute ? (
              <>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {t.modes[timingRoute.mode]} · {formatDurationRange(timingRoute.durationMin, timingRoute.durationMax)} · {timingRoute.departureWindow}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t.cost.firstMorningSlot}{' '}
                  <span className="font-semibold text-ink num">
                    {timingRoute.morning[0]?.depart} → {timingRoute.morning[0]?.arrive}
                  </span>{' '}
                  · {timingRoute.frequency}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted">{t.cost.noRouteSelected}</p>
            )}
          </div>
        </div>
        <button type="button" onClick={onJumpToRoutes} className="btn btn-ghost shrink-0 self-start sm:self-center">
          {t.cost.fullTimetables}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      <Notice tone="muted">{t.cost.notice}</Notice>
    </div>
  );
}
