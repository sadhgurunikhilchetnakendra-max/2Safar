import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, IndianRupee, LoaderCircle, Mic, MicOff } from 'lucide-react';
import type { TravelStyle, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { HOME_PRESETS, getInteractiveStrings } from '../../i18n/interactiveStrings';
import { BUDGET_STYLES, nightsForDays, sanitizeTripRequest } from '../../lib/trip';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

interface MadLibsBuilderProps {
  initial?: Partial<TripRequest> | null;
  onSubmit: (request: TripRequest) => void;
  pending: boolean;
  onPresetApplied?: (to: string) => void;
  onDraftChange?: (draft: Partial<TripRequest>) => void;
}

const TRAVELER_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 10, 14];

function parseVoiceTranscript(text: string): Partial<{ from: string; to: string; days: number; travelers: number; budget: string }> {
  const result: Partial<{ from: string; to: string; days: number; travelers: number; budget: string }> = {};
  const cleaned = text.replace(/[,।!?]/g, ' ').replace(/\s+/g, ' ').trim();

  // Route match: "Pune se Shirdi" or "Pune to Shirdi"
  const routeMatch = cleaned.match(/([^\d]+?)\s+(?:se|से|to)\s+([^\d]+?)(?=\s+\d|\s+(?:for|ke|के|in|budget|बजट)|$)/i);
  if (routeMatch) {
    const f = routeMatch[1].replace(/^(?:main|मैं|i want to go from|from|mujhe|मुझे)\s+/i, '').trim();
    const t = routeMatch[2].replace(/\s+(?:jaana|jana|जाना|chahata|chahta|चाहता|hoon|हूँ).*$/i, '').trim();
    if (f.length >= 2) result.from = f;
    if (t.length >= 2) result.to = t;
  }

  const daysMatch = cleaned.match(/(\d{1,2})\s*(?:days?|din|दिन)/i);
  if (daysMatch) {
    const d = Number(daysMatch[1]);
    if (d >= 1 && d <= 14) result.days = d;
  }

  const travelersMatch = cleaned.match(/(\d{1,2})\s*(?:people|persons?|travelers?|log|लोग|यात्री)/i);
  if (travelersMatch) {
    const p = Number(travelersMatch[1]);
    if (p >= 1 && p <= 30) result.travelers = p;
  }

  const budgetMatch = cleaned.match(/(?:₹|rs\.?|rupees?|inr|budget|बजट)?\s*(\d{3,6})\s*(?:₹|rs\.?|rupees?|रुपये|रुपए|inr)?/i);
  if (budgetMatch) {
    const b = Number(budgetMatch[1]);
    if (b >= 500 && b <= 500000) result.budget = String(b);
  }

  return result;
}

export function MadLibsBuilder({ initial, onSubmit, pending, onPresetApplied, onDraftChange }: MadLibsBuilderProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).homeMode;

  const [from, setFrom] = useState(initial?.from ?? 'Pune');
  const [to, setTo] = useState(initial?.to ?? 'Shirdi');
  const [travelers, setTravelers] = useState(initial?.travelers ?? 2);
  const [days, setDays] = useState(initial?.days ?? 2);
  const [budget, setBudget] = useState(initial?.budgetPerPerson ? String(initial.budgetPerPerson) : '5000');
  const [style, setStyle] = useState<TravelStyle>(initial?.style ?? 'Balanced');
  const [error, setError] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const hasSpeechApi =
    typeof window !== 'undefined' &&
    Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition);

  useEffect(() => {
    onPresetApplied?.(to);
  }, [to, onPresetApplied]);

  useEffect(() => {
    onDraftChange?.({
      from,
      to,
      travelers,
      days,
      budgetPerPerson: Number(budget) || undefined,
      style,
    });
  }, [from, to, travelers, days, budget, style, onDraftChange]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const applyPreset = (id: string) => {
    const preset = HOME_PRESETS.find((item) => item.id === id);
    if (!preset) return;
    setFrom(preset.from);
    setTo(preset.to);
    setDays(preset.days);
    setTravelers(preset.travelers);
    setBudget(String(preset.budgetPerPerson));
    setStyle(preset.style);
    setActivePreset(preset.id);
    setError('');
  };

  const toggleVoice = () => {
    if (!hasSpeechApi) return;
    if (voiceActive) {
      recognitionRef.current?.stop();
      setVoiceActive(false);
      return;
    }
    const SpeechCtor = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
    if (!SpeechCtor) return;
    const rec = new SpeechCtor();
    rec.lang = language === 'en' ? 'en-IN' : 'hi-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      const parsed = parseVoiceTranscript(transcript);
      if (parsed.from) setFrom(parsed.from);
      if (parsed.to) setTo(parsed.to);
      if (parsed.days) setDays(parsed.days);
      if (parsed.travelers) setTravelers(parsed.travelers);
      if (parsed.budget) setBudget(parsed.budget);
      setVoiceMsg(transcript ? `“${transcript}”` : s.voiceError);
      setActivePreset(null);
      setError('');
    };
    rec.onerror = () => {
      setVoiceMsg(s.voiceError);
      setVoiceActive(false);
    };
    rec.onend = () => {
      setVoiceActive(false);
    };
    recognitionRef.current = rec;
    setVoiceMsg('');
    setVoiceActive(true);
    try {
      rec.start();
    } catch {
      setVoiceActive(false);
      setVoiceMsg(s.voiceError);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanFrom = from.replace(/\s+/g, ' ').trim();
    const cleanTo = to.replace(/\s+/g, ' ').trim();
    const budgetNumber = Number(budget);

    if (cleanFrom.length < 2) {
      setError(t.form.errFrom);
      return;
    }
    if (cleanTo.length < 2) {
      setError(t.form.errTo);
      return;
    }
    if (cleanFrom.toLowerCase() === cleanTo.toLowerCase()) {
      setError(t.form.errSamePlace);
      return;
    }
    if (!budget || !Number.isFinite(budgetNumber) || budgetNumber < 500 || budgetNumber > 500000) {
      setError(t.form.errBudget);
      return;
    }

    const request = sanitizeTripRequest({
      from: cleanFrom,
      to: cleanTo,
      travelers,
      budgetPerPerson: budgetNumber,
      days,
      style,
      language,
    });
    if (!request) {
      setError(t.form.errGeneral);
      return;
    }
    setError('');
    onSubmit(request);
  };

  const nights = nightsForDays(days);
  const pillInputCls =
    'inline-flex h-11 w-[7.5rem] min-w-0 max-w-full rounded-2xl border-2 border-ocean/25 bg-ocean/[0.045] px-2.5 text-center font-display text-base font-bold text-ocean-deep transition-colors placeholder:font-medium placeholder:text-muted/65 hover:border-ocean/45 focus:border-ocean focus:bg-white focus:outline-none sm:h-12 sm:w-auto sm:min-w-[7.5rem] sm:max-w-[13rem] sm:px-3 sm:text-xl';
  const pillSelectCls =
    'inline-flex h-11 max-w-full cursor-pointer rounded-2xl border-2 border-ocean/25 bg-ocean/[0.045] px-2.5 text-center font-display text-base font-bold text-ocean-deep transition-colors hover:border-ocean/45 focus:border-ocean focus:bg-white focus:outline-none sm:h-12 sm:px-3 sm:text-xl';

  const parts = s.sentenceParts;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* 1-Tap Popular Preset Chips */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.7rem] font-bold tracking-[0.1em] text-muted uppercase">{s.presetsLabel}</p>
          {hasSpeechApi && (
            <button
              type="button"
              onClick={toggleVoice}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                voiceActive
                  ? 'animate-pulse border-coral bg-coral text-white'
                  : 'border-ocean/25 bg-ocean/5 text-ocean hover:bg-ocean/10'
              }`}
              title={s.voiceHint}
            >
              {voiceActive ? <MicOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Mic className="h-3.5 w-3.5" aria-hidden="true" />}
              {voiceActive ? s.voiceListening : s.voiceBtn}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2 pb-1">
          {HOME_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'border-ocean bg-ocean text-white shadow-[0_10px_20px_-14px_rgba(11,110,117,0.9)]'
                    : 'border-line bg-mist/60 text-ink hover:border-ocean/40 hover:bg-white'
                }`}
              >
                <span aria-hidden="true">{preset.emoji}</span>
                {preset.label[language]}
              </button>
            );
          })}
        </div>
        {voiceMsg && <p className="mt-1.5 text-xs font-medium text-ocean">{voiceMsg}</p>}
      </div>

      {/* Conversational Sentence Canvas */}
      <div className="rounded-3xl border border-line bg-gradient-to-br from-mist/70 via-white to-ocean/[0.03] p-5 leading-[2.85] text-ink sm:p-6 sm:text-xl sm:leading-[3.1]">
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-3 text-center font-medium sm:justify-start sm:text-left">
          <span>{parts.iWant}</span>
          <input
            type="text"
            aria-label={t.form.from}
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setActivePreset(null);
              if (error) setError('');
            }}
            placeholder={parts.fromPlaceholder}
            className={pillInputCls}
          />
          <span>{parts.from}</span>
          <input
            type="text"
            aria-label={t.form.to}
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setActivePreset(null);
              if (error) setError('');
            }}
            placeholder={parts.toPlaceholder}
            className={pillInputCls}
          />
          <span>{parts.to}</span>

          <select
            aria-label={t.form.travelers}
            value={travelers}
            onChange={(e) => {
              setTravelers(Number(e.target.value));
              setActivePreset(null);
            }}
            className={`${pillSelectCls} num`}
          >
            {TRAVELER_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? t.form.travelerOne : t.form.travelerMany}
              </option>
            ))}
          </select>
          <span>{parts.with}</span>

          <select
            aria-label={t.form.days}
            value={days}
            onChange={(e) => {
              setDays(Number(e.target.value));
              setActivePreset(null);
            }}
            className={`${pillSelectCls} num`}
          >
            {DAY_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? t.form.dayOne : t.form.dayMany}
              </option>
            ))}
          </select>
          <span>{parts.forDays}</span>

          <span className="relative inline-flex items-center">
            <IndianRupee className="pointer-events-none absolute left-3 h-4 w-4 text-ocean" aria-hidden="true" />
            <input
              type="text"
              inputMode="numeric"
              aria-label={t.form.budgetLabel}
              value={budget}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 7).replace(/^0+(?=\d)/, '');
                setBudget(digits);
                setActivePreset(null);
                if (error) setError('');
              }}
              placeholder={parts.budgetPlaceholder}
              className={`${pillInputCls} num w-[7.75rem] min-w-[7rem] pl-7`}
            />
          </span>
          <span>{parts.budget}</span>

          <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
            {BUDGET_STYLES.map((option) => {
              const active = style === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStyle(option);
                    setActivePreset(null);
                  }}
                  className={`inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-bold transition-all ${
                    active
                      ? 'border-ocean bg-ocean text-white shadow-[0_8px_18px_-12px_rgba(11,110,117,0.9)]'
                      : 'border-line bg-white text-muted hover:border-ocean/40 hover:text-ink'
                  }`}
                >
                  {t.styles[option]}
                </button>
              );
            })}
          </span>
          <span>{parts.styleWord}</span>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted sm:text-left num">
          {nights} {nights === 1 ? t.form.nightOne : t.form.nightMany} {t.form.nightsForCosting} · {t.form.budgetHint}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primary min-h-[3.35rem] w-full px-5 py-3 text-base font-bold" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
            {t.form.building}
          </>
        ) : (
          <>
            {t.home.submit}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
