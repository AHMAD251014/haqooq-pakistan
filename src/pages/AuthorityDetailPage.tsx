import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { getAuthorityById } from '../lib/services/authorityFinderService';
import { AuthorityDetail } from '../components/authorities/AuthorityDetail';
import { AuthorityEmergencyNotice } from '../components/authorities/AuthorityEmergencyNotice';

export function AuthorityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { locale, dict, jurisdiction } = useAppSettings();
  const authority = id ? getAuthorityById(id) : undefined;

  if (!authority) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--text-main)]">
          {dict.authorities.noResultsTitle}
        </h1>
        <Link
          to={`/${locale}/complaint-authorities`}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          <span>{dict.authorities.backToDirectory}</span>
        </Link>
      </div>
    );
  }

  const showEmergency =
    authority.categories.includes('child_protection') ||
    authority.categories.includes('police_law_enforcement') ||
    authority.categories.includes('crime_criminal');

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 lg:py-10 space-y-6">
      <Link
        to={`/${locale}/complaint-authorities`}
        className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)]"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span>{dict.authorities.backToDirectory}</span>
      </Link>

      {showEmergency && <AuthorityEmergencyNotice jurisdiction={jurisdiction} compact />}

      <AuthorityDetail authority={authority} />
    </div>
  );
}
