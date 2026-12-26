import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Language } from '../types.js';
import { DEFAULT_LANGUAGE, LANGUAGE_OPTIONS, getStrings, normalizeLanguage, type Strings } from './translations.js';

const STORAGE_KEY = 'safareasy:lang';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Strings;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: DEFAULT_LANGUAGE,
  setLanguage: () => {},
  t: getStrings(DEFAULT_LANGUAGE),
});

function readStoredLanguage(): Language {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeLanguage(raw) : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  const setLanguage = (next: Language) => {
    const clean = normalizeLanguage(next);
    setLanguageState(clean);
    try {
      window.localStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // Ignore storage errors (private mode, blocked storage).
    }
  };

  const t = useMemo(() => getStrings(language), [language]);

  useEffect(() => {
    const meta = LANGUAGE_OPTIONS.find((item) => item.id === language);
    document.documentElement.lang = meta?.htmlLang ?? 'hi';
    document.title = t.pageTitle;
  }, [language, t.pageTitle]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
