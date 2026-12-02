import { Link } from 'react-router-dom';
import { CheckCircle2, FileEdit, FileText, XCircle } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { getJurisdictionById } from '../../lib/constants/jurisdictions';
import { getComplaintCategoryById } from '../../lib/mock-data/complaintCategoriesData';
import type { ComplaintAuthority } from '../../types/legal';
import { EscalationPath } from './EscalationPath';
import { OfficialSourceLinks } from './OfficialSourceLinks';
import { RelatedAuthorities } from './RelatedAuthorities';
import { VerificationStatus } from './VerificationStatus';
import { ReadAloudButton } from '../shared/ReadAloudButton';

interface AuthorityDetailProps {
  authority: ComplaintAuthority;
}

export function AuthorityDetail({ authority }: AuthorityDetailProps) {
  const { locale, dict, mode } = useAppSettings();

  const jurisdictionLabels = authority.jurisdictions
    .map((id) => getJurisdictionById(id).name[locale])
    .join(' · ');

  const categoryLabels = authority.categories
    .map((id) => getComplaintCategoryById(id).title[locale])
    .join(' · ');

  const procedureSteps = authority.complaintProcedure[locale] || authority.complaintProcedure.en;

  return (
    <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-8 space-y-6 sm:space-y-8 min-w-0">
      {/* Header */}
      <header className="border-b border-[var(--border-hairline)] pb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--accent-primary)]">
              {authority.organizationType}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {authority.level === 'federal'
                ? dict.authorities.filterFederal
                : authority.level === 'provincial'
                  ? dict.authorities.filterProvincial
                  : dict.authorities.filterLocal}
            </span>
          </div>
          <VerificationStatus
            status={authority.verificationStatus}
            lastVerified={authority.lastVerified}
          />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-main)] text-balance wrap-anywhere">
          {authority.name}
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-main)] leading-relaxed max-w-3xl wrap-anywhere">
          {mode === 'simple'
            ? authority.simpleExplanation[locale]
            : authority.description[locale]}
        </p>

        {mode === 'advanced' && (
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl wrap-anywhere">
            {authority.simpleExplanation[locale]}
          </p>
        )}

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3 min-w-0">
            <dt className="font-semibold text-[var(--text-main)] mb-1">
              {dict.controls.jurisdiction}
            </dt>
            <dd className="text-[var(--text-secondary)] leading-relaxed wrap-anywhere">{jurisdictionLabels}</dd>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3 min-w-0">
            <dt className="font-semibold text-[var(--text-main)] mb-1">
              {dict.authorities.fieldCategory}
            </dt>
            <dd className="text-[var(--text-secondary)] leading-relaxed wrap-anywhere">{categoryLabels}</dd>
          </div>
        </dl>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            to={`/${locale}/complaint-authorities?tab=prepare&authority=${encodeURIComponent(
              authority.id
            )}`}
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <FileEdit className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dict.authorities.prepareMyComplaint}</span>
          </Link>
          <ReadAloudButton
            text={[
              authority.name,
              mode === 'simple'
                ? authority.simpleExplanation[locale]
                : authority.description[locale],
              authority.acceptedIssues.join('. '),
              authority.excludedIssues.join('. '),
              (authority.priorSteps || []).join('. '),
              procedureSteps.join('. '),
            ]
              .filter(Boolean)
              .join('. ')}
          />
        </div>
      </header>

      {/* Official Links & External Warning */}
      <section className="space-y-3">
        <OfficialSourceLinks authority={authority} />
      </section>

      {/* Accepted vs Excluded Issues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 min-w-0">
          <h2 className="text-sm font-semibold text-[var(--text-main)] mb-3">
            {dict.authorities.acceptedIssues}
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] wrap-anywhere">
            {authority.acceptedIssues.map((issue) => (
              <li key={issue} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 sm:p-5 min-w-0">
          <h2 className="text-sm font-semibold text-[var(--text-main)] mb-3">
            {dict.authorities.excludedIssues}
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)] wrap-anywhere">
            {authority.excludedIssues.map((issue) => (
              <li key={issue} className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Prior Steps & Escalation */}
      <EscalationPath
        priorSteps={authority.priorSteps}
        escalationOptions={authority.escalationOptions}
      />

      {/* Procedure & Required Documents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-main)] mb-3">
            {dict.authorities.procedureTitle}
          </h2>
          <ol className="space-y-2.5 wrap-anywhere">
            {procedureSteps.map((step, idx) => (
              <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {authority.requiredDocuments && authority.requiredDocuments.length > 0 && (
          <section className="min-w-0">
            <h2 className="text-base font-semibold text-[var(--text-main)] mb-3">
              {dict.authorities.requiredDocuments}
            </h2>
            <ul className="space-y-2 wrap-anywhere">
              {authority.requiredDocuments.map((doc) => (
                <li key={doc} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                  <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Verification Notes if any */}
      {authority.notes && authority.notes.length > 0 && (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 text-xs text-[var(--text-secondary)] space-y-1 wrap-anywhere">
          {authority.notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      )}

      {/* Related Authorities */}
      <RelatedAuthorities relatedIds={authority.relatedAuthorityIds} />
    </article>
  );
}
