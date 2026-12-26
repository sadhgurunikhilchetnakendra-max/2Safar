import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Bus,
  ChevronDown,
  ExternalLink,
  MapPin,
  PlayCircle,
  RefreshCw,
  Route,
  Search,
  Train,
} from 'lucide-react';
import type { PlanResponse, QuickLink, TripRequest } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { buildFallbackLinks, shortPlace } from '../lib/links';
import { formatINR } from '../lib/format';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';

interface FallbackCardProps {
  response: PlanResponse;
  request: TripRequest;
  onRetry: () => void;
  onEdit: () => void;
  onHome: () => void;
  retrying?: boolean;
}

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

export function FallbackCard({ response, request, onRetry, onEdit, onHome, retrying = false }: FallbackCardProps) {
  const { language, t } = useLanguage();
  const [openDetails, setOpenDetails] = useState(false);
  const links = buildFallbackLinks(request, language);
  const matchesLanguage = response.language === language;
  const reason = (matchesLanguage && response.fallback?.reason) || t.fallback.defaultReason;
  const title = (matchesLanguage && response.fallback?.title) || t.fallback.defaultTitle;

  return (
    <div className="home-mesh min-h-dvh">
      <header className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 pt-5 pb-3 sm:px-6 sm:pt-7">
        <Logo onClick={onHome} compact />
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitcher compact />
          <button type="button" onClick={onHome} className="btn btn-ghost min-h-10 px-3.5 text-xs">
            {t.fallback.newSearch}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pt-3 pb-14 sm:px-6">
        <div className="card overflow-hidden p-5 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-700" aria-hidden="true">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.68rem] font-bold tracking-[0.18em] text-coral-dark uppercase">{t.fallback.eyebrow}</p>
              <h1 className="mt-1 font-display text-2xl leading-tight font-extrabold text-ink sm:text-[1.75rem]">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">{reason}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-2 rounded-2xl border border-line bg-mist/70 p-3.5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-[0.68rem] font-semibold tracking-wide text-muted uppercase">{t.fallback.route}</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {shortPlace(request.from)} → {shortPlace(request.to)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold tracking-wide text-muted uppercase">{t.fallback.trip}</dt>
              <dd className="mt-0.5 font-semibold text-ink num">
                {request.days} {request.days === 1 ? t.form.dayOne : t.form.dayMany} · {request.travelers} {request.travelers === 1 ? t.form.travelerOne : t.form.travelerMany}
              </dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold tracking-wide text-muted uppercase">{t.fallback.target}</dt>
              <dd className="mt-0.5 font-semibold text-ink num">{formatINR(request.budgetPerPerson)} / {t.perPerson}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button type="button" onClick={onRetry} disabled={retrying} className="btn btn-primary">
              <RefreshCw className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`} aria-hidden="true" />
              {retrying ? t.fallback.retrying : t.fallback.retry}
            </button>
            <button type="button" onClick={onEdit} className="btn btn-ghost">
              {t.fallback.editDetails}
            </button>
          </div>

          <div className="mt-7 border-t border-line pt-5">
            <h2 className="font-display text-lg font-bold text-ink">{t.fallback.checkLiveTitle}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{t.fallback.checkLiveSubtitle}</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {links.map((link) => {
                const iconKey = link.icon ?? 'search';
                const Icon = LINK_ICON[iconKey];
                return (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3 rounded-2xl border border-line bg-white p-3.5 transition-colors hover:border-ocean/35 hover:bg-ocean/[0.03]"
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${LINK_STYLES[iconKey]}`} aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-ocean-deep">
                        {link.label}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-55" aria-hidden="true" />
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{link.note}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setOpenDetails((previous) => !previous)}
              aria-expanded={openDetails}
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-ink"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openDetails ? 'rotate-180' : ''}`} aria-hidden="true" />
              {t.fallback.technicalDetails}
            </button>
            {openDetails && (
              <dl className="mt-2.5 space-y-2 rounded-xl border border-line bg-mist/70 p-3.5 text-xs">
                <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-3">
                  <dt className="font-semibold text-muted">{t.fallback.status}</dt>
                  <dd className="font-mono text-[0.7rem] break-words text-ink">{response.debugStatus}</dd>
                </div>
                <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-3">
                  <dt className="font-semibold text-muted">{t.fallback.reason}</dt>
                  <dd className="break-words text-ink">{response.debugReason ?? t.fallback.noDetail}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-[0.7rem] leading-relaxed text-muted">{t.fallback.footer}</p>
      </main>
    </div>
  );
}
