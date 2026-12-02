import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Landmark, Languages, MessageSquare, Shield } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { ANSWER_LANGUAGE_OPTIONS, LOCALE_META, SUPPORTED_LOCALES } from '../i18n/config';
import { RIGHT_ITEMS, RIGHTS_CATEGORIES } from '../lib/mock-data/rightsData';
import { LAW_DOCUMENTS } from '../lib/mock-data/lawLibraryData';
import { SAMPLE_ASSISTANT_QUESTIONS } from '../lib/mock-data/assistantMockData';
import { CategoryIcon } from '../components/shared/CategoryIcon';
import { VoiceAssistantButton } from '../components/voice/VoiceAssistantButton';
import type { AnswerLanguage, SupportedLocale } from '../types/legal';

export function HomePage() {
  const { locale, dict, mode, answerLanguage, setAnswerLanguage } = useAppSettings();
  const [heroQuestion, setHeroQuestion] = useState('');
  const [exampleIndex, setExampleIndex] = useState(0);
  const navigate = useNavigate();

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryText = heroQuestion.trim() || dict.hero.inputExamples[exampleIndex];
    navigate(`/${locale}/assistant?q=${encodeURIComponent(queryText)}`);
  };

  const openAssistantWithQuestion = (questionText: string) => {
    navigate(`/${locale}/assistant?q=${encodeURIComponent(questionText)}`);
  };

  const switchLocale = (nextLocale: SupportedLocale) => {
    navigate(`/${nextLocale}`);
  };

  return (
    <div>
      {/* Section A — Hero */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 min-w-0">
              <p className="text-xs font-medium text-[var(--accent-primary)] mb-2.5 sm:mb-3">
                {dict.brand.tagline}
              </p>
              <h1 className="font-display text-[1.75rem] sm:text-4xl lg:text-[3.25rem] font-bold tracking-tight text-[var(--text-main)] leading-[1.18] sm:leading-[1.15] text-balance">
                {dict.hero.headline}
              </h1>
              <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {dict.hero.subtitle}
              </p>

              <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                <Link
                  to={`/${locale}/assistant`}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white text-center hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap sm:shrink-0"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{dict.hero.primaryCta}</span>
                </Link>
                <VoiceAssistantButton
                  variant="secondary"
                  className="w-full sm:w-auto"
                  options={{ initialQuestion: heroQuestion.trim() || undefined }}
                />
                <Link
                  to={`/${locale}/rights`}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-5 py-2.5 text-sm font-semibold text-[var(--text-main)] text-center hover:bg-[var(--bg-elevated)] transition-colors whitespace-normal sm:whitespace-nowrap sm:shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span>{dict.hero.secondaryCta}</span>
                </Link>
                <Link
                  to={`/${locale}/complaint-authorities`}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-5 py-2.5 text-sm font-semibold text-[var(--text-main)] text-center hover:border-[var(--accent-primary)] transition-colors whitespace-normal sm:whitespace-nowrap sm:shrink-0"
                >
                  <Landmark className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span>{dict.authorities.pageTitle}</span>
                </Link>
              </div>
            </div>

            {/* Interactive Question Box */}
            <div className="lg:col-span-5 min-w-0">
              <form
                onSubmit={handleHeroSubmit}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <label
                    htmlFor="hero-question-input"
                    className="text-sm font-semibold text-[var(--text-main)]"
                  >
                    {dict.hero.primaryCta}
                  </label>
                  <VoiceAssistantButton
                    variant="compact"
                    options={{ initialQuestion: heroQuestion.trim() || undefined }}
                  />
                </div>

                <textarea
                  id="hero-question-input"
                  rows={3}
                  dir="auto"
                  value={heroQuestion}
                  onChange={(e) => setHeroQuestion(e.target.value)}
                  placeholder={dict.hero.inputExamples[exampleIndex] || dict.hero.inputPlaceholder}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-3 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/75 resize-none"
                />

                {/* Answer Language Selector */}
                <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="hero-answer-lang"
                      className="block text-xs text-[var(--text-secondary)] mb-1"
                    >
                      {dict.controls.answerLanguage}
                    </label>
                    <select
                      id="hero-answer-lang"
                      value={answerLanguage}
                      onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
                      className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-base sm:text-xs font-medium text-[var(--text-main)]"
                    >
                      {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label} ({opt.nativeLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] sm:min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0 sm:mt-5"
                  >
                    <span>{dict.hero.submitButton}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>

                {/* Clickable Placeholder Examples */}
                <div className="mt-4 pt-3.5 border-t border-[var(--border-hairline)]">
                  <div className="flex flex-wrap gap-1.5">
                    {dict.hero.inputExamples.slice(0, 3).map((ex, idx) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => {
                          setExampleIndex(idx);
                          setHeroQuestion(ex);
                        }}
                        className="max-w-full text-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 sm:py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors wrap-anywhere"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {dict.hero.demoNotice}
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Section B — Choose Your Situation (12 Legal Category Cards) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
              {dict.home.situationsTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
              {dict.home.situationsSubtitle}
            </p>
          </div>
          <Link
            to={`/${locale}/rights`}
            className="text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {dict.home.viewAllRights}
          </Link>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {RIGHTS_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/${locale}/rights?category=${encodeURIComponent(cat.slug)}`}
              className="group min-w-0 flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 hover:border-[var(--accent-primary)] transition-colors"
            >
              <div>
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent-primary)]">
                  <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors wrap-anywhere">
                  {cat.title[locale]}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {mode === 'simple'
                    ? cat.simpleDescription[locale]
                    : cat.advancedDescription[locale]}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold text-[var(--accent-primary)]">
                <span>{dict.home.exploreButton}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section C — How It Works (4 Steps) */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
              {dict.home.howItWorksTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
              {dict.home.howItWorksSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {dict.home.steps.map((step) => (
              <div
                key={step.number}
                className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5"
              >
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                  {step.number}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[var(--text-main)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section D — Legal Awareness & Section E — Popular Questions */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Awareness Essay Block */}
          <div className="lg:col-span-5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent-primary)] mb-4">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
              {dict.home.awarenessTitle}
            </h2>
            <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed">
              {dict.home.awarenessBody}
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-[var(--text-main)]">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-1" aria-hidden="true" />
                <span>{dict.controls.simpleMode}: {dict.controls.simpleModeDesc}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-1" aria-hidden="true" />
                <span>{dict.controls.advancedMode}: {dict.controls.advancedModeDesc}</span>
              </div>
            </div>
            <div className="mt-6">
              <Link
                to={`/${locale}/about`}
                className="text-sm font-semibold text-[var(--accent-primary)] hover:underline"
              >
                {dict.nav.about}
              </Link>
            </div>
          </div>

          {/* Popular Demo Questions */}
          <div className="lg:col-span-7 min-w-0">
            <h3 className="text-xl font-bold text-[var(--text-main)]">
              {dict.home.popularQuestionsTitle}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] mb-5">
              {dict.home.popularQuestionsSubtitle}
            </p>
            <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {SAMPLE_ASSISTANT_QUESTIONS.map((item) => {
                const text = item.text[locale] || item.text.en;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openAssistantWithQuestion(text)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 sm:py-4 text-start hover:bg-[var(--bg-elevated)] transition-colors first:rounded-t-xl last:rounded-b-xl"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--text-main)] wrap-anywhere">
                        {text}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
                        {dict.badges.demoContentLabel} · Roman Urdu: <span dir="ltr">{item.text.roman_ur}</span>
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section F — Explore Legal Resources (Rights & Law Library Preview) */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
                {dict.home.resourcesTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
                {dict.home.resourcesSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/${locale}/rights`}
                className="text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
              >
                {dict.home.viewAllRights}
              </Link>
              <span aria-hidden="true" className="text-[var(--border-hairline)]">|</span>
              <Link
                to={`/${locale}/law-library`}
                className="text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
              >
                {dict.home.viewLawLibrary}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Rights Previews */}
            <div className="space-y-3 min-w-0">
              {RIGHT_ITEMS.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  to={`/${locale}/rights/${item.slug}`}
                  className="block rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div className="text-xs text-[var(--text-secondary)] mb-1">
                    {dict.badges.demoContentLabel} · {item.lastUpdated}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-main)] wrap-anywhere">
                    {item.title[locale]}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {mode === 'simple' ? item.simpleIntro[locale] : item.advancedOverview[locale]}
                  </p>
                </Link>
              ))}
            </div>

            {/* Law Library Previews */}
            <div className="space-y-3 min-w-0">
              {LAW_DOCUMENTS.slice(0, 3).map((doc) => (
                <Link
                  key={doc.id}
                  to={`/${locale}/law-library?law=${encodeURIComponent(doc.id)}`}
                  className="block rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 hover:border-[var(--accent-primary)] transition-colors"
                >
                  <div className="text-xs text-[var(--text-secondary)] mb-1 wrap-anywhere">
                    {doc.year} · {doc.provisionReference}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-main)] wrap-anywhere">
                    {doc.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {mode === 'simple'
                      ? doc.simpleExplanation[locale]
                      : doc.advancedAnalysis[locale]}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section G — Multilingual Inclusion */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="max-w-2xl mb-6 sm:mb-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent-primary)] mb-4">
            <Languages className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
            {dict.home.multilingualTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {dict.home.multilingualSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-3">
          {SUPPORTED_LOCALES.map((code) => {
            const meta = LOCALE_META[code];
            const active = code === locale;
            return (
              <button
                key={code}
                type="button"
                onClick={() => switchLocale(code)}
                className={`min-w-0 rounded-xl border p-4 text-start transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="truncate">{meta.nameEnglish}</span>
                  <span className="shrink-0">{meta.dir.toUpperCase()}</span>
                </div>
                <div
                  dir={meta.dir}
                  lang={meta.code}
                  className="mt-2 text-lg font-bold text-[var(--text-main)]"
                >
                  {meta.nativeName}
                </div>
                <p
                  dir={meta.dir}
                  lang={meta.code}
                  className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed"
                >
                  {meta.sampleTagline}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section H — Final Call to Action */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 lg:py-16 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance">
              {dict.home.ctaTitle}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {dict.brand.independenceDisclaimer}
            </p>
          </div>
          <Link
            to={`/${locale}/assistant`}
            className="inline-flex min-h-[44px] w-full md:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-white text-center hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap shrink-0"
          >
            <span>{dict.home.ctaButton}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
