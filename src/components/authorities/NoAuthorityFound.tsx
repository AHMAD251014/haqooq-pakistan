import { Link } from 'react-router-dom';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';

interface NoAuthorityFoundProps {
  onReset: () => void;
}

export function NoAuthorityFound({ onReset }: NoAuthorityFoundProps) {
  const { locale, dict } = useAppSettings();

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 text-center space-y-4">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-main)] border border-[var(--border-hairline)] text-[var(--accent-primary)]">
        <HelpCircle className="w-5 h-5" aria-hidden="true" />
      </div>
      <div className="max-w-xl mx-auto space-y-2">
        <h3 className="text-lg font-semibold text-[var(--text-main)]">
          {dict.authorities.noResultsTitle}
        </h3>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {dict.authorities.noResultsBody}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.authorities.resetFinder}</span>
        </button>
        <Link
          to={`/${locale}/complaint-authorities/pcp`}
          className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          Pakistan Citizen&apos;s Portal (PCP)
        </Link>
        <Link
          to={`/${locale}/assistant`}
          className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          {dict.nav.assistant}
        </Link>
      </div>
    </div>
  );
}
