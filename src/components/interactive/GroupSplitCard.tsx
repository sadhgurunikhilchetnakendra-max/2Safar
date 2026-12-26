import { useEffect, useState } from 'react';
import { Check, Copy, ImageDown, Minus, Plus, Users } from 'lucide-react';
import type { BudgetBreakdown, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { formatINR } from '../../lib/format';
import { copyToClipboard } from '../../lib/clipboard';
import { buildTripKey } from '../../lib/trip';
import { buildDefaultMembers, loadJsonStorage, saveJsonStorage, type SplitMember, type SplitState } from '../../lib/tripExtras';

interface GroupSplitCardProps {
  request: TripRequest;
  budget: BudgetBreakdown;
  onOpenPostcard: () => void;
}

export function GroupSplitCard({ request, budget, onOpenPostcard }: GroupSplitCardProps) {
  const { language } = useLanguage();
  const s = getInteractiveStrings(language).split;
  const storageKey = `${buildTripKey(request)}:split`;

  const [state, setState] = useState<SplitState>(() => {
    const saved = loadJsonStorage<SplitState | null>(storageKey, null);
    if (saved && Array.isArray(saved.members) && saved.members.length > 0) return saved;
    return {
      kidsCount: 0,
      members: buildDefaultMembers(Math.min(request.travelers, 12), s.memberPrefix),
    };
  });
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveJsonStorage(storageKey, state);
  }, [storageKey, state]);

  const members = state.members;
  const adultCount = members.length;

  // Base per-person costs excluding stay & transport
  const otherPerPerson = Math.max(0, budget.totalPerPerson - budget.stayPerPerson - budget.transportPerPerson);
  const stayPool = budget.stayPerPerson * request.travelers;
  const transportPool = budget.transportPerPerson * request.travelers;

  const stayParticipants = Math.max(1, members.filter((m) => !m.skipStay).length);
  const transportParticipants = Math.max(1, members.filter((m) => !m.skipTransport).length);

  const perMemberShares = members.map((m) => {
    const stayShare = m.skipStay ? 0 : Math.round(stayPool / stayParticipants);
    const transportShare = m.skipTransport ? 0 : Math.round(transportPool / transportParticipants);
    const gross = Math.round(otherPerPerson + stayShare + transportShare);
    const net = gross - (Number.isFinite(m.paidAdvance) ? m.paidAdvance : 0);
    return { ...m, gross, net };
  });

  const adjustAdults = (delta: number) => {
    setState((prev) => {
      const nextCount = Math.max(1, Math.min(20, prev.members.length + delta));
      if (nextCount === prev.members.length) return prev;
      if (delta > 0) {
        return {
          ...prev,
          members: [
            ...prev.members,
            {
              id: `m-${Date.now()}`,
              name: `${s.memberPrefix} ${nextCount}`,
              skipStay: false,
              skipTransport: false,
              paidAdvance: 0,
            },
          ],
        };
      }
      return { ...prev, members: prev.members.slice(0, nextCount) };
    });
  };

  const updateMember = (id: string, patch: Partial<SplitMember>) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const handleCopySplit = async () => {
    const lines = [
      `*${s.summaryTitle(request.from, request.to)}*`,
      `${s.adultsLabel}: ${adultCount}${state.kidsCount > 0 ? ` · ${s.kidsLabel}: ${state.kidsCount}` : ''}`,
      ...perMemberShares.map((m) => s.summaryLine(m.name || s.memberPrefix, m.net)),
      s.summaryFooter,
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const avgAdultShare =
    perMemberShares.length > 0
      ? Math.round(perMemberShares.reduce((sum, m) => sum + m.gross, 0) / perMemberShares.length)
      : budget.totalPerPerson;

  return (
    <section className="card min-w-0 overflow-hidden p-4 sm:p-5 print-break-avoid" aria-label={s.title}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean" aria-hidden="true">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[0.65rem] font-bold tracking-[0.14em] text-ocean uppercase">{s.eyebrow}</p>
            <h3 className="font-display text-lg font-bold text-ink">{s.title}</h3>
            <p className="mt-0.5 text-xs text-muted">{s.subtitle}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-ocean px-4 py-2 text-right text-white">
          <p className="text-[0.62rem] font-semibold text-white/75">{s.perAdultNote}</p>
          <p className="font-display text-xl font-extrabold num">{formatINR(avgAdultShare)}</p>
        </div>
      </div>

      {/* Adults & Kids quick steppers */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-line bg-mist/50 px-3.5 py-2.5">
          <span className="text-xs font-bold text-ink">{s.adultsLabel}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustAdults(-1)}
              aria-label="-1"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:bg-mist"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-7 text-center font-display text-base font-extrabold num">{adultCount}</span>
            <button
              type="button"
              onClick={() => adjustAdults(1)}
              aria-label="+1"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:bg-mist"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-line bg-mist/50 px-3.5 py-2.5">
          <div className="min-w-0 pr-2">
            <p className="text-xs font-bold text-ink">{s.kidsLabel}</p>
            <p className="truncate text-[0.66rem] text-muted">{s.kidsHint}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, kidsCount: Math.max(0, prev.kidsCount - 1) }))}
              aria-label="-1 kid"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:bg-mist"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-7 text-center font-display text-base font-extrabold num">{state.kidsCount}</span>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, kidsCount: Math.min(10, prev.kidsCount + 1) }))}
              aria-label="+1 kid"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-white text-ink hover:bg-mist"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable per-member editor */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="text-xs font-bold text-ocean underline decoration-ocean/30 underline-offset-2 hover:text-ocean-deep"
        >
          {s.editMembers} ({adultCount})
        </button>

        {expanded && (
          <div className="mt-3 space-y-2">
            {perMemberShares.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3">
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => updateMember(m.id, { name: e.target.value })}
                  className="field min-h-9 w-36 flex-1 rounded-xl px-2.5 py-1 text-xs font-semibold sm:max-w-[11rem]"
                  aria-label="Member name"
                />
                <button
                  type="button"
                  aria-pressed={m.skipStay}
                  onClick={() => updateMember(m.id, { skipStay: !m.skipStay })}
                  className={`rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold ${
                    m.skipStay ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-line bg-mist/60 text-muted'
                  }`}
                >
                  {s.skipStay}
                </button>
                <button
                  type="button"
                  aria-pressed={m.skipTransport}
                  onClick={() => updateMember(m.id, { skipTransport: !m.skipTransport })}
                  className={`rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold ${
                    m.skipTransport ? 'border-sky-300 bg-sky-50 text-sky-800' : 'border-line bg-mist/60 text-muted'
                  }`}
                >
                  {s.skipTransport}
                </button>
                <label className="flex items-center gap-1.5 text-[0.68rem] font-semibold text-muted">
                  <span>{s.paidAdvance}</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={m.paidAdvance || ''}
                    placeholder="0"
                    onChange={(e) => updateMember(m.id, { paidAdvance: Math.max(0, Number(e.target.value) || 0) })}
                    className="field min-h-8 w-20 rounded-lg px-2 py-1 text-xs num"
                  />
                </label>
                <span
                  className={`ml-auto chip num ${
                    m.net > 0
                      ? 'bg-ocean/10 text-ocean-deep'
                      : m.net < 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-mist text-muted'
                  }`}
                >
                  {m.net > 0 ? `${s.netToPay}: ${formatINR(m.net)}` : m.net < 0 ? `${s.toReceive}: ${formatINR(Math.abs(m.net))}` : s.settled}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compact live badges when collapsed */}
      {!expanded && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {perMemberShares.map((m) => (
            <span key={m.id} className="chip border border-line bg-mist/60 text-ink num">
              {m.name}: {m.net >= 0 ? formatINR(m.net) : `-${formatINR(Math.abs(m.net))}`}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={handleCopySplit} className="btn btn-ocean min-h-10 px-4 text-xs">
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? s.copied : s.copyBtn}
        </button>
        <button type="button" onClick={onOpenPostcard} className="btn btn-ghost min-h-10 px-4 text-xs no-print">
          <ImageDown className="h-4 w-4" aria-hidden="true" />
          {s.shareCardBtn}
        </button>
      </div>
    </section>
  );
}
