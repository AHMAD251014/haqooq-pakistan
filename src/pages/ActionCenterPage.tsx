import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Info, Landmark } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { complaintService } from '../lib/services/complaintService';
import type { ActionGuide, ComplaintCategoryId } from '../types/legal';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { CategoryIcon } from '../components/shared/CategoryIcon';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';

const GUIDE_TO_CATEGORY: Record<string, ComplaintCategoryId> = {
  'report-a-crime': 'crime_criminal',
  'report-cyber-harassment': 'cybercrime',
  'file-consumer-complaint': 'consumer_complaints',
  'report-workplace-violations': 'employment_labour',
  'resolve-tenancy-disputes': 'property_land',
  'report-corruption': 'corruption_misconduct',
  'seek-human-rights-assistance': 'human_rights',
  'find-legal-aid': 'human_rights',
  'understand-police-complaint-procedures': 'police_law_enforcement',
  'report-financial-fraud': 'banking_finance',
};

export function ActionCenterPage() {
  const { locale, dict } = useAppSettings();
  const [guides, setGuides] = useState<ActionGuide[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<ActionGuide | null>(null);

  useEffect(() => {
    complaintService.getActionGuides().then((res) => {
      setGuides(res);
      if (res.length > 0) {
        setSelectedGuide(res[0]);
      }
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
            {dict.actionCenter.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
            {dict.actionCenter.subtitle}
          </p>
        </div>
        <div className="flex flex-col min-[380px]:flex-row flex-wrap items-stretch min-[380px]:items-center gap-2.5 self-stretch md:self-start">
          <Link
            to={`/${locale}/complaint-authorities`}
            className="inline-flex min-h-[44px] sm:min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <Landmark className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span>{dict.nav.findAuthority}</span>
          </Link>
          <Link
            to={`/${locale}/complaint-guide`}
            className="inline-flex min-h-[44px] sm:min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <span>{dict.nav.complaintGuide}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <DemoModeBanner />

      <p className="text-sm text-[var(--text-secondary)]">{dict.actionCenter.selectGuide}</p>

      {/* 10 Action Situation Cards */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-3">
        {guides.map((guide) => {
          const active = selectedGuide?.id === guide.id;
          return (
            <button
              key={guide.id}
              type="button"
              onClick={() => setSelectedGuide(guide)}
              className={`rounded-xl border p-4 min-w-0 text-start transition-colors flex flex-col justify-between ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <div className="min-w-0">
                <div className="mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-main)] text-[var(--accent-primary)] border border-[var(--border-hairline)]">
                  <CategoryIcon name={guide.iconName} className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-semibold text-[var(--text-main)] wrap-anywhere">
                  {guide.title[locale]}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed wrap-anywhere">
                  {guide.summary[locale]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 7-Step Action Guide Detail */}
      {selectedGuide && (
        <section
          aria-live="polite"
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-6 min-w-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
            <div className="space-y-1 min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-main)] wrap-anywhere">
                {selectedGuide.title[locale]}
              </h2>
              <span
                className={`inline-block text-xs font-medium ${
                  selectedGuide.verificationStatus === 'verified_reference'
                    ? 'text-[var(--accent-primary)]'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {selectedGuide.verificationStatus === 'verified_reference'
                  ? 'Verified Pakistani Reference'
                  : dict.badges.pendingVerification}
              </span>
            </div>
            <ReadAloudButton
              text={[
                selectedGuide.title[locale],
                selectedGuide.understandSituation,
                selectedGuide.possibleLegalIssue,
                selectedGuide.relevantAuthorityNote,
                selectedGuide.complaintProcessSteps.join('. '),
                selectedGuide.documentsToPrepare.join('. '),
                selectedGuide.officialChannelStatus,
                selectedGuide.followUpSteps.join('. '),
              ]
                .filter(Boolean)
                .join('. ')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[0]}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedGuide.understandSituation}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[1]}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedGuide.possibleLegalIssue}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[2]}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedGuide.relevantAuthorityNote}
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text-main)]">
                      {dict.actionCenter.stepLabels[5]}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {selectedGuide.officialChannelStatus}
                    </p>
                    <Link
                      to={`/${locale}/complaint-authorities?category=${encodeURIComponent(
                        GUIDE_TO_CATEGORY[selectedGuide.slug] || 'government_departments'
                      )}`}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      <span>{dict.assistant.findAuthorityCta}</span>
                      <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[3]}
                </h3>
                <ol className="mt-2 space-y-2">
                  {selectedGuide.complaintProcessSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] wrap-anywhere">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[4]}
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {selectedGuide.documentsToPrepare.map((doc) => (
                    <li key={doc} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                      <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {dict.actionCenter.stepLabels[6]}
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {selectedGuide.followUpSteps.map((fu) => (
                    <li key={fu} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{fu}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
