import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FileEdit, Phone } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import type { AuthorityMatchResult, ComplaintAuthority } from '../../types/legal';
import { VerificationStatus } from './VerificationStatus';

interface AuthorityCardProps {
  authority: ComplaintAuthority;
  rank?: AuthorityMatchResult['rank'];
  matchReason?: string;
  onPrepareComplaint?: (authority: ComplaintAuthority) => void;
}

export function AuthorityCard({
  authority,
  rank,
  matchReason,
  onPrepareComplaint,
}: AuthorityCardProps) {
  const { locale, dict, mode } = useAppSettings();

  const roleLabel =
    rank === 'primary'
      ? dict.authorities.rolePrimary
      : rank === 'escalation'
        ? dict.authorities.roleEscalation
        : rank === 'secondary'
          ? dict.authorities.roleSecondary
          : null;

  const levelLabel =
    authority.level === 'federal'
      ? dict.authorities.filterFederal
      : authority.level === 'provincial'
        ? dict.authorities.filterProvincial
        : dict.authorities.filterLocal;

  const summary =
    mode === 'simple' ? authority.simpleExplanation[locale] : authority.description[locale];

  return (
    <article className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 min-w-0 flex flex-col justify-between gap-4 hover:border-[var(--accent-primary)]/70 transition-colors">
      <div className="space-y-3 min-w-0">
        {/* Zero-pill unboxed metadata header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {roleLabel && (
              <>
                <span
                  className={`font-semibold ${
                    rank === 'primary'
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-main)]'
                  }`}
                >
                  {roleLabel}
                </span>
                <span aria-hidden="true" className="text-[var(--border-hairline)]">
                  ·
                </span>
              </>
            )}
            <span className="text-[var(--text-secondary)]">{levelLabel}</span>
            <span aria-hidden="true" className="text-[var(--border-hairline)]">
              ·
            </span>
            <span className="text-[var(--text-secondary)]">{authority.organizationType}</span>
          </div>

          <VerificationStatus
            status={authority.verificationStatus}
            lastVerified={authority.lastVerified}
          />
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-[var(--text-main)] leading-snug wrap-anywhere">
            <Link
              to={`/${locale}/complaint-authorities/${authority.id}`}
              className="hover:text-[var(--accent-primary)] transition-colors"
            >
              {authority.name}
            </Link>
          </h3>
          {matchReason && (
            <p className="mt-1 text-xs font-medium text-[var(--accent-primary)] wrap-anywhere">
              {matchReason}
            </p>
          )}
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed wrap-anywhere">{summary}</p>

        {/* Prior Steps Warning (if critical) */}
        {authority.priorSteps && authority.priorSteps.length > 0 && (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] leading-relaxed wrap-anywhere">
            <strong className="font-semibold text-[var(--text-main)]">
              {dict.authorities.priorSteps}:{' '}
            </strong>
            <span>{authority.priorSteps[0]}</span>
          </div>
        )}

        {/* Unboxed Contact & Channel Line */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
          <span>
            {authority.submissionMethod
              .map((m) =>
                m === 'online'
                  ? dict.authorities.filterOnline
                  : m === 'phone'
                    ? dict.authorities.filterHelpline
                    : m === 'in-person'
                      ? dict.authorities.filterOffice
                      : m
              )
              .join(' · ')}
          </span>
          {authority.helpline && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[var(--text-main)]">
                <Phone className="w-3 h-3 text-[var(--accent-primary)]" aria-hidden="true" />
                <span dir="ltr">{authority.helpline}</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col min-[420px]:flex-row flex-wrap items-stretch min-[420px]:items-center gap-2.5">
        <Link
          to={`/${locale}/complaint-authorities/${authority.id}`}
          className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
        >
          <span>{dict.authorities.viewDetails}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
        </Link>

        {authority.complaintPortal ? (
          <a
            href={authority.complaintPortal}
            target="_blank"
            rel="noopener noreferrer"
            title={dict.authorities.externalWarning}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <span>{dict.authorities.visitPortal}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        ) : authority.officialWebsite ? (
          <a
            href={authority.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            title={dict.authorities.externalWarning}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <span>{dict.authorities.visitWebsite}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        ) : null}

        {onPrepareComplaint && (
          <button
            type="button"
            onClick={() => onPrepareComplaint(authority)}
            className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
          >
            <FileEdit className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span>{dict.authorities.prepareMyComplaint}</span>
          </button>
        )}
      </div>
    </article>
  );
}
