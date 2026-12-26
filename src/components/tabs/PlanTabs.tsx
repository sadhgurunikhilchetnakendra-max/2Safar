import type { Dispatch, KeyboardEvent, SetStateAction } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Backpack,
  BedDouble,
  Bus,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Leaf,
  Lightbulb,
  MapPin,
  PlayCircle,
  Plus,
  Route,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
  Train,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import type { BudgetBreakdown, BudgetInputs, DayStop, GuideCard, NearbyPlace, QuickLink, StayTier, TripPlan, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { buildFreshResultLinks, googleHotelsLink, googleMapsStaysLink, irctcLink, ntesLink } from '../../lib/links';
import { formatINR, hostnameOf } from '../../lib/format';
import { averageRoomRate, extensionPerPerson, isSafeHttpUrl, nightsForDays, roomsForTravelers } from '../../lib/trip';
import { EmptyState, Notice, SectionHeading } from '../ui';

/* ================================ Itinerary ================================ */

const PERIOD_BADGE: Record<DayStop['period'], string> = {
  Morning: 'border-amber-200 bg-amber-50 text-amber-800',
  Afternoon: 'border-sky-200 bg-sky-50 text-sky-700',
  Evening: 'border-indigo-200 bg-indigo-50 text-indigo-700',
};

export function ItineraryTab({ plan, request }: { plan: TripPlan; request: TripRequest }) {
  const { t } = useLanguage();
  const days = plan.itinerary;

  return (
    <div className="space-y-5">
      <SectionHeading eyebrow={t.itinerary.eyebrow} title={t.itinerary.title} subtitle={t.itinerary.subtitle(request.days)} />

      <div className="relative">
        {days.map((day, dayIndex) => (
          <div key={day.day} className="relative pb-5 pl-10 last:pb-0 sm:pl-12">
            {dayIndex < days.length - 1 && (
              <span className="absolute top-8 bottom-0 left-[13px] border-l-2 border-dotted border-ocean/35 sm:left-[15px]" aria-hidden="true" />
            )}
            <span className="absolute top-2 left-0 z-10 grid h-7 w-7 place-items-center rounded-full bg-ocean text-xs font-bold text-white shadow-[0_8px_16px_-8px_rgba(11,110,117,0.9)] ring-4 ring-mist num sm:h-8 sm:w-8 sm:text-sm">
              {day.day}
            </span>

            <article className="card p-4 print-break-avoid sm:p-5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="chip bg-ocean/10 text-ocean">{t.itinerary.dayPrefix} {day.day}</span>
                <h3 className="font-display text-lg leading-snug font-bold text-ink sm:text-xl">{day.title}</h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{day.theme}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <p className="flex items-start gap-2 rounded-xl border border-line bg-mist/55 px-3 py-2.5 text-xs leading-relaxed text-muted">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">{t.itinerary.pacing} </span>
                    {day.pacing}
                  </span>
                </p>
                <p className="flex items-start gap-2 rounded-xl border border-line bg-mist/55 px-3 py-2.5 text-xs leading-relaxed text-muted">
                  <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">{t.itinerary.mealHint} </span>
                    {day.mealHint}
                  </span>
                </p>
              </div>

              <ol className="mt-4 space-y-3">
                {day.stops.map((stop, stopIndex) => (
                  <li key={`${day.day}-${stop.period}-${stopIndex}`} className={`rounded-2xl border p-3.5 sm:p-4 ${PERIOD_BADGE[stop.period]}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`chip border ${PERIOD_BADGE[stop.period]}`}>{t.periods[stop.period]}</span>
                      <h4 className="font-display text-[0.98rem] leading-snug font-bold text-ink">{stop.name}</h4>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{stop.why}</p>
                    <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-white/75 px-3 py-2 text-xs leading-relaxed text-muted">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>
                        <span className="font-semibold text-ink">{t.itinerary.tip} </span>
                        {stop.tip}
                      </span>
                    </p>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        ))}
      </div>

      <Notice tone="muted">{t.itinerary.notice}</Notice>
    </div>
  );
}

/* =================================== Gems ================================== */

export function GemsTab({ plan, request }: { plan: TripPlan; request: TripRequest }) {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <SectionHeading eyebrow={t.gems.eyebrow} title={t.gems.title} subtitle={t.gems.subtitle(request.to.split(',')[0])} />

      <section aria-label={t.gems.spotsTitle}>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-pink-50 text-pink-600" aria-hidden="true">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{t.gems.spotsTitle}</h3>
            <p className="text-xs text-muted">{t.gems.spotsSubtitle}</p>
          </div>
        </div>
        {plan.unexploredSpots.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plan.unexploredSpots.map((spot, index) => (
              <article key={`${spot.name}-${index}`} className="card flex h-full flex-col p-4 print-break-avoid sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-pink-50 text-pink-600" aria-hidden="true">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="chip bg-mist text-muted">{t.gems.offbeatChip}</span>
                </div>
                <h4 className="mt-3 font-display text-[1.05rem] leading-snug font-bold text-ink">{spot.name}</h4>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
                  {spot.distance}
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-700">{spot.why}</p>
                <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-ocean/[0.045] px-3 py-2 text-xs leading-relaxed text-ocean-deep">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{spot.tip}</span>
                </p>
                {spot.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {spot.tags.map((tag) => (
                      <span key={tag} className="chip bg-mist text-muted">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title={t.gems.emptySpotsTitle} text={t.gems.emptySpotsText} />
        )}
      </section>

      <section aria-label={t.gems.foodTitle}>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-700" aria-hidden="true">
            <Utensils className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{t.gems.foodTitle}</h3>
            <p className="text-xs text-muted">{t.gems.foodSubtitle}</p>
          </div>
        </div>
        {plan.foodFavorites.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plan.foodFavorites.map((place, index) => (
              <article key={`${place.name}-${index}`} className="card flex h-full flex-col p-4 print-break-avoid sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700" aria-hidden="true">
                    <Utensils className="h-4 w-4" />
                  </span>
                  <span className="chip bg-amber-50 text-amber-800">{place.priceHint}</span>
                </div>
                <h4 className="mt-3 font-display text-[1.05rem] leading-snug font-bold text-ink">{place.name}</h4>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
                  {place.area}
                </p>
                <p className="mt-2.5 rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2 text-xs leading-relaxed text-amber-900">
                  <span className="font-semibold">{t.gems.mustTry} </span>
                  {place.mustTry}
                </p>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-700">{place.why}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className={`chip ${place.veg ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
                    <Leaf className="h-3 w-3" aria-hidden="true" />
                    {place.veg ? t.gems.veg : t.gems.vegNonVeg}
                  </span>
                  {place.jain && (
                    <span className="chip bg-teal-50 text-teal-700">
                      <Leaf className="h-3 w-3" aria-hidden="true" />
                      {t.gems.jain}
                    </span>
                  )}
                  {place.familyFriendly && (
                    <span className="chip bg-sky-50 text-sky-700">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      {t.gems.familyFriendly}
                    </span>
                  )}
                </div>
                {place.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {place.tags.map((tag) => (
                      <span key={tag} className="chip bg-mist text-muted">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title={t.gems.emptyFoodTitle} text={t.gems.emptyFoodText} />
        )}
      </section>

      <Notice tone="muted">{t.gems.notice}</Notice>
    </div>
  );
}

/* ================================ +1 Day Nearby ============================= */

interface NearbyTabProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
  budget: BudgetBreakdown;
}

function CostLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-ink num">{formatINR(value)}</span>
    </div>
  );
}

export function NearbyTab({ plan, inputs, setInputs, budget }: NearbyTabProps) {
  const { t } = useLanguage();
  const toggle = (place: NearbyPlace) => {
    setInputs((previous) => {
      const active = previous.selectedNearbyIds.includes(place.id);
      return {
        ...previous,
        selectedNearbyIds: active
          ? previous.selectedNearbyIds.filter((id) => id !== place.id)
          : [...previous.selectedNearbyIds, place.id],
      };
    });
  };

  return (
    <div className="space-y-5">
      <SectionHeading eyebrow={t.nearby.eyebrow} title={t.nearby.title} subtitle={t.nearby.subtitle} />

      <section className="card p-4 sm:p-5" aria-live="polite" aria-label={t.nearby.totalLength}>
        <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_1fr] sm:items-center">
          <div>
            <p className="text-[0.68rem] font-bold tracking-[0.12em] text-muted uppercase">{t.nearby.totalLength}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-ocean-deep num">
              {budget.totalDays} {budget.totalDays === 1 ? t.form.dayOne : t.form.dayMany}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted num">
              {budget.baseDays} {budget.baseDays === 1 ? t.form.dayOne : t.form.dayMany}
              {budget.extensionDays > 0 ? ` + ${budget.extensionDays} ${t.nearby.nearbyLabel}` : ` · ${t.nearby.noNearbyYet}`}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-mist/60 px-3.5 py-3">
            <p className="text-[0.65rem] font-bold tracking-wide text-muted uppercase">{t.nearby.perPersonTotal}</p>
            <p className="mt-1 font-display text-xl font-extrabold text-ink num">{formatINR(budget.totalPerPerson)}</p>
            <p className="text-[0.68rem] text-muted">{t.nearby.inclBuffer(inputs.bufferPercent)}</p>
          </div>
          <div className="rounded-2xl border border-line bg-mist/60 px-3.5 py-3">
            <p className="text-[0.65rem] font-bold tracking-wide text-muted uppercase">{t.nearby.groupTotal}</p>
            <p className="mt-1 font-display text-xl font-extrabold text-ink num">{formatINR(budget.groupTotal)}</p>
            <p className="text-[0.68rem] text-muted">{t.nearby.forWholeGroup}</p>
          </div>
        </div>
      </section>

      {plan.nearbyPlaces.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {plan.nearbyPlaces.map((place) => {
            const added = inputs.selectedNearbyIds.includes(place.id);
            const total = extensionPerPerson(place);
            return (
              <article
                key={place.id}
                className={`card flex h-full flex-col p-4 transition-shadow print-break-avoid sm:p-5 ${
                  added ? 'border-ocean/60 ring-2 ring-ocean/15' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="chip bg-ocean/10 text-ocean">{place.bestFor}</span>
                  {added && (
                    <span className="chip bg-emerald-50 text-emerald-700">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {t.nearby.dayAdded}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-xl leading-snug font-bold text-ink">{place.name}</h3>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-ocean" aria-hidden="true" />
                    {place.distanceKm > 0 ? t.nearby.kmAway(place.distanceKm) : t.nearby.nearbyLabel}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-ocean" aria-hidden="true" />
                    {place.travelTime}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">{place.why}</p>
                <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-ocean/[0.045] px-3 py-2 text-xs leading-relaxed text-ocean-deep">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{place.tip}</span>
                </p>

                <div className="mt-3 rounded-2xl border border-line bg-mist/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[0.65rem] font-bold tracking-[0.08em] text-muted uppercase">{t.nearby.extraCostTitle}</p>
                    <span className="text-[0.65rem] font-semibold text-muted">{t.approx}</span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <CostLine label={t.nearby.stay} value={place.extraCost.stayPerPerson} />
                    <CostLine label={t.nearby.food} value={place.extraCost.foodPerPerson} />
                    <CostLine label={t.nearby.localTransport} value={place.extraCost.localTransportPerPerson} />
                    <CostLine label={t.nearby.entry} value={place.extraCost.entryPerPerson} />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-line pt-2.5">
                    <span className="text-sm font-bold text-ink">{t.nearby.dayTotal}</span>
                    <span className="font-display text-lg font-extrabold text-ocean-deep num">{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-pressed={added}
                  onClick={() => toggle(place)}
                  className={`btn mt-4 w-full ${added ? 'btn-ghost border-ocean/30 text-ocean' : 'btn-ocean'}`}
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      {t.nearby.removeBtn}
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {t.nearby.addBtn}
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title={t.nearby.emptyTitle} text={t.nearby.emptyText} />
      )}

      <Notice tone="muted">{t.nearby.notice}</Notice>
    </div>
  );
}

/* =================================== Stay ================================== */

interface StayTabProps {
  plan: TripPlan;
  request: TripRequest;
  inputs: BudgetInputs;
  setInputs: Dispatch<SetStateAction<BudgetInputs>>;
}

function formatStayDate(iso: string, locale: string): string {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function selectStayTier(tierIndex: number, setInputs: Dispatch<SetStateAction<BudgetInputs>>) {
  setInputs((previous) => ({ ...previous, noStay: false, selectedTierIndex: tierIndex }));
}

export function StayTab({ plan, request, inputs, setInputs }: StayTabProps) {
  const { language, t } = useLanguage();
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  const nights = nightsForDays(request.days);
  const rooms = roomsForTravelers(request.travelers);
  const hotel = googleHotelsLink(request);
  const mapsUrl = googleMapsStaysLink(request);
  const stayShare = (tier: StayTier) => Math.round((averageRoomRate(tier) * rooms * nights) / Math.max(1, request.travelers));

  const onCardKeyDown = (event: KeyboardEvent<HTMLDivElement>, tierIndex: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectStayTier(tierIndex, setInputs);
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeading eyebrow={t.stay.eyebrow} title={t.stay.title} subtitle={t.stay.subtitle} />

      <section className="card p-4 sm:p-5" aria-label={t.stay.eyebrow}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink num">
              {nights} {nights === 1 ? t.form.nightOne : t.form.nightMany} · {rooms} {rooms === 1 ? t.stay.roomOne : t.stay.roomMany} · {request.travelers} {request.travelers === 1 ? t.form.travelerOne : t.form.travelerMany}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {t.stay.sampleDatesNote(formatStayDate(hotel.checkIn, locale), formatStayDate(hotel.checkOut, locale), request.travelers)}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href={hotel.url} target="_blank" rel="noopener noreferrer" className="btn btn-ocean min-h-10 px-3.5 text-xs">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {t.stay.googleHotels}
            </a>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost min-h-10 px-3.5 text-xs">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.stay.mapsStays}
            </a>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {plan.stayTiers.map((tier, index) => {
          const selected = !inputs.noStay && inputs.selectedTierIndex === index;
          return (
            <div
              key={tier.id}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              onClick={() => selectStayTier(index, setInputs)}
              onKeyDown={(event) => onCardKeyDown(event, index)}
              className={`card flex h-full flex-col p-4 text-left transition-all print-break-avoid sm:p-5 ${
                selected
                  ? 'border-ocean/60 ring-2 ring-ocean/15 shadow-[0_18px_36px_-26px_rgba(11,110,117,0.85)]'
                  : 'hover:border-ocean/35 hover:shadow-[0_18px_36px_-28px_rgba(15,76,92,0.4)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`chip ${selected ? 'bg-ocean text-white' : 'bg-mist text-muted'}`}>{t.stayNames[tier.name] ?? tier.name}</span>
                {selected ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ocean">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.selected}
                  </span>
                ) : (
                  <span className="text-[0.68rem] font-medium text-muted">{t.stay.tapToChoose}</span>
                )}
              </div>

              <h3 className="mt-3 font-display text-lg leading-snug font-bold text-ink">{tier.label}</h3>
              <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-muted">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
                {tier.area}
              </p>

              <div className="mt-3 rounded-2xl border border-line bg-mist/55 p-3.5">
                <p className="text-[0.64rem] font-bold tracking-[0.08em] text-muted uppercase">{t.stay.roomRateApprox}</p>
                <p className="mt-1 font-display text-xl leading-tight font-extrabold text-ocean-deep num">
                  {formatINR(tier.roomRateMin)} – {formatINR(tier.roomRateMax)}
                </p>
                <p className="text-[0.68rem] text-muted">{t.stay.perRoomPerNight}</p>
                <p className="mt-2 border-t border-line pt-2 text-xs leading-relaxed text-muted num">
                  {t.stay.yourShare(formatINR(stayShare(tier)), nights)}
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                <span className="font-semibold text-ink">{t.stay.bestFor} </span>
                {tier.bestFor}
              </p>

              <ul className="mt-3 space-y-1.5">
                {tier.amenities.map((amenity) => (
                  <li key={amenity} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" aria-hidden="true" />
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex-1 space-y-2 border-t border-line pt-3 text-xs leading-relaxed">
                <p className="text-muted">
                  <span className="font-semibold text-ink">{t.stay.ratingCheck} </span>
                  {tier.ratingGuidance}
                </p>
                <p className="text-muted">
                  <span className="font-semibold text-ink">{t.stay.bookingNote} </span>
                  {tier.bookingNote}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        aria-pressed={inputs.noStay}
        onClick={() => setInputs((previous) => ({ ...previous, noStay: true }))}
        className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
          inputs.noStay ? 'border-ocean/60 bg-ocean/[0.045] ring-2 ring-ocean/15' : 'border-line bg-white hover:border-ocean/35'
        }`}
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${inputs.noStay ? 'bg-ocean text-white' : 'bg-mist text-ocean'}`} aria-hidden="true">
          <BedDouble className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-bold text-ink">{t.stay.noStayTitle}</span>
            {inputs.noStay && <span className="chip bg-ocean text-white">{t.selected}</span>}
          </span>
          <span className="mt-1 block text-xs leading-relaxed text-muted">{t.stay.noStayDesc}</span>
        </span>
      </button>

      <Notice tone="muted">{t.stay.notice}</Notice>
    </div>
  );
}

/* ================================ Vlogs & Guides =========================== */

const LINK_ICON: Record<NonNullable<QuickLink['icon']>, LucideIcon> = {
  youtube: PlayCircle,
  search: Search,
  map: MapPin,
  train: Train,
  bus: Bus,
  route: Route,
};

const LINK_STYLES: Record<NonNullable<QuickLink['icon']>, string> = {
  youtube: 'bg-red-50 text-red-600',
  search: 'bg-ocean/10 text-ocean',
  map: 'bg-emerald-50 text-emerald-700',
  train: 'bg-violet-50 text-violet-700',
  bus: 'bg-blue-50 text-blue-700',
  route: 'bg-sky-50 text-sky-700',
};

const CHECKLIST_ICON: LucideIcon[] = [Backpack, ShieldAlert, Ticket];
const CHECKLIST_STYLE = ['bg-ocean/10 text-ocean', 'bg-amber-50 text-amber-700', 'bg-violet-50 text-violet-700'];

interface GuidesTabProps {
  plan: TripPlan;
  request: TripRequest;
  recentGuides: GuideCard[];
  dataSource: 'grounded' | 'estimated' | 'fallback';
}

export function GuidesTab({ plan, request, recentGuides, dataSource }: GuidesTabProps) {
  const { language, t } = useLanguage();
  const guides = recentGuides.filter((guide) => isSafeHttpUrl(guide.url));
  const freshLinks = buildFreshResultLinks(request, language).filter((link) => isSafeHttpUrl(link.url));
  const primaryLinks = freshLinks.slice(0, 3);
  const bookingLinks = freshLinks.slice(3, 6);

  const officialLinks: QuickLink[] = [];
  const seenUrls = new Set<string>();
  for (const link of [irctcLink(language), ntesLink(language), ...plan.officialLinks]) {
    if (!isSafeHttpUrl(link.url)) continue;
    const key = link.url.replace(/\/$/, '').toLowerCase();
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    officialLinks.push({ label: link.label, url: link.url, note: hostnameOf(link.url) });
  }

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow={t.guides.eyebrow} title={t.guides.title} subtitle={t.guides.subtitle} />

      {guides.length > 0 ? (
        <section className="card p-4 sm:p-5" aria-label={t.guides.verifiedTitle}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">{t.guides.verifiedTitle}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.guides.verifiedSubtitle}</p>
            </div>
            <span className="chip border border-emerald-200 bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.guides.groundedChip}
            </span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {guides.map((guide) => (
              <a
                key={guide.url}
                href={guide.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-line bg-white p-4 transition-colors hover:border-ocean/40 hover:bg-ocean/[0.025]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="chip bg-emerald-50 text-emerald-700">{guide.kind}</span>
                  <span className="truncate text-[0.68rem] font-medium text-muted">{guide.source}</span>
                </div>
                <h4 className="mt-2.5 font-display text-base leading-snug font-bold text-ink group-hover:text-ocean-deep">{guide.title}</h4>
                {guide.snippet && <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{guide.snippet}</p>}
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ocean">
                  {t.guides.openLiveSource}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <section
          className="card overflow-hidden border-ocean/20 bg-gradient-to-br from-ocean/[0.065] via-white to-coral/[0.055] p-4 sm:p-5"
          aria-label={t.guides.openFreshTitle}
        >
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ocean text-white" aria-hidden="true">
              <PlayCircle className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-extrabold text-ocean-deep">{t.guides.openFreshTitle}</h3>
                <span className="chip border border-ocean/15 bg-white/75 text-ocean">{t.guides.noInventedChip}</span>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
                {dataSource === 'estimated' ? t.guides.openFreshEstimated : t.guides.openFreshNoUrls} {t.guides.openFreshCommon}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 md:grid-cols-3">
            {primaryLinks.map((link) => {
              const iconKey = link.icon ?? 'search';
              const Icon = LINK_ICON[iconKey];
              return (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-3.5 transition-colors hover:border-ocean/40 hover:shadow-[0_14px_28px_-24px_rgba(15,76,92,0.5)]"
                >
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${LINK_STYLES[iconKey]}`} aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-1.5 text-sm leading-snug font-semibold text-ink group-hover:text-ocean-deep">
                      {link.label}
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-55" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{link.note}</span>
                  </span>
                </a>
              );
            })}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {bookingLinks.map((link) => {
              const iconKey = link.icon ?? 'search';
              const Icon = LINK_ICON[iconKey];
              return (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-ocean/40 hover:bg-white"
                >
                  <Icon className={`h-4 w-4 shrink-0 ${iconKey === 'train' ? 'text-violet-600' : iconKey === 'bus' ? 'text-blue-600' : 'text-ocean'}`} aria-hidden="true" />
                  <span className="flex-1">{link.label}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Practical checklist */}
      <section aria-label={t.guides.checklistTitle}>
        <div className="mb-3">
          <h3 className="font-display text-lg font-bold text-ink">{t.guides.checklistTitle}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.guides.checklistSubtitle}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {plan.checklist.map((group, index) => {
            const Icon = CHECKLIST_ICON[index] ?? Backpack;
            const title = t.checklistTitles[group.title] ?? group.title;
            return (
              <article key={group.title} className="card h-full p-4 print-break-avoid sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${CHECKLIST_STYLE[index] ?? CHECKLIST_STYLE[0]}`} aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h4 className="font-display text-base leading-snug font-bold text-ink">{title}</h4>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* Official links */}
      <section className="card p-4 sm:p-5" aria-label={t.guides.officialTitle}>
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
            <Wallet className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{t.guides.officialTitle}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.guides.officialSubtitle}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {officialLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ocean/40 hover:bg-mist/50"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mist text-ocean" aria-hidden="true">
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate group-hover:text-ocean-deep">{link.label}</span>
                <span className="block truncate text-[0.68rem] font-normal text-muted">{link.note ?? hostnameOf(link.url)}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <Notice tone="muted">{t.guides.notice}</Notice>
    </div>
  );
}
