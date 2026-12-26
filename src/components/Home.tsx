import { useCallback, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MessageSquareText, SlidersHorizontal } from 'lucide-react';
import type { TripRequest } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { getInteractiveStrings } from '../i18n/interactiveStrings';
import { detectTripMood } from '../lib/themeMood';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TripForm } from './TripForm';
import { MadLibsBuilder } from './interactive/MadLibsBuilder';

interface HomeProps {
  onSubmit: (request: TripRequest) => void;
  pending: boolean;
  initialRequest: TripRequest | null;
}

export function Home({ onSubmit, pending, initialRequest }: HomeProps) {
  const reduceMotion = useReducedMotion();
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language);
  const [builderMode, setBuilderMode] = useState<'sentence' | 'classic'>('sentence');
  const [draft, setDraft] = useState<Partial<TripRequest>>(
    () =>
      initialRequest ?? {
        from: 'Pune',
        to: 'Shirdi',
        travelers: 2,
        days: 2,
        budgetPerPerson: 5000,
        style: 'Balanced',
      },
  );

  const handleDraftChange = useCallback((next: Partial<TripRequest>) => {
    setDraft(next);
  }, []);

  const previewMood = detectTripMood({
    from: draft.from ?? 'Pune',
    to: draft.to || 'India',
    travelers: draft.travelers ?? 2,
    budgetPerPerson: draft.budgetPerPerson ?? 5000,
    days: draft.days ?? 2,
    style: draft.style ?? 'Balanced',
  });

  return (
    <div data-mood={previewMood} className="home-mesh mood-shell flex min-h-dvh w-full max-w-full flex-col overflow-x-clip">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-1 sm:px-5 sm:pt-6">
        <Logo />
        <LanguageSwitcher />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 pt-3 pb-10 sm:px-6 sm:pt-4">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="mb-4 text-center"
        >
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-ocean/20 bg-white/80 px-3 py-1 text-[0.7rem] font-bold text-ocean shadow-xs">
            <span className="h-2 w-2 rounded-full bg-ocean" aria-hidden="true" />
            {s.moods[previewMood]}
          </span>
          <h1 className="font-display text-[1.9rem] leading-[1.18] font-extrabold tracking-[-0.025em] text-ocean-deep sm:text-[2.5rem]">
            {t.home.headline}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[0.92rem] leading-relaxed text-muted sm:text-base">
            {t.home.subtitle}
          </p>
        </motion.div>

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="card relative z-20 overflow-visible p-4 sm:p-6"
          aria-label={t.home.cardAria}
        >
          <div className="mb-3 flex items-center justify-end">
            <div className="inline-flex rounded-full border border-line bg-mist/80 p-1" role="group" aria-label="Builder mode">
              <button
                type="button"
                aria-pressed={builderMode === 'sentence'}
                onClick={() => setBuilderMode('sentence')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  builderMode === 'sentence' ? 'bg-white text-ocean-deep shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                {s.homeMode.sentence}
              </button>
              <button
                type="button"
                aria-pressed={builderMode === 'classic'}
                onClick={() => setBuilderMode('classic')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  builderMode === 'classic' ? 'bg-white text-ocean-deep shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                {s.homeMode.classic}
              </button>
            </div>
          </div>

          {builderMode === 'sentence' ? (
            <MadLibsBuilder
              initial={draft}
              onSubmit={onSubmit}
              pending={pending}
              onDraftChange={handleDraftChange}
            />
          ) : (
            <TripForm
              initial={draft}
              onSubmit={onSubmit}
              submitLabel={t.home.submit}
              idPrefix="home"
              pending={pending}
            />
          )}
        </motion.section>

        <p className="mx-auto mt-4 max-w-xl text-center text-xs leading-relaxed text-muted">
          {t.home.disclaimerPrefix}{' '}
          <a className="font-semibold text-ocean underline decoration-ocean/30 underline-offset-2 hover:text-ocean-deep" href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer">
            IRCTC
          </a>
          {t.home.disclaimerMid}{' '}
          <a className="font-semibold text-ocean underline decoration-ocean/30 underline-offset-2 hover:text-ocean-deep" href="https://www.redbus.in/" target="_blank" rel="noopener noreferrer">
            RedBus
          </a>{' '}
          {t.home.disclaimerOr}{' '}
          <a className="font-semibold text-ocean underline decoration-ocean/30 underline-offset-2 hover:text-ocean-deep" href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">
            Google Maps
          </a>{' '}
          {t.home.disclaimerSuffix}
        </p>
      </main>
    </div>
  );
}
