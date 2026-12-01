import { AlertCircle, ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import type { ComplaintAuthority } from '../../types/legal';

interface OfficialSourceLinksProps {
  authority: ComplaintAuthority;
}

export function OfficialSourceLinks({ authority }: OfficialSourceLinksProps) {
  const { dict } = useAppSettings();

  const hasAnyLink =
    authority.complaintPortal ||
    authority.officialWebsite ||
    authority.helpline ||
    authority.email ||
    authority.officeLocator;

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          {dict.authorities.portalLanguageLabel}:{' '}
          <strong className="font-medium text-[var(--text-main)]">
            {authority.externalPortalLanguages}
          </strong>
        </span>
      </div>

      {hasAnyLink ? (
        <dl className="divide-y divide-[var(--border-hairline)] text-sm">
          {authority.complaintPortal && (
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{dict.authorities.complaintPortal}</span>
              </dt>
              <dd className="min-w-0">
                <a
                  href={authority.complaintPortal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline break-all"
                >
                  <span dir="ltr">{authority.complaintPortal}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}

          {authority.officialWebsite && (
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{dict.authorities.officialWebsite}</span>
              </dt>
              <dd className="min-w-0">
                <a
                  href={authority.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--text-main)] hover:text-[var(--accent-primary)] hover:underline break-all"
                >
                  <span dir="ltr">{authority.officialWebsite}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}

          {authority.helpline && (
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <Phone className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{dict.authorities.helpline}</span>
              </dt>
              <dd dir="ltr" className="font-mono-tabular font-semibold text-[var(--text-main)]">
                {authority.helpline}
              </dd>
            </div>
          )}

          {authority.email && (
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <Mail className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{dict.authorities.emailLabel}</span>
              </dt>
              <dd>
                <a
                  href={`mailto:${authority.email}`}
                  dir="ltr"
                  className="font-mono-tabular text-[var(--text-main)] hover:text-[var(--accent-primary)] hover:underline"
                >
                  {authority.email}
                </a>
              </dd>
            </div>
          )}

          {authority.officeLocator && (
            <div className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{dict.authorities.officeLocator}</span>
              </dt>
              <dd className="min-w-0">
                <a
                  href={authority.officeLocator}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--text-main)] hover:text-[var(--accent-primary)] hover:underline break-all"
                >
                  <span dir="ltr">{authority.officeLocator}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {dict.authorities.needsReviewLabel}
        </p>
      )}

      <div className="pt-3 border-t border-[var(--border-hairline)] flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{dict.authorities.externalWarning}</span>
      </div>
    </div>
  );
}
