import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BedDouble, Bus, Car, Check, Copy, Fuel, Printer, Sparkles, Train, TrendingDown } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BudgetBreakdown, BudgetInputs, BudgetStatus, TransportMode, TripPlan, TripRequest } from '../../types';
import {
  BUDGET_STYLE_MULTIPLIER,
  BUFFER_OPTIONS,
  FOOD_TIERS,
  LOCAL_TIERS,
  MODE_META,
  averageRoomRate,
  ownVehicleCost,
  routeRoundTripPerPerson,
} from '../../lib/trip';
import { formatDurationRange, formatINR } from '../../lib/format';
import { copyToClipboard } from '../../lib/clipboard';
import { buildWhatsAppSummary } from '../../lib/summary';
import { MODE_ICON } from '../transportIcons';
import { Notice, SectionHeading, StatusPill, StepBadge } from '../ui';

interface FinalBudgetTabProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
  budget: BudgetBreakdown;
  status: BudgetStatus;
}

type PresetId = 'lowest' | 'gov_premium' | 'train_auto' | 'own_vehicle';

const PRESETS: { id: PresetId; label: string; hint: string; icon: LucideIcon }[] = [
  { id: 'lowest', label: 'Lowest Cost', hint: 'Cheapest route + budget stay + minimal extras', icon: TrendingDown },
  { id: 'gov_premium', label: 'Gov. Bus + Premium Stay', hint: 'State bus with the Comfort tier', icon: Bus },
  { id: 'train_auto', label: 'Train + Auto / Local', hint: 'Train route with autos and local cabs', icon: Train },
  { id: 'own_vehicle', label: 'Own Vehicle (Fuel + Toll)', hint: 'Drive yourself; fuel and tolls split by group', icon: Car },
];

const SELECTED_CARD = 'border-ocean bg-ocean/[0.05] ring-2 ring-ocean/15 shadow-[0_14px_30px_-24px_rgba(11,110,117,0.8)]';
const UNSELECTED_CARD = 'border-line bg-white hover:border-ocean/35 hover:bg-mist/45';

function findModeIndex(plan: TripPlan, mode: TransportMode, fallback: number): number {
  const index = plan.howToReach.findIndex((route) => route.mode === mode);
  return index >= 0 ? index : fallback;
}

function cheapestRouteIndex(plan: TripPlan): number {
  return plan.howToReach.reduce(
    (best, route, index) => (routeRoundTripPerPerson(route) < routeRoundTripPerPerson(plan.howToReach[best]) ? index : best),
    0,
  );
}

function buildPreset(id: PresetId, plan: TripPlan, previous: BudgetInputs): BudgetInputs {
  const cheapest = cheapestRouteIndex(plan);
  const govBus = findModeIndex(plan, 'gov_bus', cheapest);
  const train = findModeIndex(plan, 'train', cheapest);
  const keepNearby = previous.selectedNearbyIds;

  switch (id) {
    case 'lowest':
      return {
        ...previous,
        selectedBudgetStyle: 'Budget',
        selectedReachIndex: cheapest,
        selectedTierIndex: 0,
        noStay: false,
        foodTier: 0,
        localTier: 0,
        bufferPercent: 0,
        ownVehicle: false,
        selectedNearbyIds: keepNearby,
      };
    case 'gov_premium':
      return {
        ...previous,
        selectedBudgetStyle: 'Balanced',
        selectedReachIndex: govBus,
        selectedTierIndex: Math.max(0, plan.stayTiers.length - 1),
        noStay: false,
        foodTier: 2,
        localTier: 1,
        bufferPercent: 10,
        ownVehicle: false,
        selectedNearbyIds: keepNearby,
      };
    case 'train_auto':
      return {
        ...previous,
        selectedBudgetStyle: 'Balanced',
        selectedReachIndex: train,
        selectedTierIndex: Math.min(1, Math.max(0, plan.stayTiers.length - 1)),
        noStay: false,
        foodTier: 2,
        localTier: 2,
        bufferPercent: 10,
        ownVehicle: false,
        selectedNearbyIds: keepNearby,
      };
    case 'own_vehicle':
    default:
      return {
        ...previous,
        selectedBudgetStyle: 'Balanced',
        selectedTierIndex: Math.min(1, Math.max(0, plan.stayTiers.length - 1)),
        noStay: false,
        foodTier: 2,
        localTier: 2,
        bufferPercent: 10,
        ownVehicle: true,
        selectedNearbyIds: keepNearby,
      };
  }
}

function RadioMark({ selected }: { selected: boolean }) {
  return (
    <span
      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
        selected ? 'border-ocean bg-ocean text-white' : 'border-slate-300 bg-white'
      }`}
      aria-hidden="true"
    >
      {selected && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  step = 1,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
  suffix?: string;
}) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const [draft, setDraft] = useState(String(safeValue));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(safeValue));
  }, [safeValue, focused]);

  return (
    <div>
      <label htmlFor={id} className="s-label text-[0.72rem]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          className={`field num ${suffix ? 'pr-12' : ''}`}
          value={draft}
          onFocus={() => setFocused(true)}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            if (raw.trim() === '') return;
            const next = Number(raw);
            if (Number.isFinite(next)) onChange(Math.max(min, next));
          }}
          onBlur={() => {
            setFocused(false);
            const parsed = Number(draft);
            const finalValue = Number.isFinite(parsed) && draft.trim() !== '' ? Math.max(min, parsed) : Math.max(min, safeValue);
            setDraft(String(finalValue));
            if (finalValue !== value) onChange(finalValue);
          }}
        />
        {suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[0.68rem] font-medium text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

function ReceiptRow({ label, basis, amount, highlight = false }: { label: string; basis: string; amount: number; highlight?: boolean }) {
  return (
    <div className={`flex items-start justify-between gap-4 py-2.5 ${highlight ? 'text-ocean-deep' : ''}`}>
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${highlight ? 'text-ocean-deep' : 'text-ink'}`}>{label}</p>
        <p className="mt-0.5 text-[0.7rem] leading-relaxed text-muted">{basis}</p>
      </div>
      <p className={`shrink-0 text-sm font-bold num ${highlight ? 'text-ocean-deep' : 'text-ink'}`}>{formatINR(amount)}</p>
    </div>
  );
}

export function FinalBudgetTab({ plan, request, inputs, setInputs, budget, status }: FinalBudgetTabProps) {
  const [lastPreset, setLastPreset] = useState<PresetId | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2600);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const update = (patch: Partial<BudgetInputs>) => {
    setLastPreset(null);
    setInputs((previous) => ({ ...previous, ...patch }));
  };

  const applyPreset = (id: PresetId) => {
    setLastPreset(id);
    setInputs((previous) => buildPreset(id, plan, previous));
  };

  const updateOwnVehicle = (field: keyof BudgetInputs['ownVehicleConfig'], value: number) => {
    setLastPreset(null);
    setInputs((previous) => ({ ...previous, ownVehicleConfig: { ...previous.ownVehicleConfig, [field]: value } }));
  };

  const safeRouteIndex = Math.min(Math.max(0, inputs.selectedReachIndex), Math.max(0, plan.howToReach.length - 1));
  const selectedRoute = plan.howToReach[safeRouteIndex];
  const safeTierIndex = Math.min(Math.max(0, inputs.selectedTierIndex), Math.max(0, plan.stayTiers.length - 1));
  const selectedTier = plan.stayTiers[safeTierIndex];
  const own = ownVehicleCost(inputs, request.travelers);
  const nights = budget.nights;
  const rooms = budget.rooms;
  const styleMultiplier = BUDGET_STYLE_MULTIPLIER[inputs.selectedBudgetStyle];
  const food = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const local = LOCAL_TIERS[inputs.localTier] ?? LOCAL_TIERS[2];
  const stayShares = plan.stayTiers.map((tier) => Math.round((averageRoomRate(tier) * rooms * nights) / Math.max(1, request.travelers)));

  const summary = buildWhatsAppSummary(request, plan, inputs, budget, status);

  const handleCopy = async () => {
    const ok = await copyToClipboard(summary);
    setCopyState(ok ? 'copied' : 'failed');
  };

  const chartData = budget.categories.map((category) => ({
    key: category.key,
    name: category.label,
    value: category.value,
    color: category.color,
  }));
  const chartHeight = Math.max(190, chartData.length * 38 + 42);

  const transportBasis = inputs.ownVehicle
    ? `Own vehicle: fuel ${formatINR(own.fuelCost)} + tolls ${formatINR(own.tolls)} + parking ${formatINR(own.parking)} = ${formatINR(own.total)} ÷ ${request.travelers}`
    : selectedRoute
      ? `${MODE_META[selectedRoute.mode].label} — ${formatINR(budget.routeOneWayPerPerson)} one-way × 2`
      : 'No route selected';

  const comparison =
    status.difference === 0
      ? 'Exactly on your target.'
      : status.difference < 0
        ? `${formatINR(Math.abs(status.difference))} under your target per person.`
        : `${formatINR(status.difference)} over your target per person.`;

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Final budget"
        title="Build the exact trip cost, step by step."
        subtitle="Choose a quick combo or set each step yourself. Every change updates the charts, receipt and WhatsApp summary instantly. All amounts are approximate planning estimates."
      />

      {/* Quick presets */}
      <section className="card p-4 sm:p-5" aria-label="Quick combo presets">
        <div className="mb-3 flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">Quick combos</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">One click sets transport, stay, food, local travel and buffer. Any nearby days you added stay as they are.</p>
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {PRESETS.map((preset) => {
            const Icon = preset.icon;
            const active = lastPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(preset.id)}
                className={`flex h-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active ? SELECTED_CARD : UNSELECTED_CARD
                }`}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? 'bg-ocean text-white' : 'bg-mist text-ocean'}`} aria-hidden="true">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-bold text-ink">{preset.label}</span>
                  <span className="mt-1 block text-[0.7rem] leading-relaxed text-muted">{preset.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 1 */}
      <section className="card p-4 sm:p-5" aria-labelledby="final-step-1">
        <div className="flex items-start gap-3">
          <StepBadge step={1} />
          <div>
            <h3 id="final-step-1" className="font-display text-lg font-bold text-ink">
              Transport route
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Pick one route, or drive yourself and split fuel, tolls and parking across travelers.</p>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 lg:grid-cols-2">
          {plan.howToReach.map((route, index) => {
            const selected = !inputs.ownVehicle && safeRouteIndex === index;
            const Icon = MODE_ICON[route.mode];
            return (
              <button
                key={route.id}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ ownVehicle: false, selectedReachIndex: index })}
                className={`rounded-2xl border p-3.5 text-left transition-all ${selected ? SELECTED_CARD : UNSELECTED_CARD}`}
              >
                <span className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mist text-ocean" style={{ color: MODE_META[route.mode].accent }} aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-sm leading-snug font-bold text-ink">{route.title}</span>
                      <span className="chip bg-mist text-muted">{MODE_META[route.mode].label}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                      {formatDurationRange(route.durationMin, route.durationMax)} · one-way {formatINR(route.oneWayFarePerPerson)} × 2
                    </span>
                  </span>
                  <RadioMark selected={selected} />
                </span>
                <span className="mt-2.5 flex items-center justify-between gap-3 border-t border-line/70 pt-2.5">
                  <span className="text-[0.68rem] font-medium text-muted">Round trip per person · Approx.</span>
                  <span className="font-display text-base leading-none font-extrabold text-ocean-deep num">{formatINR(routeRoundTripPerPerson(route))}</span>
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={inputs.ownVehicle}
            onClick={() => update({ ownVehicle: true })}
            className={`rounded-2xl border p-3.5 text-left transition-all ${inputs.ownVehicle ? SELECTED_CARD : UNSELECTED_CARD}`}
          >
            <span className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mist text-ocean" aria-hidden="true">
                <Car className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm leading-snug font-bold text-ink">Own Vehicle (Fuel + Toll)</span>
                  <span className="chip bg-mist text-muted">Built-in calculator</span>
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted">
                  Round trip {own.roundTripKm} km · fuel + tolls + parking, split across {request.travelers}
                </span>
              </span>
              <RadioMark selected={inputs.ownVehicle} />
            </span>
            <span className="mt-2.5 flex items-center justify-between gap-3 border-t border-line/70 pt-2.5">
              <span className="text-[0.68rem] font-medium text-muted">Estimated share per person · Approx.</span>
              <span className="font-display text-base leading-none font-extrabold text-ocean-deep num">{formatINR(own.perPerson)}</span>
            </span>
          </button>
        </div>

        {inputs.ownVehicle && (
          <div className="mt-3 rounded-2xl border border-ocean/20 bg-ocean/[0.04] p-3.5 sm:p-4">
            <div className="flex items-center gap-2">
              <Fuel className="h-4 w-4 text-ocean" aria-hidden="true" />
              <h4 className="text-sm font-bold text-ink">Fuel + toll calculator</h4>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Distance starts from the plan’s approximate road distance. Fuel price is an editable assumption, not a live pump rate. Tolls and parking are for the whole trip.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
              <NumberField
                id="own-distance"
                label="Distance (one-way km)"
                suffix="km"
                min={1}
                step={5}
                value={inputs.ownVehicleConfig.distanceKm}
                onChange={(value) => updateOwnVehicle('distanceKm', value)}
              />
              <NumberField
                id="own-fuel"
                label="Fuel price (₹ / litre)"
                suffix="₹"
                step={1}
                value={inputs.ownVehicleConfig.fuelPrice}
                onChange={(value) => updateOwnVehicle('fuelPrice', value)}
              />
              <NumberField
                id="own-mileage"
                label="Mileage (km / litre)"
                suffix="km/L"
                min={1}
                step={0.5}
                value={inputs.ownVehicleConfig.mileage}
                onChange={(value) => updateOwnVehicle('mileage', value)}
              />
              <NumberField
                id="own-tolls"
                label="Tolls (₹, round trip)"
                suffix="₹"
                step={10}
                value={inputs.ownVehicleConfig.tolls}
                onChange={(value) => updateOwnVehicle('tolls', value)}
              />
              <NumberField
                id="own-parking"
                label="Parking / other (₹)"
                suffix="₹"
                step={10}
                value={inputs.ownVehicleConfig.parking}
                onChange={(value) => updateOwnVehicle('parking', value)}
              />
            </div>
            <div className="mt-3 rounded-xl border border-ocean/15 bg-white/80 px-3.5 py-3 text-xs leading-relaxed text-muted num">
              <p>
                Round trip <span className="font-semibold text-ink">{own.roundTripKm} km</span> · Fuel{' '}
                <span className="font-semibold text-ink">{formatINR(own.fuelCost)}</span> + Tolls{' '}
                <span className="font-semibold text-ink">{formatINR(own.tolls)}</span> + Parking{' '}
                <span className="font-semibold text-ink">{formatINR(own.parking)}</span> ={' '}
                <span className="font-semibold text-ink">{formatINR(own.total)}</span> total.
              </p>
              <p className="mt-1">
                Split across {request.travelers}: <span className="font-bold text-ocean-deep">{formatINR(own.perPerson)} per person</span>. All figures rounded to the nearest rupee.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Step 2 */}
      <section className="card p-4 sm:p-5" aria-labelledby="final-step-2">
        <div className="flex items-start gap-3">
          <StepBadge step={2} />
          <div>
            <h3 id="final-step-2" className="font-display text-lg font-bold text-ink">
              Hotel / stay tier
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Room cost is shared: {rooms} room{rooms === 1 ? '' : 's'} for {request.travelers} traveler{request.travelers === 1 ? '' : 's'}, {nights} night{nights === 1 ? '' : 's'}. Rates are approximate.</p>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {plan.stayTiers.map((tier, index) => {
            const selected = !inputs.noStay && safeTierIndex === index;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ noStay: false, selectedTierIndex: index })}
                className={`flex h-full flex-col rounded-2xl border p-3.5 text-left transition-all ${selected ? SELECTED_CARD : UNSELECTED_CARD}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`chip ${selected ? 'bg-ocean text-white' : 'bg-mist text-muted'}`}>{tier.name}</span>
                  <RadioMark selected={selected} />
                </span>
                <span className="mt-2 block text-sm leading-snug font-bold text-ink">{tier.label}</span>
                <span className="mt-1 block flex-1 text-xs leading-relaxed text-muted">{tier.area}</span>
                <span className="mt-2 block font-display text-lg leading-none font-extrabold text-ocean-deep num">
                  {formatINR(stayShares[index])}
                  <span className="ml-1 font-sans text-[0.65rem] font-medium text-muted">/ person</span>
                </span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={inputs.noStay}
            onClick={() => update({ noStay: true })}
            className={`flex h-full flex-col rounded-2xl border p-3.5 text-left transition-all ${inputs.noStay ? SELECTED_CARD : UNSELECTED_CARD}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className={`chip ${inputs.noStay ? 'bg-ocean text-white' : 'bg-mist text-muted'}`}>No stay</span>
              <RadioMark selected={inputs.noStay} />
            </span>
            <span className="mt-2 flex items-center gap-1.5 text-sm leading-snug font-bold text-ink">
              <BedDouble className="h-4 w-4 text-ocean" aria-hidden="true" />
              Day trip or own place
            </span>
            <span className="mt-1 block flex-1 text-xs leading-relaxed text-muted">Use this for a same-day trip or when you stay with friends or family.</span>
            <span className="mt-2 block font-display text-lg leading-none font-extrabold text-ocean-deep num">
              {formatINR(0)}
              <span className="ml-1 font-sans text-[0.65rem] font-medium text-muted">/ person</span>
            </span>
          </button>
        </div>
      </section>

      {/* Step 3 */}
      <section className="card p-4 sm:p-5" aria-labelledby="final-step-3">
        <div className="flex items-start gap-3">
          <StepBadge step={3} />
          <div>
            <h3 id="final-step-3" className="font-display text-lg font-bold text-ink">
              Food tier
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Base estimate {formatINR(plan.foodPerPersonPerDay)} per person per day × {request.days} {request.days === 1 ? 'day' : 'days'} × {styleMultiplier}× style ({inputs.selectedBudgetStyle}) × the tier you pick.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {FOOD_TIERS.map((tier, index) => {
            const selected = inputs.foodTier === index;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ foodTier: index })}
                className={`flex h-full flex-col rounded-2xl border p-3.5 text-left transition-all ${selected ? SELECTED_CARD : UNSELECTED_CARD}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-sm leading-snug font-bold text-ink">{tier.label}</span>
                  <RadioMark selected={selected} />
                </span>
                <span className="mt-1 block flex-1 text-xs leading-relaxed text-muted">{tier.hint}</span>
                <span className="mt-2 inline-flex w-fit chip bg-mist text-muted num">{tier.multiplier}×</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 4 */}
      <section className="card p-4 sm:p-5" aria-labelledby="final-step-4">
        <div className="flex items-start gap-3">
          <StepBadge step={4} />
          <div>
            <h3 id="final-step-4" className="font-display text-lg font-bold text-ink">
              Local travel tier
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Base estimate {formatINR(plan.localTransportPerPersonPerDay)} per person per day × {request.days} {request.days === 1 ? 'day' : 'days'} × {styleMultiplier}× style ({inputs.selectedBudgetStyle}) × the tier you pick.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {LOCAL_TIERS.map((tier, index) => {
            const selected = inputs.localTier === index;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ localTier: index })}
                className={`flex h-full flex-col rounded-2xl border p-3.5 text-left transition-all ${selected ? SELECTED_CARD : UNSELECTED_CARD}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-sm leading-snug font-bold text-ink">{tier.label}</span>
                  <RadioMark selected={selected} />
                </span>
                <span className="mt-1 block flex-1 text-xs leading-relaxed text-muted">{tier.hint}</span>
                <span className="mt-2 inline-flex w-fit chip bg-mist text-muted num">{tier.multiplier}×</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 5 */}
      <section className="card p-4 sm:p-5" aria-labelledby="final-step-5">
        <div className="flex items-start gap-3">
          <StepBadge step={5} />
          <div>
            <h3 id="final-step-5" className="font-display text-lg font-bold text-ink">
              Emergency buffer
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">A cushion for delays, surge pricing, extra tea stops and small price changes. It is an exact percentage of your subtotal.</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Emergency buffer percentage">
          {BUFFER_OPTIONS.map((percent) => {
            const selected = inputs.bufferPercent === percent;
            return (
              <button
                key={percent}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ bufferPercent: percent })}
                className={`min-h-11 min-w-[4.75rem] rounded-full border px-5 py-2 text-sm font-bold transition-all num ${
                  selected ? 'border-ocean bg-ocean text-white shadow-[0_10px_22px_-14px_rgba(11,110,117,0.9)]' : 'border-line bg-white text-ink hover:border-ocean/35 hover:bg-mist/50'
                }`}
              >
                {percent}%
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-muted num">
          Current buffer: {formatINR(budget.bufferPerPerson)} per person · {formatINR(budget.bufferPerPerson * request.travelers)} for the group.
        </p>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.02fr_0.98fr]">
        {/* Visual allocation */}
        <section className="card p-4 sm:p-5 print-break-avoid" aria-label="Cost allocation">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Allocation at a glance</h3>
              <p className="mt-0.5 text-xs text-muted">Share of your per-person total, including nearby days and buffer</p>
            </div>
            <span className="chip bg-mist text-muted">Per person</span>
          </div>

          {budget.categories.length > 0 ? (
            <>
              <div
                className="mt-4 flex h-5 w-full overflow-hidden rounded-full bg-mist"
                role="img"
                aria-label={`Cost split per person: ${budget.categories.map((category) => `${category.label} ${formatINR(category.value)}`).join(', ')}`}
              >
                {budget.categories.map((category) => (
                  <div
                    key={category.key}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                    style={{
                      width: `${budget.categoryTotal > 0 ? (category.value / budget.categoryTotal) * 100 : 0}%`,
                      backgroundColor: category.color,
                    }}
                  />
                ))}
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

              <div className="mt-4 border-t border-line pt-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-ink">Per-person cost by category</h4>
                  <span className="text-[0.65rem] font-semibold text-muted">Approx. ₹</span>
                </div>
                <div className="w-full" style={{ height: chartHeight }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 18, left: 2, bottom: 4 }}>
                      <CartesianGrid horizontal={false} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        tickFormatter={(value) => formatINR(Number(value))}
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={96}
                        tick={{ fontSize: 11, fill: '#334155' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => formatINR(Number(value))}
                        contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12, boxShadow: '0 12px 24px -16px rgba(15,76,92,.4)' }}
                      />
                      <Bar dataKey="value" name="Per person" radius={[0, 6, 6, 0]} barSize={16} isAnimationActive={false}>
                        {chartData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-line bg-mist/50 px-4 py-8 text-center text-sm text-muted">
              No costs at these settings. Add a route, stay or food tier to see the split.
            </p>
          )}
        </section>

        {/* Receipt */}
        <section className="card p-4 sm:p-5 print-break-avoid" aria-label="Combined receipt">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Combined receipt</h3>
              <p className="mt-0.5 text-xs text-muted">
                {budget.totalDays} {budget.totalDays === 1 ? 'day' : 'days'} · {request.travelers} traveler{request.travelers === 1 ? '' : 's'} · {inputs.selectedBudgetStyle} style
              </p>
            </div>
            <span className="chip bg-mist text-muted">Approx.</span>
          </div>

          <div className="mt-2 divide-y divide-line/80">
            <ReceiptRow label="Transport (round trip)" basis={transportBasis} amount={budget.transportPerPerson} />
            <ReceiptRow
              label="Stay (room share)"
              basis={
                inputs.noStay || !selectedTier
                  ? 'No stay selected'
                  : `${selectedTier.name} — ${formatINR(averageRoomRate(selectedTier))}/room × ${rooms} room${rooms === 1 ? '' : 's'} ÷ ${request.travelers} × ${nights} night${nights === 1 ? '' : 's'}`
              }
              amount={budget.stayPerPerson}
            />
            <ReceiptRow
              label="Food"
              basis={`${food.label} (${food.multiplier}×) × ${styleMultiplier}× style × ${request.days} ${request.days === 1 ? 'day' : 'days'}`}
              amount={budget.foodPerPerson}
            />
            <ReceiptRow
              label="Local travel"
              basis={`${local.label} (${local.multiplier}×) × ${styleMultiplier}× style × ${request.days} ${request.days === 1 ? 'day' : 'days'}`}
              amount={budget.localPerPerson}
            />
            <ReceiptRow label="Entries & activities" basis={`Base estimate ${formatINR(plan.entriesPerPerson)} × ${styleMultiplier}× style`} amount={budget.entriesPerPerson} />
            {budget.extensions.map((extension) => (
              <ReceiptRow
                key={extension.id}
                label={`+1 day: ${extension.name}`}
                basis={`Stay ${formatINR(extension.items.stayPerPerson)} + Food ${formatINR(extension.items.foodPerPerson)} + Local ${formatINR(extension.items.localTransportPerPerson)} + Entry ${formatINR(extension.items.entryPerPerson)}`}
                amount={extension.perPerson}
              />
            ))}
            <ReceiptRow label="Subtotal" basis="Transport + stay + food + local travel + entries + nearby days" amount={budget.subtotalPerPerson} />
            <ReceiptRow label={`Emergency buffer (${inputs.bufferPercent}%)`} basis={`${formatINR(budget.subtotalPerPerson)} × ${inputs.bufferPercent}%`} amount={budget.bufferPerPerson} />
          </div>

          <div className="mt-3 rounded-2xl bg-ocean p-4 text-white">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-bold tracking-[0.14em] text-white/70 uppercase">Total per person</p>
                <p className="mt-0.5 text-xs text-white/75">Subtotal + buffer · all inclusive</p>
              </div>
              <p className="font-display text-3xl leading-none font-extrabold num">{formatINR(budget.totalPerPerson)}</p>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/20 pt-3 text-sm">
              <span className="text-white/80">
                Group total ({request.travelers} traveler{request.travelers === 1 ? '' : 's'})
              </span>
              <span className="font-display text-lg font-extrabold num">{formatINR(budget.groupTotal)}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <StatusPill status={status} />
            <p className="text-xs leading-relaxed text-muted">
              Target {formatINR(request.budgetPerPerson)}/person. {comparison}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" onClick={handleCopy} className="btn btn-ocean">
              {copyState === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copyState === 'copied' ? 'Summary copied!' : 'Copy summary'}
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-ghost no-print">
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </button>
          </div>
          <p className="mt-2 text-[0.7rem] leading-relaxed text-muted" aria-live="polite">
            {copyState === 'failed'
              ? 'Clipboard access failed. Select the summary from the receipt above, or try again in a secure browser tab.'
              : 'Copy summary gives you a WhatsApp-ready message with all selected costs and the approximate-fare note.'}
          </p>
        </section>
      </div>

      <Notice tone="muted">
        All fares, room rates, food allowances and entry fees are approximate planning estimates, rounded to the nearest rupee. Nothing here is a live quote, a seat count, room inventory or a booking. Verify before you pay, and add your own shopping budget if needed.
      </Notice>
    </div>
  );
}
