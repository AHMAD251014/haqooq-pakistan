import React from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { AUTHORITY_SAMPLE_PROMPTS } from '../../lib/mock-data/complaintCategoriesData';
import type { ComplaintCategoryId, RespondentType } from '../../types/legal';

interface AuthorityFinderHeroProps {
  problemText: string;
  onProblemTextChange: (value: string) => void;
  onSubmitProblem: (e?: React.FormEvent) => void;
  onSelectSample: (
    text: string,
    categoryHint: ComplaintCategoryId,
    respondentHint?: RespondentType
  ) => void;
}

export function AuthorityFinderHero({
  problemText,
  onProblemTextChange,
  onSubmitProblem,
  onSelectSample,
}: AuthorityFinderHeroProps) {
  const { dict } = useAppSettings();

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-6 min-w-0">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[var(--accent-primary)] mb-2">
          {dict.authorities.pageSubtitle}
        </p>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold tracking-tight text-[var(--text-main)] text-balance leading-tight">
          {dict.authorities.pageTitle}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          {dict.authorities.pageLead}
        </p>
      </div>

      <form onSubmit={onSubmitProblem} className="space-y-3">
        <label
          htmlFor="authority-problem-input"
          className="block text-xs font-semibold text-[var(--text-main)]"
        >
          {dict.authorities.describeLabel}
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[var(--text-secondary)] absolute start-3.5 top-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <textarea
              id="authority-problem-input"
              rows={2}
              dir="auto"
              value={problemText}
              onChange={(e) => onProblemTextChange(e.target.value)}
              placeholder={dict.authorities.describePlaceholder}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] ps-10 pe-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/75 resize-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] sm:self-stretch items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{dict.authorities.findButton}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </form>

      <div className="pt-4 border-t border-[var(--border-hairline)]">
        <p className="text-xs font-medium text-[var(--text-secondary)] mb-2.5">
          {dict.authorities.sampleLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {AUTHORITY_SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() =>
                onSelectSample(sample.label, sample.categoryHint, sample.respondentHint)
              }
              className="max-w-full min-h-[38px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-start text-xs text-[var(--text-main)] wrap-anywhere hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
