import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, ChevronDown, IndianRupee, LoaderCircle } from 'lucide-react';
import type { TravelStyle, TripRequest } from '../types';
import { BUDGET_STYLES, nightsForDays, sanitizeTripRequest } from '../lib/trip';
import { LocationInput } from './LocationInput';

interface TripFormProps {
  initial?: Partial<TripRequest> | null;
  submitLabel: string;
  onSubmit: (request: TripRequest) => void;
  idPrefix: string;
  pending?: boolean;
  compact?: boolean;
}

interface FormErrors {
  from?: string;
  to?: string;
  budget?: string;
  general?: string;
}

const STYLE_HINTS: Record<TravelStyle, string> = {
  Budget: '0.85×',
  Balanced: '1.0×',
  Comfort: '1.3×',
};

const TRAVELER_OPTIONS = Array.from({ length: 30 }, (_, index) => index + 1);
const DAY_OPTIONS = Array.from({ length: 14 }, (_, index) => index + 1);

export function TripForm({ initial, submitLabel, onSubmit, idPrefix, pending = false, compact = false }: TripFormProps) {
  const [from, setFrom] = useState(initial?.from ?? '');
  const [to, setTo] = useState(initial?.to ?? '');
  const [travelers, setTravelers] = useState(initial?.travelers ?? 2);
  const [budget, setBudget] = useState(initial?.budgetPerPerson ? String(initial.budgetPerPerson) : '');
  const [days, setDays] = useState(initial?.days ?? 3);
  const [style, setStyle] = useState<TravelStyle>(initial?.style ?? 'Balanced');
  const [errors, setErrors] = useState<FormErrors>({});

  const nights = nightsForDays(days);

  const handleBudget = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').slice(0, 7).replace(/^0+(?=\d)/, '');
    setBudget(digits);
    if (errors.budget || errors.general) setErrors((previous) => ({ ...previous, budget: undefined, general: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const cleanFrom = from.replace(/\s+/g, ' ').trim();
    const cleanTo = to.replace(/\s+/g, ' ').trim();

    if (cleanFrom.length < 2) nextErrors.from = 'Enter a starting city, town, station or temple.';
    if (cleanTo.length < 2) nextErrors.to = 'Enter a destination city, town, station or temple.';
    if (cleanFrom.length >= 2 && cleanTo.length >= 2 && cleanFrom.toLowerCase() === cleanTo.toLowerCase()) {
      nextErrors.to = 'Destination must be different from origin.';
    }

    const budgetNumber = Number(budget);
    if (!budget || !Number.isFinite(budgetNumber) || budgetNumber < 500 || budgetNumber > 500000) {
      nextErrors.budget = 'Enter a budget between ₹500 and ₹5,00,000 per person.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const request = sanitizeTripRequest({ from: cleanFrom, to: cleanTo, travelers, budgetPerPerson: budgetNumber, days, style });
    if (!request) {
      setErrors({ general: 'Please check the trip details and try again.' });
      return;
    }

    setErrors({});
    onSubmit(request);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <LocationInput
            id={`${idPrefix}-from`}
            label="From"
            value={from}
            onChange={(next) => {
              setFrom(next);
              if (errors.from || errors.general) setErrors((previous) => ({ ...previous, from: undefined, general: undefined }));
            }}
            placeholder="Starting city, town or station"
            error={Boolean(errors.from)}
            describedBy={errors.from ? `${idPrefix}-from-error` : undefined}
          />
          {errors.from && (
            <p id={`${idPrefix}-from-error`} role="alert" className="mt-1.5 text-xs font-medium text-over">
              {errors.from}
            </p>
          )}
        </div>

        <div>
          <LocationInput
            id={`${idPrefix}-to`}
            label="To"
            value={to}
            onChange={(next) => {
              setTo(next);
              if (errors.to || errors.general) setErrors((previous) => ({ ...previous, to: undefined, general: undefined }));
            }}
            placeholder="Destination city, town or temple"
            error={Boolean(errors.to)}
            describedBy={errors.to ? `${idPrefix}-to-error` : undefined}
          />
          {errors.to && (
            <p id={`${idPrefix}-to-error`} role="alert" className="mt-1.5 text-xs font-medium text-over">
              {errors.to}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idPrefix}-travelers`} className="s-label">
            Travelers
          </label>
          <div className="relative">
            <select
              id={`${idPrefix}-travelers`}
              className="field num"
              value={travelers}
              onChange={(event) => setTravelers(Number(event.target.value))}
            >
              {TRAVELER_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? 'traveler' : 'travelers'}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-budget`} className="s-label">
            Budget per person in ₹
          </label>
          <div className="relative">
            <IndianRupee className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ocean" aria-hidden="true" />
            <input
              id={`${idPrefix}-budget`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="field num pl-9"
              placeholder="e.g. 8000"
              value={budget}
              onChange={(event) => handleBudget(event.target.value)}
              aria-invalid={Boolean(errors.budget)}
              aria-describedby={errors.budget ? `${idPrefix}-budget-error` : `${idPrefix}-budget-hint`}
            />
          </div>
          {errors.budget ? (
            <p id={`${idPrefix}-budget-error`} role="alert" className="mt-1.5 text-xs font-medium text-over">
              {errors.budget}
            </p>
          ) : (
            <p id={`${idPrefix}-budget-hint`} className="mt-1.5 text-[0.7rem] leading-4 text-muted">
              ₹500 – ₹5,00,000 per person
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-days`} className="s-label">
            Days
          </label>
          <div className="relative">
            <select
              id={`${idPrefix}-days`}
              className="field num"
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
            >
              {DAY_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? 'day' : 'days'}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-[0.7rem] leading-4 text-muted num">
            {nights} {nights === 1 ? 'night' : 'nights'} for costing
          </p>
        </div>
      </div>

      <div>
        <p id={`${idPrefix}-style-label`} className="s-label">
          Travel style
        </p>
        <div role="group" aria-labelledby={`${idPrefix}-style-label`} className="flex flex-wrap gap-2">
          {BUDGET_STYLES.map((option) => {
            const active = option === style;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setStyle(option)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-ocean bg-ocean text-white shadow-[0_10px_22px_-14px_rgba(11,110,117,0.9)]'
                    : 'border-line bg-white text-ink hover:border-ocean/40 hover:bg-ocean/5'
                }`}
              >
                {option}
                <span className={`num text-[0.68rem] font-semibold ${active ? 'text-white/75' : 'text-muted'}`}>
                  {STYLE_HINTS[option]}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[0.7rem] leading-4 text-muted">
          Style scales food, local travel and entries. Transport and stay follow your chosen route and tier.
        </p>
      </div>

      {errors.general && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errors.general}
        </p>
      )}

      <button type="submit" className="btn btn-primary min-h-[3.25rem] w-full px-5 py-3 text-base font-bold" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            Building your plan…
          </>
        ) : (
          <>
            {submitLabel}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
