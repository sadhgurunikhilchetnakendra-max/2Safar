import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, LoaderCircle } from 'lucide-react';
import type { TripRequest } from '../types';
import { formatINR } from '../lib/format';

interface LoadingScreenProps {
  request: TripRequest;
}

export function LoadingScreen({ request }: LoadingScreenProps) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const steps = [
    `Mapping the route from ${request.from.split(',')[0]} to ${request.to.split(',')[0]}`,
    'Comparing bus, train, cab and auto options',
    'Shaping a calm day-by-day pace with local food and stays',
    'Doing the budget math carefully',
  ];

  useEffect(() => {
    const timer = window.setInterval(() => setStep((previous) => Math.min(previous + 1, steps.length - 1)), 2600);
    return () => window.clearInterval(timer);
    // The step list is derived from the request and stays stable for this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="home-mesh flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card w-full max-w-md p-6 text-center sm:p-8"
      >
        <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-ocean-bright to-ocean-deep text-white shadow-[0_18px_36px_-18px_rgba(15,76,92,0.9)]">
          <Compass className="h-8 w-8" aria-hidden="true" />
          {!reduceMotion && (
            <motion.span
              className="absolute -inset-2 rounded-[1.4rem] border border-ocean/25"
              animate={{ scale: [1, 1.12, 1], opacity: [0.7, 0.2, 0.7] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            />
          )}
        </div>

        <h1 className="mt-5 font-display text-xl font-extrabold text-ocean-deep sm:text-2xl">Building one calm plan…</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {request.days} {request.days === 1 ? 'day' : 'days'} · {request.travelers} {request.travelers === 1 ? 'traveler' : 'travelers'} · target {formatINR(request.budgetPerPerson)} per person
        </p>

        <div className="mt-6 rounded-2xl border border-line bg-mist/70 px-4 py-4 text-left" aria-live="polite">
          <div className="flex items-start gap-3">
            <LoaderCircle className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-ocean" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{steps[step]}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                This can take a few seconds. SafarEasy first tries live web sources, then falls back to a fast AI estimate.
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-1.5" aria-hidden="true">
            {steps.map((item, index) => (
              <span
                key={item}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${index <= step ? 'bg-ocean' : 'bg-line'}`}
              />
            ))}
          </div>
        </div>

        <p className="mt-4 text-[0.7rem] leading-relaxed text-muted">
          All fares, timings and tariffs are approximate. Nothing is booked by SafarEasy.
        </p>
      </motion.div>
    </div>
  );
}
