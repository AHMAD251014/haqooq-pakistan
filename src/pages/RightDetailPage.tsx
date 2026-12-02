import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Landmark } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { rightsService } from '../lib/services/rightsService';
import { RIGHT_ITEMS } from '../lib/mock-data/rightsData';
import type { ComplaintCategoryId, RightItem } from '../types/legal';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { SourceCitationCard } from '../components/shared/SourceCitationCard';
import { JurisdictionBar } from '../components/shared/JurisdictionBar';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';

const RIGHT_CATEGORY_TO_AUTHORITY: Record<string, ComplaintCategoryId> = {
  'police-and-criminal': 'police_law_enforcement',
  'fundamental-rights': 'human_rights',
  'cybercrime-online-harassment': 'cybercrime',
  'employment-and-labour': 'employment_labour',
  'consumer-protection': 'consumer_complaints',
  'property-and-tenant': 'property_land',
  'family-and-marriage': 'family_womens_rights',
  'womens-rights': 'workplace_harassment',
  'childrens-rights': 'child_protection',
  'human-rights': 'human_rights',
  'government-services': 'government_departments',
  'financial-fraud-scams': 'banking_finance',
};

export function RightDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, dict, mode } = useAppSettings();
  const [item, setItem] = useState<RightItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    rightsService.getRightBySlug(slug || '').then((res) => {
      if (active) {
        setItem(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="h-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] animate-pulse" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 text-center">
        <h1 className="text-2xl font-bold text-[var(--text-main)]">{dict.rights.noResults}</h1>
        <Link
          to={`/${locale}/rights`}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          <span>{dict.rights.backToRights}</span>
        </Link>
      </div>
    );
  }

  const relatedItems = RIGHT_ITEMS.filter((r) => item.relatedSlugs.includes(r.slug));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <Link
        to={`/${locale}/rights`}
        className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span>{dict.rights.backToRights}</span>
      </Link>

      <DemoModeBanner />
      <JurisdictionBar showCityInput={false} />

      <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-6 sm:space-y-8 min-w-0">
        <header className="border-b border-[var(--border-hairline)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className={item.verificationStatus === 'verified_reference' ? 'font-medium text-[var(--accent-primary)]' : ''}>
                {item.verificationStatus === 'verified_reference'
                  ? 'Verified Pakistani Reference'
                  : dict.badges.demoContentLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Updated: {item.lastUpdated}</span>
            </div>
            <ReadAloudButton
              language={locale}
              text={[
                item.title[locale],
                item.simpleIntro[locale],
                mode === 'advanced' ? item.advancedOverview[locale] : '',
                `${dict.rights.whyItMatters}: ${item.whyItMatters[locale]}`,
                `${dict.rights.whenItApplies}: ${item.whenItApplies[locale].join('. ')}`,
                `${dict.rights.exampleSituation}: ${item.exampleSituation[locale]}`,
                `${dict.rights.potentialActions}: ${item.potentialActions[locale].join('. ')}`,
                `${dict.rights.evidencePreserve}: ${item.evidenceToPreserve[locale].join('. ')}`,
              ]
                .filter(Boolean)
                .join('. ')}
            />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance wrap-anywhere">
            {item.title[locale]}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[var(--text-main)] leading-relaxed max-w-3xl wrap-anywhere">
            {item.simpleIntro[locale]}
          </p>
          {mode === 'advanced' && (
            <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4">
              <h2 className="text-xs font-semibold text-[var(--accent-primary)] mb-1">
                {dict.controls.advancedMode}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {item.advancedOverview[locale]}
              </p>
            </div>
          )}
        </header>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            {dict.rights.whyItMatters}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            {item.whyItMatters[locale]}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            {dict.rights.whenItApplies}
          </h2>
          <ul className="mt-3 space-y-2">
            {item.whenItApplies[locale].map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {dict.rights.exampleSituation}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            {item.exampleSituation[locale]}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              {dict.rights.potentialActions}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {item.potentialActions[locale].map((act, idx) => (
                <li key={act} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] wrap-anywhere">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              {dict.rights.evidencePreserve}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {item.evidenceToPreserve[locale].map((ev) => (
                <li key={ev} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] wrap-anywhere">
                  <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Contextual Official Authority Finder Link */}
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <Landmark className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">
                {dict.assistant.sections.reportWhere}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] wrap-anywhere">
                {dict.authorities.pageLead}
              </p>
            </div>
          </div>
          <Link
            to={`/${locale}/complaint-authorities?category=${encodeURIComponent(
              RIGHT_CATEGORY_TO_AUTHORITY[item.categorySlug] || 'government_departments'
            )}`}
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <span>{dict.assistant.findAuthorityCta}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
          </Link>
        </section>

        <section className="pt-6 border-t border-[var(--border-hairline)]">
          <h2 className="text-lg font-semibold text-[var(--text-main)] mb-3">
            {dict.rights.sourcesTitle}
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {item.sources.map((src) => (
              <SourceCitationCard key={src.id} source={src} />
            ))}
          </div>
        </section>

        {relatedItems.length > 0 && (
          <section className="pt-6 border-t border-[var(--border-hairline)]">
            <h2 className="text-lg font-semibold text-[var(--text-main)] mb-3">
              {dict.rights.relatedTopics}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/${locale}/rights/${rel.slug}`}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 min-w-0 hover:border-[var(--accent-primary)] transition-colors"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">
                    {rel.title[locale]}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2 wrap-anywhere">
                    {rel.simpleIntro[locale]}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
