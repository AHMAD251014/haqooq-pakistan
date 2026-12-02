import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { COMPLAINT_CATEGORIES } from '../lib/mock-data/complaintCategoriesData';
import {
  findComplaintAuthorities,
  getAuthorityById,
} from '../lib/services/authorityFinderService';
import type {
  AuthorityFinderQuery,
  ComplaintAuthority,
  ComplaintCategoryId,
  JurisdictionId,
  RespondentType,
} from '../types/legal';
import { AuthorityEmergencyNotice } from '../components/authorities/AuthorityEmergencyNotice';
import { AuthorityFinderHero } from '../components/authorities/AuthorityFinderHero';
import { AuthoritySearchResults } from '../components/authorities/AuthoritySearchResults';
import { ComplaintCategorySelector } from '../components/authorities/ComplaintCategorySelector';
import { ComplaintPreparationForm } from '../components/authorities/ComplaintPreparationForm';
import { ComplaintProcedureTimeline } from '../components/authorities/ComplaintProcedureTimeline';
import { ComplaintQuestionnaire } from '../components/authorities/ComplaintQuestionnaire';
import { JurisdictionSelector } from '../components/authorities/JurisdictionSelector';

type ActiveTab = 'finder' | 'directory' | 'prepare';
type FinderStep = 1 | 2 | 3 | 4 | 5;

export function ComplaintAuthoritiesPage() {
  const { locale, dict, jurisdiction, setJurisdiction, cityOrDistrict, setCityOrDistrict } =
    useAppSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTabParam = searchParams.get('tab');
  const initialCategoryParam = searchParams.get('category') as ComplaintCategoryId | null;
  const initialQueryParam = searchParams.get('q') || '';
  const initialAuthorityParam = searchParams.get('authority');

  const validInitialCategory = COMPLAINT_CATEGORIES.some((c) => c.id === initialCategoryParam)
    ? initialCategoryParam!
    : 'all';

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    initialTabParam === 'directory' || initialTabParam === 'prepare' ? initialTabParam : 'finder'
  );
  const [step, setStep] = useState<FinderStep>(
    initialQueryParam || validInitialCategory !== 'all' ? 5 : 1
  );

  const [problemText, setProblemText] = useState(initialQueryParam);
  const [category, setCategory] = useState<ComplaintCategoryId | 'all'>(validInitialCategory);
  const [tehsil, setTehsil] = useState('');
  const [respondentType, setRespondentType] = useState<RespondentType | 'any'>('any');
  const [prepAuthority, setPrepAuthority] = useState<ComplaintAuthority | null>(() =>
    initialAuthorityParam ? getAuthorityById(initialAuthorityParam) || null : null
  );

  const [filters, setFilters] = useState<AuthorityFinderQuery>({
    jurisdiction,
    level: 'all',
    onlineOnly: false,
    helplineOnly: false,
    officeOnly: false,
    verifiedOnly: false,
    sortBy: 'best_match',
  });

  // Sync deep-linked query parameters when URL changes
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const catParam = searchParams.get('category') as ComplaintCategoryId | null;
    const qParam = searchParams.get('q');
    const authParam = searchParams.get('authority');

    if (tabParam === 'directory' || tabParam === 'prepare' || tabParam === 'finder') {
      setActiveTab(tabParam);
    }
    if (catParam && COMPLAINT_CATEGORIES.some((c) => c.id === catParam)) {
      setCategory(catParam);
      setStep(5);
    }
    if (qParam) {
      setProblemText(qParam);
      setStep(5);
    }
    if (authParam) {
      const found = getAuthorityById(authParam);
      if (found) {
        setPrepAuthority(found);
      }
    }
  }, [searchParams]);

  const finderQuery: AuthorityFinderQuery = useMemo(
    () => ({
      ...filters,
      problemText: activeTab === 'directory' ? '' : problemText,
      category,
      jurisdiction: activeTab === 'directory' ? filters.jurisdiction : jurisdiction,
      cityOrDistrict,
      tehsil,
      respondentType,
    }),
    [activeTab, category, cityOrDistrict, filters, jurisdiction, problemText, respondentType, tehsil]
  );

  const matchResponse = useMemo(() => findComplaintAuthorities(finderQuery), [finderQuery]);

  const handleHeroSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const analyzed = findComplaintAuthorities({
      problemText,
      category: 'all',
      jurisdiction,
    });
    if (analyzed.detection.detectedCategory) {
      setCategory(analyzed.detection.detectedCategory);
    }
    if (analyzed.detection.suggestedRespondent) {
      setRespondentType(analyzed.detection.suggestedRespondent);
    }
    setActiveTab('finder');
    setStep(5);
  };

  const handleSelectSample = (
    text: string,
    categoryHint: ComplaintCategoryId,
    respondentHint?: RespondentType
  ) => {
    setProblemText(text);
    setCategory(categoryHint);
    setRespondentType(respondentHint || 'any');
    setActiveTab('finder');
    setStep(5);
  };

  const handleResetAll = () => {
    setProblemText('');
    setCategory('all');
    setRespondentType('any');
    setTehsil('');
    setFilters({
      jurisdiction,
      level: 'all',
      onlineOnly: false,
      helplineOnly: false,
      officeOnly: false,
      verifiedOnly: false,
      sortBy: 'best_match',
    });
    setStep(1);
    setSearchParams({}, { replace: true });
  };

  const handlePrepareComplaint = (authority: ComplaintAuthority) => {
    setPrepAuthority(authority);
    setActiveTab('prepare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepItems: { num: FinderStep; label: string }[] = [
    { num: 1, label: dict.authorities.step1 },
    { num: 2, label: dict.authorities.step2 },
    { num: 3, label: dict.authorities.step3 },
    { num: 4, label: dict.authorities.step4 },
    { num: 5, label: dict.authorities.step5 },
  ];

  const showEmergency =
    matchResponse.detection.isEmergency ||
    category === 'child_protection' ||
    matchResponse.emergencyReasons.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8 lg:py-10 space-y-6">
      {/* Top Mode Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('finder')}
            className={`min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 ${
              activeTab === 'finder'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.authorities.tabFinder}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 ${
              activeTab === 'directory'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.authorities.tabDirectory}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prepare')}
            className={`min-h-[40px] sm:min-h-0 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0 ${
              activeTab === 'prepare'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.authorities.tabPrepare}
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.authorities.resetFinder}</span>
        </button>
      </div>

      {/* Hero Input Area (visible on Finder tab) */}
      {activeTab === 'finder' && (
        <AuthorityFinderHero
          problemText={problemText}
          onProblemTextChange={setProblemText}
          onSubmitProblem={handleHeroSubmit}
          onSelectSample={handleSelectSample}
        />
      )}

      {/* Emergency Notice when safety / missing child triggers */}
      {showEmergency && activeTab !== 'prepare' && (
        <AuthorityEmergencyNotice
          jurisdiction={jurisdiction}
          reasons={matchResponse.emergencyReasons}
        />
      )}

      {/* Interactive 5-Step Finder Flow */}
      {activeTab === 'finder' && (
        <div className="space-y-6">
          {/* 5-Step Clickable Stepper */}
          <nav aria-label="Authority finder steps" className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-5 gap-2">
            {stepItems.map((s) => {
              const active = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2.5 text-start text-xs min-w-0 wrap-anywhere transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)] font-semibold'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <span className="font-mono-tabular me-1.5">{String(s.num).padStart(2, '0')}</span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Step Panels 1–4 */}
          {step < 5 && (
            <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-7 space-y-5 min-w-0">
              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--text-secondary)]">
                    {matchResponse.detection.explanation[locale]}
                  </p>
                  <ComplaintCategorySelector
                    selectedCategory={category}
                    onSelect={(cat) => {
                      setCategory(cat);
                      setStep(3);
                    }}
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <ComplaintCategorySelector
                    selectedCategory={category}
                    onSelect={(cat) => {
                      setCategory(cat);
                    }}
                  />
                </div>
              )}

              {step === 3 && (
                <JurisdictionSelector
                  jurisdiction={jurisdiction}
                  onJurisdictionChange={(jur: JurisdictionId) => {
                    setJurisdiction(jur);
                    setFilters((prev) => ({ ...prev, jurisdiction: jur }));
                  }}
                  cityOrDistrict={cityOrDistrict}
                  onCityChange={setCityOrDistrict}
                  tehsil={tehsil}
                  onTehsilChange={setTehsil}
                />
              )}

              {step === 4 && (
                <ComplaintQuestionnaire
                  respondentType={respondentType}
                  onSelectRespondent={setRespondentType}
                  onSkip={() => setStep(5)}
                />
              )}

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((prev) => Math.max(1, prev - 1) as FinderStep)}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-main)] disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  <span>{dict.authorities.prevStep}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep((prev) => Math.min(5, prev + 1) as FinderStep)}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  <span>
                    {step === 4 ? dict.authorities.findButton : dict.authorities.nextStep}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* Step 5: Ranked Results */}
          {step === 5 && (
            <div className="space-y-5">
              {/* Compact Context Summary Bar */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[var(--text-secondary)] min-w-0 wrap-anywhere">
                  <span>{matchResponse.detection.explanation[locale]}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[36px] sm:min-h-0 font-semibold text-[var(--accent-primary)] hover:underline text-start"
                  >
                    {dict.authorities.step2}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="min-h-[36px] sm:min-h-0 font-semibold text-[var(--accent-primary)] hover:underline text-start"
                  >
                    {dict.controls.jurisdiction}: {jurisdiction.toUpperCase()}
                    {cityOrDistrict ? ` (${cityOrDistrict})` : ''}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="min-h-[36px] sm:min-h-0 font-semibold text-[var(--accent-primary)] hover:underline text-start"
                  >
                    {dict.authorities.step4}
                  </button>
                </div>
              </div>

              <AuthoritySearchResults
                results={matchResponse.results}
                filters={filters}
                onUpdateFilters={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
                onResetAll={handleResetAll}
                onPrepareComplaint={handlePrepareComplaint}
              />
            </div>
          )}
        </div>
      )}

      {/* Official Directory Tab */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)]">
                  {dict.authorities.tabDirectory}
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {dict.authorities.pageLead}
                </p>
              </div>
              <div className="w-full md:w-64">
                <label
                  htmlFor="dir-jurisdiction"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                >
                  {dict.controls.jurisdiction}
                </label>
                <select
                  id="dir-jurisdiction"
                  value={filters.jurisdiction}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      jurisdiction: e.target.value as JurisdictionId | 'all',
                    }))
                  }
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
                >
                  <option value="all">All Pakistan (Federal & Provincial)</option>
                  <option value="federal">Federal / National</option>
                  <option value="punjab">Punjab</option>
                  <option value="sindh">Sindh</option>
                  <option value="kp">Khyber Pakhtunkhwa</option>
                  <option value="balochistan">Balochistan</option>
                  <option value="ict">Islamabad (ICT)</option>
                  <option value="gb">Gilgit-Baltistan</option>
                  <option value="ajk">Azad Jammu & Kashmir</option>
                </select>
              </div>
            </div>

            <ComplaintCategorySelector
              selectedCategory={category}
              onSelect={setCategory}
              showAllOption
            />
          </section>

          <AuthoritySearchResults
            results={matchResponse.results}
            filters={filters}
            onUpdateFilters={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
            onResetAll={handleResetAll}
            onPrepareComplaint={handlePrepareComplaint}
          />
        </div>
      )}

      {/* Local Complaint Preparation Tab */}
      {activeTab === 'prepare' && (
        <ComplaintPreparationForm
          selectedAuthority={prepAuthority}
          initialCategory={category !== 'all' ? category : undefined}
          initialDescription={problemText}
        />
      )}

      {/* 8-Step Complaint Routing & Action Timeline */}
      <ComplaintProcedureTimeline activeStep={activeTab === 'prepare' ? 6 : step} />
    </div>
  );
}
