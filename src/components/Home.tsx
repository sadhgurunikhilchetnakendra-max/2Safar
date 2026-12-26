import { motion, useReducedMotion } from 'framer-motion';
import type { TripRequest } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TripForm } from './TripForm';

interface HomeProps {
  onSubmit: (request: TripRequest) => void;
  pending: boolean;
  initialRequest: TripRequest | null;
}

export function Home({ onSubmit, pending, initialRequest }: HomeProps) {
  const reduceMotion = useReducedMotion();
  const { t } = useLanguage();

  return (
    <div className="home-mesh flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 pt-6 pb-2 sm:pt-8">
        <Logo />
        <LanguageSwitcher />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 pt-5 pb-12 sm:px-6 sm:pt-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="mb-6 text-center"
        >
          <h1 className="font-display text-[2rem] leading-[1.2] font-extrabold tracking-[-0.025em] text-ocean-deep sm:text-[2.75rem]">
            {t.home.headline}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted sm:text-base">
            {t.home.subtitle}
          </p>
        </motion.div>

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
          className="card relative z-20 overflow-visible p-5 sm:p-7"
          aria-label={t.home.cardAria}
        >
          <TripForm
            initial={initialRequest}
            onSubmit={onSubmit}
            submitLabel={t.home.submit}
            idPrefix="home"
            pending={pending}
          />
        </motion.section>

        <p className="mx-auto mt-5 max-w-xl text-center text-xs leading-relaxed text-muted">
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
