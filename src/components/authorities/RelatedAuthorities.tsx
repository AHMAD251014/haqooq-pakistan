import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { getAuthorityById } from '../../lib/services/authorityFinderService';
import { VerificationStatus } from './VerificationStatus';

interface RelatedAuthoritiesProps {
  relatedIds?: string[];
}

export function RelatedAuthorities({ relatedIds = [] }: RelatedAuthoritiesProps) {
  const { locale, dict, mode } = useAppSettings();

  const items = relatedIds
    .map((id) => getAuthorityById(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  if (items.length === 0) return null;

  return (
    <section className="pt-6 border-t border-[var(--border-hairline)]">
      <h2 className="text-lg font-semibold text-[var(--text-main)] mb-4">
        {dict.authorities.relatedTitle}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((auth) => (
          <Link
            key={auth.id}
            to={`/${locale}/complaint-authorities/${auth.id}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">
                {auth.organizationType}
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors">
                {auth.shortName || auth.name}
              </h3>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                {mode === 'simple' ? auth.simpleExplanation[locale] : auth.description[locale]}
              </p>
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
              <VerificationStatus status={auth.verificationStatus} />
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0 rtl:rotate-180" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
