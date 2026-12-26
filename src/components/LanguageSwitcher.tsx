import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language / भाषा"
      className={`inline-flex items-center gap-0.5 rounded-full border border-line bg-white/90 p-0.5 shadow-sm backdrop-blur-sm ${
        compact ? 'text-[0.68rem]' : 'text-xs'
      }`}
    >
      <Globe className="ml-1.5 mr-0.5 h-3.5 w-3.5 shrink-0 text-ocean" aria-hidden="true" />
      {LANGUAGE_OPTIONS.map((option) => {
        const active = language === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => setLanguage(option.id)}
            className={`min-h-7 rounded-full px-2.5 py-1 font-semibold transition-colors ${
              active
                ? 'bg-ocean text-white shadow-xs'
                : 'text-muted hover:bg-mist hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
