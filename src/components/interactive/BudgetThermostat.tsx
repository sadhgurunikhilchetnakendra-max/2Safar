import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Copy, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { BudgetBreakdown, BudgetInputs, BudgetStatus, TabId, TripPlan, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { computeBudget, routeRoundTripPerPerson } from '../../lib/trip';
import { formatINR } from '../../lib/format';

interface BudgetThermostatProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
  budget: BudgetBreakdown;
  status: BudgetStatus;
  activeTab: TabId;
  onGoFinal: () => void;
  onCopy: () => void;
  copyState: 'idle' | 'copied' | 'failed';
}

const BOTTOM_TONE: Record<'ok' | 'warning' | 'over', string> = {
  ok: 'border-emerald-300/25 bg-emerald-400/15 text-emerald-100',
  warning: 'border-amber-300/30 bg-amber-400/15 text-amber-100',
  over: 'border-red-300/30 bg-red-400/20 text-red-100',
};

const BAR_TONE: Record<'ok' | 'warning' | 'over', string> = {
  ok: 'bg-emerald-400',
  warning: 'bg-amber-400',
  over: 'bg-red-400',
};

interface TweakChip {
  id: string;
  label: string;
  delta: number;
  apply: (prev: BudgetInputs) => BudgetInputs;
}

export function BudgetThermostat({
  plan,
  request,
  inputs,
  setInputs,
  budget,
  status,
  activeTab,
  onGoFinal,
  onCopy,
  copyState,
}: BudgetThermostatProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).thermostat;
  const [open, setOpen] = useState(false);

  const pctRaw = request.budgetPerPerson > 0 ? Math.round((budget.totalPerPerson / request.budgetPerPerson) * 100) : 0;
  const pctWidth = Math.max(4, Math.min(100, pctRaw));

  const deltaLabel =
    status.difference === 0
      ? s.exact
      : status.difference < 0
        ? s.saved(formatINR(Math.abs(status.difference)))
        : s.over(formatINR(status.difference));

  // Build dynamic one-tap trade-off chips with exact ₹ preview deltas
  const candidates: TweakChip[] = [];

  if (plan.howToReach.length > 0) {
    let cheapestIdx = 0;
    let minFare = routeRoundTripPerPerson(plan.howToReach[0]);
    plan.howToReach.forEach((route, idx) => {
      const f = routeRoundTripPerPerson(route);
      if (f < minFare) {
        minFare = f;
        cheapestIdx = idx;
      }
    });
    if (inputs.ownVehicle || inputs.selectedReachIndex !== cheapestIdx) {
      const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, ownVehicle: false, selectedReachIndex: cheapestIdx });
      const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
      if (delta < 0) candidates.push({ id: 'cheapestRoute', label: s.chips.cheapestRoute, delta, apply });
    }
  }

  if (inputs.selectedBudgetStyle !== 'Budget') {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, selectedBudgetStyle: 'Budget' });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    if (delta < 0) candidates.push({ id: 'budgetStyle', label: s.chips.budgetStyle, delta, apply });
  }

  if (inputs.foodTier > 1) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, foodTier: 1 });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    if (delta < 0) candidates.push({ id: 'simpleFood', label: s.chips.simpleFood, delta, apply });
  }

  if (inputs.localTier > 1) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, localTier: 1 });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    if (delta < 0) candidates.push({ id: 'sharedLocal', label: s.chips.sharedLocal, delta, apply });
  }

  if (inputs.bufferPercent > 0) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, bufferPercent: Math.max(0, prev.bufferPercent - 5) });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    if (delta < 0) candidates.push({ id: 'lowerBuffer', label: s.chips.lowerBuffer, delta, apply });
  }

  if (!inputs.noStay && budget.stayPerPerson > 0) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, noStay: true });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    candidates.push({ id: 'noStay', label: s.chips.noStay, delta, apply });
  }

  // Upgrade options when user has room in budget
  if (!inputs.noStay && inputs.selectedTierIndex < plan.stayTiers.length - 1) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({ ...prev, selectedTierIndex: prev.selectedTierIndex + 1 });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    candidates.push({ id: 'upgradeStay', label: s.chips.upgradeStay, delta, apply });
  }

  const nextNearby = plan.nearbyPlaces.find((p) => !inputs.selectedNearbyIds.includes(p.id));
  if (nextNearby) {
    const apply = (prev: BudgetInputs): BudgetInputs => ({
      ...prev,
      selectedNearbyIds: [...prev.selectedNearbyIds, nextNearby.id],
    });
    const delta = computeBudget(plan, request, apply(inputs)).totalPerPerson - budget.totalPerPerson;
    candidates.push({ id: 'addNearby', label: `${s.chips.addNearby} (${nextNearby.name})`, delta, apply });
  }

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 w-full max-w-full overflow-x-clip px-2.5 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:px-3">
      <div className="mx-auto w-full max-w-3xl">
        {/* Expandable Quick Trade-off Chips Drawer */}
        {open && (
          <div className="mb-2 max-h-[42dvh] overflow-y-auto rounded-2xl border border-ocean/20 bg-white/95 p-3 shadow-[0_20px_44px_-22px_rgba(15,76,92,0.55)] backdrop-blur-md sm:p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-ocean" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-ink">{s.title}</p>
                  <p className="truncate text-[0.68rem] text-muted">{s.subtitle}</p>
                </div>
              </div>
              <span className="chip shrink-0 bg-mist text-ink num">{pctRaw}%</span>
            </div>

            {candidates.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {candidates.map((chip) => {
                  const isSave = chip.delta < 0;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setInputs((prev) => chip.apply(prev))}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left text-[0.72rem] font-semibold transition-all sm:px-3 sm:text-xs ${
                        isSave
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border-ocean/25 bg-ocean/5 text-ocean-deep hover:bg-ocean/10'
                      }`}
                    >
                      <span className="truncate">{chip.label}</span>
                      <span className={`shrink-0 num font-bold ${isSave ? 'text-emerald-700' : 'text-ocean'}`}>
                        {chip.delta > 0 ? `+${formatINR(chip.delta)}` : formatINR(chip.delta)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted">{s.noChips}</p>
            )}
          </div>
        )}

        {/* Main Floating Dock */}
        <div className="w-full max-w-full rounded-2xl border border-white/15 bg-ocean-deep px-3 py-2.5 text-white shadow-[0_26px_50px_-20px_rgba(15,76,92,0.85)] sm:px-4">
          {/* Thermostat Progress Bar */}
          <div className="mb-2 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all duration-300 ${BAR_TONE[status.tone]}`}
                style={{ width: `${pctWidth}%` }}
              />
            </div>
            <span className="shrink-0 text-[0.66rem] font-semibold text-white/80 num">{deltaLabel}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-[0.58rem] font-bold tracking-[0.12em] text-white/65 uppercase">{t.dashboard.perPersonApprox}</span>
                <span className="hidden text-[0.65rem] text-white/65 num sm:inline">
                  {t.dashboard.group} {formatINR(budget.groupTotal)}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-display text-xl leading-none font-extrabold num sm:text-2xl">{formatINR(budget.totalPerPerson)}</span>
                <span className={`chip border text-[0.62rem] ${BOTTOM_TONE[status.tone]}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {t.status[status.label]}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              className="btn min-h-10 shrink-0 rounded-full border border-white/25 bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/20 sm:px-3"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{open ? s.hideAdjust : s.adjustBtn}</span>
              {open ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>

            {activeTab !== 'final' ? (
              <button
                type="button"
                onClick={onGoFinal}
                className="btn min-h-10 shrink-0 rounded-full bg-coral px-3 text-xs font-bold text-white shadow-[0_12px_24px_-14px_rgba(238,88,55,0.9)] hover:bg-coral-dark sm:px-4"
              >
                {t.dashboard.finalBudgetBtn}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onCopy}
                className="btn min-h-10 shrink-0 rounded-full bg-white px-3 text-xs font-bold text-ocean-deep hover:bg-white/90 sm:px-4"
              >
                {copyState === 'copied' ? t.dashboard.copied : t.dashboard.copyShort}
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
