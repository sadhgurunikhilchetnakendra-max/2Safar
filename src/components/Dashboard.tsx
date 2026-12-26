import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BedDouble,
  Calculator,
  CalendarDays,
  Copy,
  Gem,
  ImageDown,
  Pencil,
  PlayCircle,
  PlusCircle,
  Printer,
  Route as RouteIcon,
  Wallet,
  X,
} from 'lucide-react';
import type { BudgetInputs, Language, PlanResponse, TabId, TripPlan, TripRequest } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { getLanguageLabel } from '../i18n/translations';
import { getInteractiveStrings } from '../i18n/interactiveStrings';
import { detectTripMood } from '../lib/themeMood';
import { budgetStatus, computeBudget, defaultBudgetInputs } from '../lib/trip';
import { copyToClipboard } from '../lib/clipboard';
import { buildWhatsAppSummary } from '../lib/summary';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TripForm } from './TripForm';
import { CostTab } from './tabs/CostTab';
import { RoutesTab } from './tabs/RoutesTab';
import { FinalBudgetTab } from './tabs/FinalBudgetTab';
import { GemsTab, GuidesTab, ItineraryTab, NearbyTab, StayTab } from './tabs/PlanTabs';
import { TicketHero } from './interactive/TicketHero';
import { BudgetThermostat } from './interactive/BudgetThermostat';
import { PostcardModal } from './interactive/PostcardModal';

const TAB_CONFIG: { id: TabId; icon: LucideIcon }[] = [
  { id: 'cost', icon: Wallet },
  { id: 'routes', icon: RouteIcon },
  { id: 'itinerary', icon: CalendarDays },
  { id: 'gems', icon: Gem },
  { id: 'nearby', icon: PlusCircle },
  { id: 'stay', icon: BedDouble },
  { id: 'guides', icon: PlayCircle },
  { id: 'final', icon: Calculator },
];

interface DashboardProps {
  plan: TripPlan;
  response: PlanResponse;
  request: TripRequest;
  onEdit: (request: TripRequest) => void;
  onRegenerateLanguage: (lang: Language) => void;
  onHome: () => void;
}

export function Dashboard({ plan, response, request, onEdit, onRegenerateLanguage, onHome }: DashboardProps) {
  const { language, t } = useLanguage();
  const s = getInteractiveStrings(language);
  const reduceMotion = useReducedMotion();
  const [inputs, setInputs] = useState<BudgetInputs>(() => defaultBudgetInputs(plan, request));
  const [activeTab, setActiveTab] = useState<TabId>('cost');
  const [editOpen, setEditOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const contentRef = useRef<HTMLElement | null>(null);
  const didMountRef = useRef(false);

  const mood = useMemo(() => detectTripMood(request, plan), [request, plan]);
  const budget = useMemo(() => computeBudget(plan, request, inputs), [plan, request, inputs]);
  const status = useMemo(() => budgetStatus(budget.totalPerPerson, request.budgetPerPerson), [budget.totalPerPerson, request.budgetPerPerson]);
  const summary = useMemo(() => buildWhatsAppSummary(request, plan, inputs, budget, status, language), [request, plan, inputs, budget, status, language]);
  const planLang = response.language ?? request.language ?? 'hi';
  const langMismatch = planLang !== language;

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
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_CONFIG.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_CONFIG.length) % TAB_CONFIG.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = TAB_CONFIG.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = TAB_CONFIG[nextIndex];
    setActiveTab(nextTab.id);
    window.requestAnimationFrame(() => document.getElementById(`tab-${nextTab.id}`)?.focus());
  };

  const copyLabel = copyState === 'copied' ? t.dashboard.copied : copyState === 'failed' ? t.dashboard.failed : t.dashboard.copySummary;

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
        return <ItineraryTab plan={plan} request={request} inputs={inputs} setInputs={setInputs} />;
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
        return (
          <FinalBudgetTab
            plan={plan}
            request={request}
            inputs={inputs}
            setInputs={setInputs}
            budget={budget}
            status={status}
            onOpenPostcard={() => setPostcardOpen(true)}
          />
        );
    }
  };

  return (
    <div data-mood={mood} className="app-shell mood-shell min-h-dvh w-full max-w-full overflow-x-clip pb-36 print:bg-white print:pb-0">
      <header className="mx-auto w-full max-w-6xl min-w-0 px-3.5 pt-4 sm:px-6 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Logo onClick={onHome} compact />
          <div className="no-print flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <LanguageSwitcher compact />
            <button type="button" onClick={() => setPostcardOpen(true)} className="btn btn-ghost min-h-10 px-3 text-xs sm:px-3.5" aria-label={s.ticket.postcardBtn}>
              <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{s.ticket.postcardBtn}</span>
            </button>
            <button type="button" onClick={handleCopy} className="btn btn-ghost min-h-10 px-3 text-xs sm:px-3.5" aria-label={t.dashboard.copySummary} aria-live="polite">
              {copyState === 'copied' ? <CheckIcon /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{copyLabel}</span>
              <span className="sm:hidden">{copyState === 'copied' ? t.dashboard.copied : copyState === 'failed' ? t.dashboard.failed : t.dashboard.copyShort}</span>
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-ghost min-h-10 px-3 text-xs sm:px-3.5" aria-label={t.dashboard.printPdf}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.dashboard.printPdf}</span>
              <span className="sm:hidden">{t.dashboard.pdfShort}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditOpen((previous) => !previous)}
              aria-expanded={editOpen}
              aria-controls="edit-search-panel"
              aria-label={editOpen ? t.dashboard.close : t.dashboard.editSearch}
              className={`btn min-h-10 px-3 text-xs sm:px-3.5 ${editOpen ? 'btn-ocean' : 'btn-primary'}`}
            >
              {editOpen ? <X className="h-3.5 w-3.5" aria-hidden="true" /> : <Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="sm:hidden">{editOpen ? t.dashboard.close : t.dashboard.editShort}</span>
              <span className="hidden sm:inline">{editOpen ? t.dashboard.close : t.dashboard.editSearch}</span>
            </button>
          </div>
        </div>

        {langMismatch && (
          <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ocean/20 bg-white px-4 py-2.5 text-xs text-ink shadow-xs">
            <span>{t.dashboard.langMismatchNotice(getLanguageLabel(planLang), getLanguageLabel(language))}</span>
            <button
              type="button"
              onClick={() => onRegenerateLanguage(language)}
              className="btn btn-ocean min-h-8 shrink-0 px-3 py-1 text-xs"
            >
              {t.dashboard.regenerateInLang(getLanguageLabel(language))}
            </button>
          </div>
        )}

        {/* Digital Yatra Pass Hero with mood backdrop & interactive stubs */}
        <TicketHero
          plan={plan}
          response={response}
          request={request}
          inputs={inputs}
          budget={budget}
          mood={mood}
          onOpenGuides={() => setActiveTab('guides')}
          onOpenPostcard={() => setPostcardOpen(true)}
        />
      </header>

      {/* Edit search panel */}
      {editOpen && (
        <div className="no-print relative z-50 mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <motion.section
            id="edit-search-panel"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="card relative z-50 overflow-visible p-4 sm:p-5"
            aria-label={t.dashboard.editTitle}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{t.dashboard.editTitle}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{t.dashboard.editSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label={t.dashboard.close}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-muted transition-colors hover:bg-mist hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <TripForm
              initial={request}
              idPrefix="edit"
              compact
              submitLabel={t.dashboard.updatePlan}
              onSubmit={(nextRequest) => {
                setEditOpen(false);
                onEdit(nextRequest);
              }}
            />
          </motion.section>
        </div>
      )}

      {/* Sticky pill tab bar */}
      <nav className="no-print sticky top-0 z-30 mt-4 w-full max-w-full overflow-x-clip border-y border-line/70 bg-mist/90 backdrop-blur-md" aria-label={t.dashboard.yourPlan}>
        <div className="mx-auto w-full max-w-6xl px-3 sm:px-6">
          <div role="tablist" aria-label={t.dashboard.yourPlan} className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto py-2.5">
            {TAB_CONFIG.map((tab, index) => {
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
                  {t.tabs[tab.id]}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main ref={contentRef} id="plan-content" className="print-area mx-auto w-full max-w-6xl min-w-0 overflow-x-clip px-3.5 pt-4 pb-40 sm:px-6 sm:pt-5 sm:pb-32">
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

      {/* Interactive Budget Thermostat Dock */}
      <BudgetThermostat
        plan={plan}
        request={request}
        inputs={inputs}
        setInputs={setInputs}
        budget={budget}
        status={status}
        activeTab={activeTab}
        onGoFinal={() => setActiveTab('final')}
        onCopy={handleCopy}
        copyState={copyState}
      />

      {/* Shareable Canvas Postcard Modal */}
      <PostcardModal
        open={postcardOpen}
        onClose={() => setPostcardOpen(false)}
        request={request}
        plan={plan}
        budget={budget}
        mood={mood}
        styleLabel={t.styles[inputs.selectedBudgetStyle]}
      />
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
