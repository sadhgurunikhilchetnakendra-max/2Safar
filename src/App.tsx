import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, PlanResponse, TripRequest } from './types';
import { useLanguage } from './i18n/LanguageContext';
import { getStrings } from './i18n/translations';
import { buildTripKey, sanitizeTripRequest } from './lib/trip';
import { buildFallbackLinks } from './lib/links';
import { Home } from './components/Home';
import { LoadingScreen } from './components/LoadingScreen';
import { FallbackCard } from './components/FallbackCard';
import { Dashboard } from './components/Dashboard';

type View = 'home' | 'loading' | 'dashboard' | 'fallback';

function createClientFallback(request: TripRequest, debugStatus: string, debugReason: string, reason: string, language: Language): PlanResponse {
  const strings = getStrings(language);
  return {
    plan: null,
    dataSource: 'fallback',
    usedFallbackLinksOnly: true,
    recentGuides: [],
    recentSources: [],
    debugStatus,
    debugReason,
    language,
    fallback: {
      title: strings.fallback.defaultTitle,
      reason,
      links: buildFallbackLinks(request, language),
    },
  };
}

function readSessionCache(key: string): PlanResponse | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlanResponse;
    if (
      parsed &&
      parsed.plan &&
      !parsed.usedFallbackLinksOnly &&
      Array.isArray(parsed.plan.howToReach) &&
      Array.isArray(parsed.plan.stayTiers) &&
      Array.isArray(parsed.plan.itinerary)
    ) {
      return { ...parsed, cached: true };
    }
  } catch {
    // Ignore unavailable or corrupt session storage.
  }
  return null;
}

function writeSessionCache(key: string, response: PlanResponse): void {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(response));
  } catch {
    // Storage can be full or disabled; caching is optional.
  }
}

export default function App() {
  const { language, t } = useLanguage();
  const [view, setView] = useState<View>('home');
  const [request, setRequest] = useState<TripRequest | null>(null);
  const [response, setResponse] = useState<PlanResponse | null>(null);
  const [initialRequest, setInitialRequest] = useState<TripRequest | null>(null);
  const requestControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    return () => {
      requestControllerRef.current?.abort();
    };
  }, []);

  const requestPlan = useCallback(async (rawRequest: TripRequest, options: { skipCache?: boolean; langOverride?: Language } = {}) => {
    const activeLang = options.langOverride ?? language;
    const clean = sanitizeTripRequest({ ...rawRequest, language: activeLang });
    if (!clean) return;

    requestControllerRef.current?.abort();
    const controller = new AbortController();
    requestControllerRef.current = controller;
    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;
    const isCurrent = () => requestSeqRef.current === seq && !controller.signal.aborted;

    setRequest(clean);
    setInitialRequest(clean);
    setResponse(null);
    setView('loading');
    window.scrollTo({ top: 0, behavior: 'auto' });

    const key = buildTripKey(clean);
    if (!options.skipCache) {
      const cached = readSessionCache(key);
      if (cached) {
        setResponse(cached);
        setView('dashboard');
        return;
      }
    }

    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(clean),
        signal: controller.signal,
      });

      const text = await res.text();
      if (!isCurrent()) return;
      let data: unknown = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = null;
      }

      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        setResponse(
          createClientFallback(
            clean,
            'client_bad_response',
            `The server returned a non-JSON response (HTTP ${res.status}).`,
            getStrings(activeLang).fallback.badResponseReason,
            activeLang,
          ),
        );
        setView('fallback');
        return;
      }

      const payload = data as Partial<PlanResponse> & { error?: string };

      if (!res.ok && !payload.fallback) {
        const isRateLimited = res.status === 429;
        const reason = isRateLimited
          ? payload.error || 'Too many requests. Please wait a minute and try again.'
          : payload.error || `The planner server returned HTTP ${res.status}.`;
        setResponse(createClientFallback(clean, isRateLimited ? 'client_rate_limited' : `http_${res.status}`, reason, reason, activeLang));
        setView('fallback');
        return;
      }

      if (payload.usedFallbackLinksOnly || !payload.plan) {
        const strings = getStrings(activeLang);
        const fallbackResponse: PlanResponse = {
          plan: null,
          dataSource: 'fallback',
          usedFallbackLinksOnly: true,
          recentGuides: [],
          recentSources: [],
          debugStatus: payload.debugStatus || 'fallback',
          debugReason: payload.debugReason || 'The server did not return a usable plan.',
          language: payload.language ?? activeLang,
          fallback: payload.fallback ?? {
            title: strings.fallback.defaultTitle,
            reason: strings.fallback.defaultReason,
            links: buildFallbackLinks(clean, activeLang),
          },
        };
        setResponse(fallbackResponse);
        setView('fallback');
        return;
      }

      const ready: PlanResponse = {
        plan: payload.plan,
        defaultBudget: payload.defaultBudget,
        dataSource: payload.dataSource === 'grounded' ? 'grounded' : 'estimated',
        usedFallbackLinksOnly: false,
        recentGuides: Array.isArray(payload.recentGuides) ? payload.recentGuides : [],
        recentSources: Array.isArray(payload.recentSources) ? payload.recentSources : [],
        debugStatus: payload.debugStatus || 'estimated',
        debugReason: payload.debugReason,
        cached: Boolean(payload.cached),
        model: payload.model,
        language: payload.language ?? activeLang,
      };
      writeSessionCache(key, ready);
      setResponse(ready);
      setView('dashboard');
    } catch (error) {
      if (!isCurrent()) return;
      const isAbort = (error as { name?: string })?.name === 'AbortError';
      if (isAbort) return;
      setResponse(
        createClientFallback(
          clean,
          'client_network_error',
          error instanceof Error ? error.message : 'Network request failed.',
          t.fallback.networkErrorReason,
          activeLang,
        ),
      );
      setView('fallback');
    }
  }, [language, t.fallback.networkErrorReason]);

  const handleHome = useCallback(() => {
    requestControllerRef.current?.abort();
    requestSeqRef.current += 1;
    if (request) setInitialRequest(request);
    setView('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [request]);

  if (view === 'loading' && request) {
    return <LoadingScreen request={request} />;
  }

  if (view === 'fallback' && response && request) {
    return (
      <FallbackCard
        response={response}
        request={request}
        onRetry={() => {
          void requestPlan(request, { skipCache: true, langOverride: language });
        }}
        onEdit={handleHome}
        onHome={handleHome}
      />
    );
  }

  if (view === 'dashboard' && response && response.plan && request && !response.usedFallbackLinksOnly) {
    return (
      <Dashboard
        key={buildTripKey(request)}
        plan={response.plan}
        response={response}
        request={request}
        onEdit={(nextRequest) => {
          void requestPlan(nextRequest, { langOverride: language });
        }}
        onRegenerateLanguage={(nextLang) => {
          void requestPlan(request, { skipCache: true, langOverride: nextLang });
        }}
        onHome={handleHome}
      />
    );
  }

  return (
    <Home
      initialRequest={initialRequest}
      pending={false}
      onSubmit={(nextRequest) => {
        void requestPlan(nextRequest, { langOverride: language });
      }}
    />
  );
}
