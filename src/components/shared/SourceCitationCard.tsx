import { CheckCircle2, Clock, ExternalLink, Info } from 'lucide-react';
import type { LegalSource } from '../../types/legal';
import { getJurisdictionById } from '../../lib/constants/jurisdictions';
import { useAppSettings } from '../../context/AppSettingsContext';

interface SourceCitationCardProps {
  source: LegalSource;
}

export function SourceCitationCard({ source }: SourceCitationCardProps) {
  const { locale } = useAppSettings();
  const jurisdiction = getJurisdictionById(source.jurisdiction);

  const statusMeta =
    source.verificationStatus === 'verified_reference'
      ? {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />,
          label: 'Verified Reference',
          tone: 'text-emerald-700 dark:text-emerald-400',
        }
      : source.verificationStatus === 'pending_verification'
        ? {
            icon: <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />,
            label: 'Pending Verification',
            tone: 'text-amber-700 dark:text-amber-400',
          }
        : {
            icon: <Info className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />,
            label: 'Demo Placeholder',
            tone: 'text-[var(--text-secondary)]',
          };

  return (
    <div className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
        <span className={`inline-flex items-center gap-1.5 font-medium ${statusMeta.tone}`}>
          {statusMeta.icon}
          <span>{statusMeta.label}</span>
        </span>
        <span className="text-[var(--text-secondary)] font-mono-tabular">
          Last checked: {source.lastVerifiedDate}
        </span>
      </div>

      <h4 className="text-sm font-semibold text-[var(--text-main)] leading-snug wrap-anywhere">
        {source.title}
      </h4>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
        <span className="wrap-anywhere">{source.provisionLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{jurisdiction.name[locale]}</span>
        <span aria-hidden="true">·</span>
        <span>{source.sourceName}</span>
      </div>

      <div className="mt-2.5 text-xs">
        {source.officialUrlPlaceholder ? (
          <a
            href={source.officialUrlPlaceholder}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-1 text-[var(--accent-primary)] hover:underline break-all"
          >
            <span>Official source link</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <span className="text-[var(--text-secondary)] italic">
            Official gazette link will be attached after Phase 2 verification.
          </span>
        )}
      </div>
    </div>
  );
}
