import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Calculator,
  CalendarDays,
  Copy,
  Gem,
  Pencil,
  PlayCircle,
  PlusCircle,
  Printer,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { BudgetInputs, PlanResponse, TabId, TripPlan, TripRequest } from '../types';
import { budgetStatus, computeBudget, defaultBudgetInputs } from '../lib/trip';
import { formatINR } from '../lib/format';
import { shortPlace } from '../lib/links';
import { copyToClipboard } from '../lib/clipboard';
import { buildWhatsAppSummary } from '../lib/summary';
import { Logo } from './Logo';
import { TripForm } from './TripForm';
import { CostTab } from './tabs/CostTab';
import { RoutesTab } from './tabs/RoutesTab';
import { FinalBudgetTab } from './tabs/FinalBudgetTab';
import { GemsTab, GuidesTab, ItineraryTab, NearbyTab, StayTab } from './tabs/PlanTabs';

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'cost', label: 'Cost', icon: Wallet },
  { id: 'routes', label: 'Routes & Times', icon: RouteIcon },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
  { id: 'gems', label: 'Gems', icon: Gem },
  { id: 'nearby', label: '+1 Day', icon: PlusCircle },
  { id: 'stay', label: 'Stay', icon: BedDouble },
  { id: 'guides', label: 'Vlogs', icon: PlayCircle },
  { id: 'final', label: 'Final Budget', icon: Calculator },
];

const BOTTOM_TONE: Record<'ok' | 'warning' | 'over', string> = {
  ok: 'border-emerald-300/25 bg-emerald-400/15 text-emerald-100',
  warning: 'border-amber-300/30 bg-amber-400/15 text-amber-100',
  over: 'border-red-300/30 bg-red-400/20 text-red-100',
};

interface DashboardProps {
  plan: TripPlan;
  response: PlanResponse;
  request: TripRequest;
  onEdit: (request: TripRequest) => void;
  onHome: () => void;
}

export function Dashboard({ plan, response, request, onEdit, onHome }: DashboardProps) {
  const reduceMotion = useReducedMotion();
  const [inputs, setInputs] = useState<BudgetInputs>(() => defaultBudgetInputs(plan, request));
  const [activeTab, setActiveTab] = useState<TabId>('cost');
  const [editOpen, setEditOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const contentRef = useRef<HTMLElement | null>(null);
  const didMountRef = useRef(false);

  const budget = useMemo(() => computeBudget(plan, request, inputs), [plan, request, inputs]);
  const status = useMemo(() => budgetStatus(budget.totalPerPerson, request.budgetPerPerson), [budget.totalPerPerson, request.budgetPerPerson]);
  const summary = useMemo(() => buildWhatsAppSummary(request, plan, inputs, budget, status), [request, plan, inputs, budget, status]);

  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2800);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const content = contentRef.current;
    if (!content) return;
    const targetTop = content.getBoundingClientRect().top + window.scrollY - 72;
    if (window.scrollY > targetTop) {
      window.scrollTo({ top: targetTop, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [activeTab, reduceMotion]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(summary);
    setCopyState(ok ? 'copied' : 'failed');
  };

  const selectRoute = (index: number) => {
    setInputs((previous) => ({ ...previous, ownVehicle: false, selectedReachIndex: index }));
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setActiveTab(nextTab.id);
    window.requestAnimationFrame(() => document.getElementById(`tab-${nextTab.id}`)?.focus());
  };

  const copyLabel = copyState === 'copied' ? 'Summary copied!' : copyState === 'failed' ? 'Copy failed' : 'Copy WhatsApp summary';

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'cost':
        return (
          <CostTab
            plan={plan}
            request={request}
            inputs={inputs}
            setInputs={setInputs}
            budget={budget}
            status={status}
            onJumpToRoutes={() => setActiveTab('routes')}
          />
        );
      case 'routes':
        return (
          <RoutesTab
            plan={plan}
            request={request}
            selectedReachIndex={inputs.selectedReachIndex}
            ownVehicle={inputs.ownVehicle}
            onSelectRoute={selectRoute}
          />
        );
      case 'itinerary':
        return <ItineraryTab plan={plan} request={request} />;
      case 'gems':
        return <GemsTab plan={plan} request={request} />;
      case 'nearby':
        return <NearbyTab plan={plan} request={request} inputs={inputs} setInputs={setInputs} budget={budget} />;
      case 'stay':
        return <StayTab plan={plan} request={request} inputs={inputs} setInputs={setInputs} />;
      case 'guides':
        return <GuidesTab plan={plan} request={request} recentGuides={response.recentGuides} dataSource={response.dataSource} />;
      case 'final':
      default:
        return <FinalBudgetTab plan={plan} request={request} inputs={inputs} setInputs={setInputs} budget={budget} status={status} />;
    }
  };

  const estimatedBadge = response.dataSource === 'estimated';

  return (
    <div className="app-shell min-h-dvh bg-mist pb-32 print:bg-white print:pb-0">
      <header className="mx-auto w-full max-w-6xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Logo onClick={onHome} compact />
          <div className="no-print flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <button type="button" onClick={handleCopy} className="btn btn-ghost min-h-10 px-3 text-xs sm:px-3.5" aria-label="Copy WhatsApp summary" aria-live="polite">
              {copyState === 'copied' ? <CheckIcon /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{copyLabel}</span>
              <span className="sm:hidden">{copyState === 'copied' ? 'Copied!' : copyState === 'failed' ? 'Failed' : 'Copy'}</span>
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-ghost min-h-10 px-3 text-xs sm:px-3.5" aria-label="Print / Save PDF">
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print / Save PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setEditOpen((previous) => !previous)}
              aria-expanded={editOpen}
              aria-controls="edit-search-panel"
              aria-label={editOpen ? 'Close edit search' : 'Edit search'}
              className={`btn min-h-10 px-3 text-xs sm:px-3.5 ${editOpen ? 'btn-ocean' : 'btn-primary'}`}
            >
              {editOpen ? <X className="h-3.5 w-3.5" aria-hidden="true" /> : <Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="sm:hidden">{editOpen ? 'Close' : 'Edit'}</span>
              <span className="hidden sm:inline">{editOpen ? 'Close' : 'Edit search'}</span>
            </button>
          </div>
        </div>

        {/* Results hero with data-source badge at the very top */}
        <section className="hero-ocean relative mt-4 rounded-[1.6rem] p-5 text-white shadow-[0_28px_60px_-34px_rgba(15,76,92,0.9)] sm:p-7" aria-label="Trip overview">
          <div className="flex flex-wrap items-start justify-between gap-2">
            {estimatedBadge ? (
              <p className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-white/25 bg-white/15 px-3 py-1.5 text-[0.72rem] leading-snug font-semibold text-white backdrop-blur-sm sm:rounded-full sm:items-center">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
                <span>Estimated by AI — verify live details via quick links</span>
              </p>
            ) : (
              <p className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-white/25 bg-white/15 px-3 py-1.5 text-[0.72rem] leading-snug font-semibold text-white backdrop-blur-sm sm:rounded-full sm:items-center">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" aria-hidden="true" />
                <span>
                  {response.recentGuides.length > 0
                    ? 'AI plan with live web sources — still verify fares & timings'
                    : 'AI plan with a search step — no live source URLs came back; verify details'}
                </span>
              </p>
            )}
            {response.cached && <span className="chip border border-white/20 bg-white/10 text-white/80">Cached 15 min</span>}
          </div>

          <div className="mt-4">
            <p className="text-[0.65rem] font-bold tracking-[0.2em] text-white/65 uppercase">Your calm plan</p>
            <h1 className="mt-1.5 font-display text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-4xl">
              {shortPlace(request.from)}{' '}
              <span className="mx-1 inline-block text-coral" aria-hidden="true">
                →
              </span>{' '}
              {shortPlace(request.to)}
            </h1>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {budget.totalDays} {budget.totalDays === 1 ? 'day' : 'days'}
              {budget.extensionDays > 0 ? ` (${budget.baseDays} + ${budget.extensionDays} nearby)` : ''}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {request.travelers} {request.travelers === 1 ? 'traveler' : 'travelers'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              {formatINR(request.budgetPerPerson)} target / person
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 num">
              <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {plan.distanceKm} km approx.
            </span>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/85">{plan.summary}</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-white/75">
              <Sun className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />
              <span>
                <span className="font-semibold text-white/90">Best time: </span>
                {plan.bestTime}
              </span>
            </p>
            {estimatedBadge && (
              <button
                type="button"
                onClick={() => setActiveTab('guides')}
                className="no-print inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold text-white transition-colors hover:bg-white/20 sm:self-auto"
              >
                Open quick links
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      </header>

      {/* Edit search panel: visible overflow + high z-index so autocomplete is never clipped */}
      {editOpen && (
        <div className="no-print relative z-50 mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <motion.section
            id="edit-search-panel"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="card relative z-50 overflow-visible p-4 sm:p-5"
            aria-label="Edit search"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Edit search</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">Change any of the five details. Updating builds a fresh plan and resets the budget pickers.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit search"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition-colors hover:bg-mist hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <TripForm
              initial={request}
              idPrefix="edit"
              compact
              submitLabel="Update plan"
              onSubmit={(nextRequest) => {
                setEditOpen(false);
                onEdit(nextRequest);
              }}
            />
          </motion.section>
        </div>
      )}

      {/* Sticky pill tab bar */}
      <nav className="no-print sticky top-0 z-30 mt-4 border-y border-line/70 bg-mist/90 backdrop-blur-md" aria-label="Plan sections">
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <div role="tablist" aria-label="Plan tabs" className="no-scrollbar flex gap-1.5 overflow-x-auto py-2.5">
            {TABS.map((tab, index) => {
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-ocean text-white shadow-[0_12px_24px_-16px_rgba(11,110,117,0.95)]'
                      : 'text-muted hover:bg-white hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main ref={contentRef} id="plan-content" className="print-area mx-auto w-full max-w-6xl px-4 pt-5 pb-36 sm:px-6 sm:pb-32">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            className="focus-visible:outline-none"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            {renderActiveTab()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating sticky bottom budget bar */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-white/15 bg-ocean-deep px-3.5 py-3 text-white shadow-[0_26px_50px_-20px_rgba(15,76,92,0.85)] sm:px-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[0.6rem] font-bold tracking-[0.13em] text-white/65 uppercase">Per person · approx.</span>
              <span className="text-[0.65rem] text-white/65 num">Group {formatINR(budget.groupTotal)}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-display text-xl leading-none font-extrabold num sm:text-2xl">{formatINR(budget.totalPerPerson)}</span>
              <span className={`chip border text-[0.62rem] ${BOTTOM_TONE[status.tone]}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                {status.label}
              </span>
            </div>
          </div>
          {activeTab !== 'final' ? (
            <button
              type="button"
              onClick={() => setActiveTab('final')}
              className="btn min-h-11 shrink-0 rounded-full bg-coral px-3.5 text-xs font-bold text-white shadow-[0_12px_24px_-14px_rgba(238,88,55,0.9)] hover:bg-coral-dark sm:px-4"
            >
              Final budget
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCopy}
              className="btn min-h-11 shrink-0 rounded-full bg-white px-3.5 text-xs font-bold text-ocean-deep hover:bg-white/90 sm:px-4"
            >
              {copyState === 'copied' ? 'Copied!' : 'Copy'}
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
