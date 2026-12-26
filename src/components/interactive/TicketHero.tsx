import { useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  Car,
  ImageDown,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import type { BudgetBreakdown, BudgetInputs, PlanResponse, TripPlan, TripRequest } from '../../types';
import type { TripMoodId } from '../../lib/themeMood';
import { makeTripCode } from '../../lib/themeMood';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { formatDurationRange, formatINR } from '../../lib/format';
import { shortPlace } from '../../lib/links';
import { averageRoomRate, routeRoundTripPerPerson } from '../../lib/trip';
import { MODE_ICON } from '../transportIcons';

interface TicketHeroProps {
  plan: TripPlan;
  response: PlanResponse;
  request: TripRequest;
  inputs: BudgetInputs;
  budget: BudgetBreakdown;
  mood: TripMoodId;
  onOpenGuides: () => void;
  onOpenPostcard: () => void;
}

type StubView = 'summary' | 'transport' | 'stay';

function MoodBackdrop({ mood }: { mood: TripMoodId }) {
  return (
    <svg
      className="pointer-events-none absolute right-0 bottom-0 h-44 w-64 text-white/[0.08] sm:h-52 sm:w-80"
      viewBox="0 0 320 200"
      fill="none"
      aria-hidden="true"
    >
      {mood === 'hills' && (
        <>
          <path d="M10 200 L95 78 L165 162 L225 56 L315 200 Z" fill="currentColor" />
          <path d="M60 200 L145 96 L210 175 L270 112 L320 200 Z" stroke="currentColor" strokeWidth="2" />
        </>
      )}
      {mood === 'beach' && (
        <>
          <circle cx="240" cy="64" r="34" stroke="currentColor" strokeWidth="2.5" />
          <path d="M0 148 Q40 128 80 148 T160 148 T240 148 T320 148" stroke="currentColor" strokeWidth="3" />
          <path d="M0 172 Q40 152 80 172 T160 172 T240 172 T320 172" stroke="currentColor" strokeWidth="3" />
        </>
      )}
      {mood === 'temple' && (
        <>
          <path d="M120 200 V135 L155 110 L175 58 L195 110 L230 135 V200 Z" fill="currentColor" />
          <path d="M175 30 V58" stroke="currentColor" strokeWidth="3" />
          <path d="M175 34 L204 42 L175 50" fill="currentColor" />
          <rect x="65" y="155" width="46" height="45" fill="currentColor" />
          <rect x="240" y="155" width="46" height="45" fill="currentColor" />
        </>
      )}
      {mood === 'heritage' && (
        <>
          <path d="M40 200 V120 H65 V140 H90 V120 H115 V140 H140 V120 H200 V140 H225 V120 H250 V140 H275 V120 H300 V200 Z" fill="currentColor" />
          <path d="M135 200 V168 Q170 126 205 168 V200" fill="rgba(0,0,0,0.18)" />
        </>
      )}
      {mood === 'default' && (
        <>
          <circle cx="240" cy="100" r="82" stroke="currentColor" strokeWidth="2.5" strokeDasharray="8 8" />
          <circle cx="240" cy="100" r="52" stroke="currentColor" strokeWidth="2" />
          <path d="M150 180 Q210 110 310 55" stroke="currentColor" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

export function TicketHero({ plan, response, request, inputs, budget, mood, onOpenGuides, onOpenPostcard }: TicketHeroProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language);
  const [stub, setStub] = useState<StubView>('summary');

  const estimatedBadge = response.dataSource === 'estimated';
  const tripCode = makeTripCode(request);
  const selectedRoute = plan.howToReach[inputs.selectedReachIndex] ?? plan.howToReach[0];
  const selectedTier = plan.stayTiers[inputs.selectedTierIndex] ?? plan.stayTiers[0];
  const RouteModeIcon = inputs.ownVehicle ? Car : selectedRoute ? MODE_ICON[selectedRoute.mode] : Ticket;

  return (
    <section
      className="hero-ocean relative mt-4 overflow-hidden rounded-[1.7rem] text-white shadow-[0_28px_60px_-34px_rgba(15,76,92,0.9)]"
      aria-label={t.dashboard.yourPlan}
    >
      <MoodBackdrop mood={mood} />

      <div className="relative z-10 grid min-w-0 lg:grid-cols-[1fr_20rem]">
        {/* Main ticket body */}
        <div className="min-w-0 p-4 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {estimatedBadge ? (
                <p className="inline-flex max-w-full items-start gap-1.5 rounded-2xl border border-white/25 bg-white/15 px-3 py-1.5 text-[0.7rem] leading-snug font-semibold text-white backdrop-blur-sm sm:items-center sm:rounded-full">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">{t.dashboard.estimatedBadge}</span>
                </p>
              ) : (
                <p className="inline-flex max-w-full items-start gap-1.5 rounded-2xl border border-white/25 bg-white/15 px-3 py-1.5 text-[0.7rem] leading-snug font-semibold text-white backdrop-blur-sm sm:items-center sm:rounded-full">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">{response.recentGuides.length > 0 ? t.dashboard.groundedBadge : t.dashboard.groundedNoUrlsBadge}</span>
                </p>
              )}
              <span className="chip border border-white/20 bg-black/15 text-white/90">{s.moods[mood]}</span>
              {response.cached && <span className="chip border border-white/20 bg-white/10 text-white/80">{t.dashboard.cachedChip}</span>}
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/15 px-2.5 py-1 font-mono text-[0.68rem] font-bold tracking-wider text-white/90">
                <Ticket className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                {tripCode}
              </span>
            </div>
          </div>

          {/* Perforated route strip: FROM ---- km ---- TO */}
          <div className="mt-5 grid items-center gap-3 sm:grid-cols-[auto_1fr_auto]">
            <div>
              <p className="text-[0.62rem] font-bold tracking-[0.16em] text-white/65 uppercase">{s.ticket.passLabel}</p>
              <h1 className="mt-0.5 font-display text-2xl leading-tight font-extrabold tracking-[-0.02em] sm:text-[2.15rem]">
                {shortPlace(request.from)}
              </h1>
            </div>

            <div className="hidden flex-col items-center px-3 sm:flex">
              <span className="text-[0.65rem] font-bold tracking-wider text-white/80 num">~{plan.distanceKm} km</span>
              <div className="relative mt-1 flex w-full items-center">
                <span className="h-2.5 w-2.5 rounded-full bg-white" aria-hidden="true" />
                <span className="h-0 flex-1 border-t-2 border-dashed border-white/55" aria-hidden="true" />
                <span className="mx-1 grid h-8 w-8 place-items-center rounded-full border border-white/30 bg-white/15 backdrop-blur-xs">
                  <RouteModeIcon className="h-4 w-4 text-white" aria-hidden="true" />
                </span>
                <span className="h-0 flex-1 border-t-2 border-dashed border-white/55" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-coral" aria-hidden="true" />
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-[0.62rem] font-bold tracking-[0.16em] text-white/65 uppercase sm:hidden">→</p>
              <p className="hidden text-[0.62rem] font-bold tracking-[0.16em] text-white/65 uppercase sm:block">
                {s.ticket.styleStamp}: {t.styles[inputs.selectedBudgetStyle]}
              </p>
              <p className="mt-0.5 font-display text-2xl leading-tight font-extrabold tracking-[-0.02em] sm:text-[2.15rem]">
                {shortPlace(request.to)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {budget.totalDays} {budget.totalDays === 1 ? t.form.dayOne : t.form.dayMany}
              {budget.extensionDays > 0 ? ` (${budget.baseDays} + ${budget.extensionDays} ${t.dashboard.nearbySuffix})` : ''}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {request.travelers} {request.travelers === 1 ? t.form.travelerOne : t.form.travelerMany}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              {formatINR(request.budgetPerPerson)} {t.dashboard.targetPerPerson}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 sm:hidden num">
              ~{plan.distanceKm} km
            </span>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85">{plan.summary}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-white/75">
              <Sun className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />
              <span>
                <span className="font-semibold text-white/90">{t.dashboard.bestTime} </span>
                {plan.bestTime}
              </span>
            </p>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenPostcard}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[0.72rem] font-semibold text-white transition-colors hover:bg-white/25"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                {s.ticket.postcardBtn}
              </button>
              {estimatedBadge && (
                <button
                  type="button"
                  onClick={onOpenGuides}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/15 px-3 py-1.5 text-[0.72rem] font-semibold text-white transition-colors hover:bg-black/25"
                >
                  {t.dashboard.openQuickLinks}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tear-off interactive stub */}
        <div className="ticket-perforation flex flex-col justify-between border-t border-dashed border-white/30 bg-black/15 p-5 backdrop-blur-xs lg:border-t-0 lg:border-l">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.62rem] font-bold tracking-[0.14em] text-white/65 uppercase">{s.ticket.pnrLabel}</span>
              <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[0.65rem] font-bold text-white/95">{tripCode}</span>
            </div>

            {/* Stub switcher pills */}
            <div className="no-print mt-3 grid grid-cols-3 gap-1 rounded-xl bg-black/20 p-1" role="group" aria-label={s.ticket.flipHint}>
              {(
                [
                  { id: 'summary', label: s.ticket.stubSummary },
                  { id: 'transport', label: s.ticket.stubTransport },
                  { id: 'stay', label: s.ticket.stubStay },
                ] as const
              ).map((item) => {
                const active = stub === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStub(item.id)}
                    className={`rounded-lg py-1.5 text-[0.68rem] font-bold transition-colors ${
                      active ? 'bg-white text-ocean-deep shadow-xs' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 min-h-[5.5rem]">
              {stub === 'summary' && (
                <div>
                  <p className="text-[0.68rem] font-semibold text-white/70">{t.dashboard.perPersonApprox}</p>
                  <p className="mt-1 font-display text-4xl leading-none font-extrabold num">{formatINR(budget.totalPerPerson)}</p>
                  <p className="mt-2 text-xs text-white/80 num">
                    {t.dashboard.group}: <span className="font-bold text-white">{formatINR(budget.groupTotal)}</span>
                  </p>
                </div>
              )}

              {stub === 'transport' && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <RouteModeIcon className="h-4 w-4 text-coral" aria-hidden="true" />
                    {inputs.ownVehicle ? s.ticket.ownVehicle : selectedRoute ? t.modes[selectedRoute.mode] : '—'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-white/80">
                    {inputs.ownVehicle
                      ? `${budget.ownVehicleRoundTripKm} km round trip`
                      : selectedRoute
                        ? `${selectedRoute.title} · ${formatDurationRange(selectedRoute.durationMin, selectedRoute.durationMax)}`
                        : '—'}
                  </p>
                  <p className="mt-2.5 text-[0.68rem] text-white/70">{s.ticket.roundTripPP}</p>
                  <p className="font-display text-2xl font-extrabold num">
                    {formatINR(inputs.ownVehicle ? budget.transportPerPerson : selectedRoute ? routeRoundTripPerPerson(selectedRoute) : 0)}
                  </p>
                </div>
              )}

              {stub === 'stay' && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <BedDouble className="h-4 w-4 text-amber-200" aria-hidden="true" />
                    {inputs.noStay || !selectedTier ? s.ticket.noStay : t.stayNames[selectedTier.name] ?? selectedTier.name}
                  </p>
                  {!inputs.noStay && selectedTier && (
                    <p className="mt-1 text-xs text-white/80 num">
                      {s.ticket.roomsNeeded(budget.rooms)} · ~{formatINR(averageRoomRate(selectedTier))}
                    </p>
                  )}
                  <p className="mt-2.5 text-[0.68rem] text-white/70">{s.ticket.staySharePP}</p>
                  <p className="font-display text-2xl font-extrabold num">{formatINR(budget.stayPerPerson)}</p>
                </div>
              )}
            </div>
          </div>

          <p className="no-print mt-3 text-[0.66rem] text-white/60">{s.ticket.flipHint}</p>
        </div>
      </div>
    </section>
  );
}
