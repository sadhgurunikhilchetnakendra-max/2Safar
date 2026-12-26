import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Backpack, Check, Plus, RotateCcw, ShieldAlert, Ticket, Trash2 } from 'lucide-react';
import type { TripPlan, TripRequest } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { getInteractiveStrings } from '../../i18n/interactiveStrings';
import { buildTripKey } from '../../lib/trip';
import { checklistItemKey, loadJsonStorage, saveJsonStorage, type ChecklistState } from '../../lib/tripExtras';

const CHECKLIST_ICON = [Backpack, ShieldAlert, Ticket];
const CHECKLIST_STYLE = ['bg-sky-50 text-sky-700', 'bg-amber-50 text-amber-700', 'bg-emerald-50 text-emerald-700'];

export function InteractiveChecklist({ plan, request }: { plan: TripPlan; request: TripRequest }) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language).checklist;
  const storageKey = `${buildTripKey(request)}:checklist`;

  const [state, setState] = useState<ChecklistState>(() =>
    loadJsonStorage<ChecklistState>(storageKey, { checked: [], customItems: [] }),
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    saveJsonStorage(storageKey, state);
  }, [storageKey, state]);

  const toggleItem = (key: string) => {
    setState((prev) => ({
      ...prev,
      checked: prev.checked.includes(key) ? prev.checked.filter((k) => k !== key) : [...prev.checked, key],
    }));
  };

  const addItem = (groupTitle: string, event: FormEvent) => {
    event.preventDefault();
    const text = (drafts[groupTitle] ?? '').trim();
    if (!text) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      customItems: [...prev.customItems, { id, groupTitle, text }],
    }));
    setDrafts((prev) => ({ ...prev, [groupTitle]: '' }));
  };

  const deleteCustom = (id: string, groupTitle: string, text: string) => {
    const key = checklistItemKey(groupTitle, text);
    setState((prev) => ({
      checked: prev.checked.filter((k) => k !== key),
      customItems: prev.customItems.filter((item) => item.id !== id),
    }));
  };

  // Compute progress ring totals
  const allKeys: string[] = [];
  plan.checklist.forEach((group) => {
    group.items.forEach((item) => allKeys.push(checklistItemKey(group.title, item)));
    state.customItems
      .filter((ci) => ci.groupTitle === group.title)
      .forEach((ci) => allKeys.push(checklistItemKey(group.title, ci.text)));
  });

  const doneCount = allKeys.filter((k) => state.checked.includes(k)).length;
  const totalCount = allKeys.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <section aria-label={t.guides.checklistTitle} className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`${percent}% ${s.progressLabel}`}>
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="var(--color-ocean)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 300ms ease' }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-extrabold text-ocean-deep num">
              {percent}%
            </span>
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{t.guides.checklistTitle}</h3>
            <p className="text-xs font-semibold text-ocean num">{s.readyText(doneCount, totalCount)}</p>
            <p className="mt-0.5 text-xs text-muted">{t.guides.checklistSubtitle}</p>
          </div>
        </div>

        {doneCount > 0 && (
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, checked: [] }))}
            className="btn btn-ghost min-h-9 px-3 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {s.resetBtn}
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plan.checklist.map((group, index) => {
          const Icon = CHECKLIST_ICON[index] ?? Backpack;
          const title = t.checklistTitles[group.title] ?? group.title;
          const customs = state.customItems.filter((ci) => ci.groupTitle === group.title);

          return (
            <article key={group.title} className="card flex h-full flex-col p-4 print-break-avoid sm:p-5">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${CHECKLIST_STYLE[index] ?? CHECKLIST_STYLE[0]}`} aria-hidden="true">
                  <Icon className="h-4 w-4" />
                </span>
                <h4 className="font-display text-base leading-snug font-bold text-ink">{title}</h4>
              </div>

              <ul className="mt-3 flex-1 space-y-2">
                {group.items.map((item) => {
                  const key = checklistItemKey(group.title, item);
                  const checked = state.checked.includes(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => toggleItem(key)}
                        aria-pressed={checked}
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left text-sm transition-colors ${
                          checked ? 'border-emerald-200 bg-emerald-50/70 text-muted line-through' : 'border-transparent hover:bg-mist/70 text-slate-700'
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                            checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className="leading-snug">{item}</span>
                      </button>
                    </li>
                  );
                })}

                {customs.map((ci) => {
                  const key = checklistItemKey(group.title, ci.text);
                  const checked = state.checked.includes(key);
                  return (
                    <li key={ci.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleItem(key)}
                        aria-pressed={checked}
                        className={`flex min-w-0 flex-1 items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left text-sm transition-colors ${
                          checked ? 'border-emerald-200 bg-emerald-50/70 text-muted line-through' : 'border-ocean/15 bg-ocean/[0.03] text-slate-700'
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                            checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-ocean/40 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className="flex-1 truncate leading-snug">{ci.text}</span>
                        <span className="chip bg-white text-[0.58rem] text-ocean">{s.customBadge}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustom(ci.id, group.title, ci.text)}
                        aria-label={s.deleteItem}
                        className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-over"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <form onSubmit={(e) => addItem(group.title, e)} className="no-print mt-3 flex gap-1.5 border-t border-line pt-3">
                <input
                  type="text"
                  value={drafts[group.title] ?? ''}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [group.title]: e.target.value }))}
                  placeholder={s.addPlaceholder}
                  className="field min-h-9 flex-1 rounded-xl px-2.5 py-1.5 text-xs"
                />
                <button type="submit" className="btn btn-ocean min-h-9 shrink-0 rounded-xl px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.addBtn}
                </button>
              </form>
            </article>
          );
        })}
      </div>
    </section>
  );
}
