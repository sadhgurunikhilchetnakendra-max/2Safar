import type { Dispatch, SetStateAction } from 'react';
import { ArrowUpRight, Check, Clock, Fuel } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { BudgetBreakdown, BudgetInputs, BudgetStatus, TripPlan, TripRequest } from '../../types';
import { BUDGET_STYLES, FOOD_TIERS, MODE_META, averageRoomRate, ownVehicleCost, routeBestTags, routeRoundTripPerPerson } from '../../lib/trip';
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
  const routes = plan.howToReach;
  const safeRouteIndex = Math.min(Math.max(0, inputs.selectedReachIndex), Math.max(0, routes.length - 1));
  const selectedRoute = routes[safeRouteIndex];
  const safeTierIndex = Math.min(Math.max(0, inputs.selectedTierIndex), Math.max(0, plan.stayTiers.length - 1));
  const selectedTier = plan.stayTiers[safeTierIndex];
  const ownVehicleEstimate = ownVehicleCost(inputs, request.travelers);
  const food = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const { fastestId, bestValueId } = routeBestTags(routes);

  const reachSelectValue = inputs.ownVehicle ? 'own' : String(safeRouteIndex);
  const staySelectValue = inputs.noStay ? 'none' : String(safeTierIndex);

  const differenceText =
    status.difference === 0
      ? 'Right on your target budget.'
      : status.difference < 0
        ? `${formatINR(Math.abs(status.difference))} under your target budget.`
        : `${formatINR(status.difference)} over your target budget.`;

  const transportBasis = inputs.ownVehicle
    ? `Fuel ${formatINR(budget.ownVehicleFuelCost)} + tolls ${formatINR(inputs.ownVehicleConfig.tolls)} + parking ${formatINR(inputs.ownVehicleConfig.parking)} = ${formatINR(budget.ownVehicleTotal)} ÷ ${request.travelers}`
    : selectedRoute
      ? `${
          selectedRoute.costItems.length > 0
            ? selectedRoute.costItems.map((item) => `${item.label} ${formatINR(item.amount)}`).join(' + ')
            : 'Approx. one-way fare'
        } × 2`
      : 'No route selected';

  const stayBasis =
    inputs.noStay || !selectedTier
      ? 'No stay selected'
      : `${formatINR(averageRoomRate(selectedTier))}/room × ${budget.rooms} room${budget.rooms === 1 ? '' : 's'} ÷ ${request.travelers} × ${budget.nights} night${budget.nights === 1 ? '' : 's'}`;

  const timingRoute = selectedRoute;

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Cost estimator"
        title="See the whole cost, then tune it."
        subtitle="Pick a style, a route and a stay. Every fare, room rate and daily allowance here is an approximate planning estimate."
      />

      {/* Synchronized selectors */}
      <section className="card p-4 sm:p-5" aria-label="Cost choices">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="cost-style" className="s-label">
              Budget option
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
                  {style} ({style === 'Budget' ? '0.85×' : style === 'Balanced' ? '1.0×' : '1.3×'} food, local & entries)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cost-route" className="s-label">
              Transport method / route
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
                  {MODE_META[route.mode].label} — {formatINR(routeRoundTripPerPerson(route))} round trip
                </option>
              ))}
              <option value="own">Own Vehicle (Fuel + Toll) — {formatINR(ownVehicleEstimate.perPerson)} round trip</option>
            </select>
          </div>

          <div>
            <label htmlFor="cost-stay" className="s-label">
              Hotel / stay option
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
                  {tier.name} — {formatINR(averageRoomRate(tier))}/room/night
                </option>
              ))}
              <option value="none">No stay — day trip or stay with friends</option>
            </select>
          </div>
        </div>
        <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">
          “Budget option” scales only food, local travel and entries. Transport and stay follow the exact route and tier you choose.
        </p>
      </section>

      {/* Estimate summary */}
      <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Estimated total">
        <div>
          <p className="text-[0.68rem] font-bold tracking-[0.16em] text-muted uppercase">Estimated per person</p>
          <p className="mt-1 font-display text-3xl leading-none font-extrabold text-ocean-deep num sm:text-4xl">
            {formatINR(budget.totalPerPerson)}
          </p>
          <p className="mt-2 text-sm text-muted num">
            Group total for {request.travelers}: <span className="font-semibold text-ink">{formatINR(budget.groupTotal)}</span>
          </p>
        </div>
        <div className="sm:text-right">
          <StatusPill status={status} />
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Target {formatINR(request.budgetPerPerson)}/person. {differenceText}
          </p>
          <p className="mt-1 text-[0.7rem] text-muted num">
            {budget.totalDays} {budget.totalDays === 1 ? 'day' : 'days'}
            {budget.extensionDays > 0 ? ` (${budget.baseDays} base + ${budget.extensionDays} nearby)` : ''} · {inputs.selectedBudgetStyle} style
          </p>
        </div>
      </section>

      {/* Transport comparison */}
      <section aria-label="Transport comparison">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">Compare transport</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Tap a card to use it everywhere. Fares are approximate per person.</p>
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
                      <span className="block text-[0.66rem] font-bold tracking-[0.12em] text-muted uppercase">{meta.label}</span>
                      <span className="mt-0.5 line-clamp-1 block text-sm font-bold text-ink">{route.title}</span>
                    </span>
                  </span>
                  {selected && (
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ocean text-white" aria-label="Selected">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {fastestId === route.id && <span className="chip bg-sky-50 text-sky-700">fastest</span>}
                  {bestValueId === route.id && <span className="chip bg-emerald-50 text-emerald-700">best-value</span>}
                  <span className="chip bg-mist text-muted">{formatDurationRange(route.durationMin, route.durationMax)}</span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-3 border-t border-line/80 pt-3">
                  <div>
                    <p className="text-[0.65rem] font-semibold tracking-wide text-muted uppercase">Round trip</p>
                    <p className="font-display text-xl leading-tight font-extrabold text-ocean-deep num">{formatINR(routeRoundTripPerPerson(route))}</p>
                    <p className="text-[0.68rem] text-muted num">One-way {formatINR(route.oneWayFarePerPerson)} / person</p>
                  </div>
                  <span className="text-[0.65rem] font-semibold text-muted">Approx.</span>
                </div>
              </button>
            );
          })}
        </div>
        {inputs.ownVehicle && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-ocean/20 bg-ocean/[0.045] px-3.5 py-3 text-xs leading-relaxed text-ocean-deep">
            <Fuel className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Own Vehicle is selected ({formatINR(budget.transportPerPerson)} per person round trip). Change fuel, mileage, tolls or parking in{' '}
              <strong className="font-semibold">Final Budget → Step 1</strong>, or tap a route card above to switch back.
            </span>
          </div>
        )}
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
        {/* Donut chart */}
        <section className="card p-4 sm:p-5 print-break-avoid" aria-label="Category split">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Where the money goes</h3>
              <p className="mt-0.5 text-xs text-muted">Per person, including {inputs.bufferPercent}% emergency buffer</p>
            </div>
            <span className="chip bg-mist text-muted">Approx.</span>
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
              <span className="text-[0.62rem] font-bold tracking-[0.14em] text-muted uppercase">Per person</span>
              <span className="mt-0.5 font-display text-2xl leading-none font-extrabold text-ocean-deep num">{formatINR(budget.totalPerPerson)}</span>
              <span className="mt-1 text-[0.65rem] text-muted">all inclusive</span>
            </div>
          </div>

          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {budget.categories.map((category) => {
              const percent = budget.categoryTotal > 0 ? Math.round((category.value / budget.categoryTotal) * 100) : 0;
              return (
                <li key={category.key} className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: category.color }} aria-hidden="true" />
                    <span className="truncate text-muted">{category.label}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-ink num">
                    {formatINR(category.value)} <span className="font-normal text-muted">· {percent}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {budget.categories.length === 0 && <p className="mt-2 text-center text-xs text-muted">No costs at these settings.</p>}
        </section>

        {/* Receipt table */}
        <section className="card overflow-hidden print-break-avoid" aria-label="Itemised estimate">
          <div className="flex items-start justify-between gap-2 p-4 pb-3 sm:p-5 sm:pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Itemised estimate</h3>
              <p className="mt-0.5 text-xs text-muted">Exact math from your current choices. No hidden totals.</p>
            </div>
            <span className="chip bg-mist text-muted">Per person</span>
          </div>

          <div className="px-4 pb-4 sm:px-5 sm:pb-5">
            <table className="w-full table-fixed border-collapse text-left text-sm break-words">
              <colgroup>
                <col className="w-[27%]" />
                <col className="w-[43%]" />
                <col className="w-[30%]" />
              </colgroup>
              <thead>
                <tr className="border-y border-line text-[0.65rem] font-bold tracking-[0.1em] text-muted uppercase">
                  <th scope="col" className="py-2 pr-3 font-bold">
                    Item
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold">
                    How it is calculated
                  </th>
                  <th scope="col" className="py-2 text-right font-bold">
                    Approx. ₹
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/80">
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Transport <span className="block text-[0.68rem] font-normal text-muted">round trip</span>
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">{transportBasis}</td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.transportPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Stay <span className="block text-[0.68rem] font-normal text-muted">room share</span>
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">{stayBasis}</td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.stayPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Food
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.foodPerPersonPerDay)}/day × {budget.baseDays} days × {budget.styleMultiplier}× style × {budget.foodMultiplier}× tier
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.foodPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Local travel
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.localTransportPerPersonPerDay)}/day × {budget.baseDays} days × {budget.styleMultiplier}× style × {budget.localMultiplier}× tier
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.localPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Entries & activities
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    {formatINR(plan.entriesPerPerson)} base estimate × {budget.styleMultiplier}× style
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.entriesPerPerson)}</td>
                </tr>
                {budget.extensions.map((extension) => (
                  <tr key={extension.id}>
                    <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                      +1 day: <span className="font-medium">{extension.name}</span>
                    </th>
                    <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                      Stay {formatINR(extension.items.stayPerPerson)} + Food {formatINR(extension.items.foodPerPerson)} + Local {formatINR(extension.items.localTransportPerPerson)} + Entry {formatINR(extension.items.entryPerPerson)}
                    </td>
                    <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(extension.perPerson)}</td>
                  </tr>
                ))}
                <tr className="bg-mist/60">
                  <th scope="row" className="py-2.5 pr-3 text-xs font-bold tracking-wide text-ink uppercase">
                    Subtotal
                  </th>
                  <td className="py-2.5 pr-3 text-xs text-muted">Sum of the rows above</td>
                  <td className="py-2.5 text-right font-bold text-ink num">{formatINR(budget.subtotalPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-ink">
                    Emergency buffer
                  </th>
                  <td className="py-2.5 pr-3 align-top text-xs leading-relaxed text-muted">
                    Subtotal {formatINR(budget.subtotalPerPerson)} × {inputs.bufferPercent}%
                  </td>
                  <td className="py-2.5 text-right align-top font-semibold text-ink num">{formatINR(budget.bufferPerPerson)}</td>
                </tr>
                <tr className="border-t-2 border-ocean/20 bg-ocean/[0.045]">
                  <th scope="row" className="py-3 pr-3 font-display text-base font-extrabold text-ocean-deep">
                    Total per person
                  </th>
                  <td className="py-3 pr-3 text-xs text-muted">Subtotal + buffer</td>
                  <td className="py-3 text-right font-display text-lg font-extrabold text-ocean-deep num">{formatINR(budget.totalPerPerson)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2.5 pr-3 text-xs font-bold tracking-wide text-ink uppercase">
                    Total for {request.travelers}
                  </th>
                  <td className="py-2.5 pr-3 text-xs text-muted">
                    {formatINR(budget.totalPerPerson)} × {request.travelers} travelers
                  </td>
                  <td className="py-2.5 text-right font-bold text-ink num">{formatINR(budget.groupTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-line bg-mist/50 px-4 py-3 sm:px-5">
            <p className="text-[0.7rem] leading-relaxed text-muted">
              Room sharing: {budget.rooms} room{budget.rooms === 1 ? '' : 's'} for {request.travelers} traveler{request.travelers === 1 ? '' : 's'} (2 per room). Food tier: {food.label} ({food.multiplier}×). All figures are approximate and rounded to the nearest rupee.
            </p>
          </div>
        </section>
      </div>

      {/* Timing snapshot */}
      <section className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" aria-label="Quick timing snapshot">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
            <Clock className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-ink">Quick timing snapshot</h3>
            {inputs.ownVehicle ? (
              <>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  You drive, so you set the departure time. Round trip is about {budget.ownVehicleRoundTripKm} km. Start early to avoid highway traffic and keep breaks flexible.
                </p>
                {timingRoute && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Suggested road corridor: {timingRoute.corridor.join(' → ')}
                  </p>
                )}
              </>
            ) : timingRoute ? (
              <>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {MODE_META[timingRoute.mode].label} · {formatDurationRange(timingRoute.durationMin, timingRoute.durationMax)} · {timingRoute.departureWindow}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  First morning slot: <span className="font-semibold text-ink num">{timingRoute.morning[0]?.depart} → {timingRoute.morning[0]?.arrive}</span> · {timingRoute.frequency}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted">No route selected.</p>
            )}
          </div>
        </div>
        <button type="button" onClick={onJumpToRoutes} className="btn btn-ghost shrink-0 self-start sm:self-center">
          Full timetables
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      <Notice tone="muted">
        All fares, schedules and tariffs are approximate planning estimates, not live quotes or seat availability. Confirm with the operator, IRCTC, RedBus, the hotel or Google Maps before you pay.
      </Notice>
    </div>
  );
}
