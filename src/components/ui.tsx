import type { ReactNode } from 'react';
import type { BudgetStatus } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { AlertCircle } from 'lucide-react';

const TONE_CLASSES: Record<BudgetStatus['tone'], string> = {
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  over: 'border-red-200 bg-red-50 text-red-700',
};

const DOT_CLASSES: Record<BudgetStatus['tone'], string> = {
  ok: 'bg-ok',
  warning: 'bg-warn',
  over: 'bg-over',
};

export function StatusPill({ status, className = '' }: { status: BudgetStatus; className?: string }) {
  const { t } = useLanguage();
  return (
    <span className={`chip border ${TONE_CLASSES[status.tone]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[status.tone]}`} aria-hidden="true" />
      {t.status[status.label]}
    </span>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function SectionHeading({ eyebrow, title, subtitle, right }: SectionHeadingProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[0.68rem] font-bold tracking-[0.18em] text-ocean uppercase">{eyebrow}</p>}
        <h2 className="font-display text-[1.35rem] leading-tight font-bold text-ink sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function Notice({
  children,
  tone = 'ocean',
  className = '',
}: {
  children: ReactNode;
  tone?: 'ocean' | 'amber' | 'muted';
  className?: string;
}) {
  const tones = {
    ocean: 'border-ocean/15 bg-ocean/[0.055] text-ocean-deep',
    amber: 'border-amber-200 bg-amber-50/80 text-amber-900',
    muted: 'border-line bg-mist text-muted',
  };
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${tones[tone]} ${className}`}>
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white/70 px-5 py-8 text-center">
      <p className="font-display text-base font-bold text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted">{text}</p>
    </div>
  );
}

export function StepBadge({ step }: { step: number }) {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ocean text-sm font-bold text-white num" aria-hidden="true">
      {step}
    </span>
  );
}
