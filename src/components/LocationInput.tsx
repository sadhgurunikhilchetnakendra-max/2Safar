import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Building2, Landmark, LoaderCircle, MapPin, PenLine, Plane, Search, Train, Trees } from 'lucide-react';
import type { PlaceKind, PlaceSuggestion } from '../types';

interface LocationInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: boolean;
  describedBy?: string;
}

const KIND_ICON: Record<PlaceKind, LucideIcon> = {
  City: Building2,
  Town: MapPin,
  Village: Trees,
  Temple: Landmark,
  Station: Train,
  Airport: Plane,
};

const KIND_BADGE: Record<PlaceKind, string> = {
  City: 'bg-ocean/10 text-ocean',
  Town: 'bg-blue-50 text-blue-700',
  Village: 'bg-emerald-50 text-emerald-700',
  Temple: 'bg-orange-50 text-coral-dark',
  Station: 'bg-violet-50 text-violet-700',
  Airport: 'bg-sky-50 text-sky-700',
};

function placeLabel(place: PlaceSuggestion): string {
  const state = place.state.trim();
  if (state && place.name.toLowerCase() !== state.toLowerCase()) return `${place.name}, ${state}`;
  return place.name;
}

export function LocationInput({ id, label, value, onChange, placeholder, error = false, describedBy }: LocationInputProps) {
  const listboxId = `${id}-listbox`;
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selectedLabelRef = useRef(value.trim());
  const blurTimerRef = useRef<number | null>(null);

  const trimmed = value.trim();
  const showList = open && trimmed.length >= 2;
  const optionCount = suggestions.length + 1; // The final row is always "Use <typed text>".

  useEffect(() => {
    return () => {
      if (blurTimerRef.current !== null) window.clearTimeout(blurTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const query = value.trim();
    if (!query || query === selectedLabelRef.current) {
      setSuggestions([]);
      setLoading(false);
      setLoadError(false);
      return;
    }
    if (query.length < 2) {
      setSuggestions([]);
      setLoading(false);
      setLoadError(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/places?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`Places request failed: ${response.status}`);
        const data = (await response.json()) as { places?: PlaceSuggestion[] };
        if (controller.signal.aborted) return;
        setSuggestions(Array.isArray(data.places) ? data.places : []);
      } catch (fetchError) {
        if ((fetchError as { name?: string })?.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const chooseLabel = (nextValue: string) => {
    const clean = nextValue.replace(/\s+/g, ' ').trim().slice(0, 120);
    selectedLabelRef.current = clean;
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    setLoading(false);
    onChange(clean);
  };

  const handleInput = (next: string) => {
    selectedLabelRef.current = '';
    setActiveIndex(-1);
    setOpen(true);
    onChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((previous) => (previous + 1) % optionCount);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((previous) => (previous <= 0 ? optionCount - 1 : previous - 1));
      return;
    }
    if (event.key === 'Escape') {
      if (showList) event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'Enter' && showList) {
      event.preventDefault();
      if (activeIndex >= 0 && activeIndex < suggestions.length) {
        chooseLabel(placeLabel(suggestions[activeIndex]));
      } else {
        chooseLabel(trimmed);
      }
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const activeOptionId = showList && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined;

  return (
    <div className={`relative ${showList ? 'z-50' : 'z-10'}`}>
      <label htmlFor={id} className="s-label">
        {label}
      </label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ocean" aria-hidden="true" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-invalid={error}
          aria-describedby={describedBy}
          autoComplete="off"
          spellCheck={false}
          maxLength={120}
          className="field pl-10 pr-10"
          placeholder={placeholder}
          value={value}
          onChange={(event) => handleInput(event.target.value)}
          onFocus={() => {
            if (trimmed.length >= 2) setOpen(true);
          }}
          onBlur={() => {
            blurTimerRef.current = window.setTimeout(() => {
              setOpen(false);
              setActiveIndex(-1);
            }, 120);
          }}
          onKeyDown={handleKeyDown}
        />
        {loading ? (
          <LoaderCircle className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-ocean" aria-hidden="true" />
        ) : (
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        )}
      </div>

      {showList && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute top-[calc(100%+0.5rem)] right-0 left-0 z-50 max-h-[21rem] overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-[0_24px_60px_-22px_rgba(15,76,92,0.45)]"
        >
          {loading && suggestions.length === 0 && (
            <div className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-muted">
              <LoaderCircle className="h-4 w-4 animate-spin text-ocean" aria-hidden="true" />
              Looking up Indian cities, towns, temples and stations…
            </div>
          )}

          {!loading && loadError && (
            <div className="px-3 py-2.5 text-xs leading-relaxed text-muted">
              Live suggestions could not load right now. You can still type the place name and continue.
            </div>
          )}

          {!loading && !loadError && suggestions.length === 0 && (
            <div className="px-3 py-2.5 text-xs leading-relaxed text-muted">
              No match in the live list. Use your typed text below — any place is allowed.
            </div>
          )}

          {suggestions.map((place, index) => {
            const Icon = KIND_ICON[place.kind];
            const active = activeIndex === index;
            const subtitle = [place.district, place.state].filter(Boolean).join(', ') || 'India';
            return (
              <div
                key={place.id}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={active}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                  active ? 'bg-ocean/10' : 'hover:bg-mist'
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseLabel(placeLabel(place))}
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mist text-ocean" aria-hidden="true">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm leading-5 font-semibold text-ink">{place.name}</span>
                    <span className={`chip ${KIND_BADGE[place.kind]}`}>{place.kind}</span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-4 text-muted">{subtitle}</span>
                </span>
              </div>
            );
          })}

          <div
            id={`${id}-option-${suggestions.length}`}
            role="option"
            aria-selected={activeIndex === suggestions.length}
            className={`mt-1 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed px-2.5 py-2.5 text-left transition-colors ${
              activeIndex === suggestions.length ? 'border-ocean bg-ocean/10' : 'border-line bg-mist/60 hover:bg-mist'
            }`}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(suggestions.length)}
            onClick={() => chooseLabel(trimmed)}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-ocean" aria-hidden="true">
              <PenLine className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm leading-5 font-semibold text-ink">Use “{trimmed}”</span>
              <span className="mt-0.5 block text-xs leading-4 text-muted">Not listed? Continue with your own spelling.</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
