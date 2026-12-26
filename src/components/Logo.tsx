import { Compass } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LogoProps {
  onClick?: () => void;
  compact?: boolean;
  light?: boolean;
}

export function Logo({ onClick, compact = false, light = false }: LogoProps) {
  const { t } = useLanguage();
  const content = (
    <>
      <span
        className={`grid place-items-center rounded-xl bg-gradient-to-br from-ocean-bright to-ocean-deep text-white shadow-[0_10px_20px_-10px_rgba(15,76,92,0.8)] ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        }`}
        aria-hidden="true"
      >
        <Compass className={compact ? 'h-5 w-5' : 'h-6 w-6'} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col items-start leading-none">
        <span
          className={`font-display font-extrabold tracking-[-0.03em] ${compact ? 'text-[1.05rem]' : 'text-[1.3rem]'} ${
            light ? 'text-white' : 'text-ocean-deep'
          }`}
        >
          Safar<span className="text-coral">Easy</span>
        </span>
        {!compact && (
          <span className={`mt-1 text-[0.66rem] font-medium tracking-[0.12em] ${light ? 'text-white/65' : 'text-muted'}`}>
            {t.tagline}
          </span>
        )}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="inline-flex items-center gap-2.5 rounded-xl text-left" aria-label="SafarEasy home">
        {content}
      </button>
    );
  }

  return <div className="inline-flex items-center gap-2.5">{content}</div>;
}
