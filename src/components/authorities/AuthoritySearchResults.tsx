import { useAppSettings } from '../../context/AppSettingsContext';
import type { AuthorityFinderQuery, AuthorityMatchResult, ComplaintAuthority } from '../../types/legal';
import { AuthorityCard } from './AuthorityCard';
import { NoAuthorityFound } from './NoAuthorityFound';

interface AuthoritySearchResultsProps {
  results: AuthorityMatchResult[];
  filters: AuthorityFinderQuery;
  onUpdateFilters: (patch: Partial<AuthorityFinderQuery>) => void;
  onResetAll: () => void;
  onPrepareComplaint: (authority: ComplaintAuthority) => void;
}

export function AuthoritySearchResults({
  results,
  filters,
  onUpdateFilters,
  onResetAll,
  onPrepareComplaint,
}: AuthoritySearchResultsProps) {
  const { locale, dict } = useAppSettings();

  const levelTabs: { id: NonNullable<AuthorityFinderQuery['level']>; label: string }[] = [
    { id: 'all', label: dict.authorities.filterLevelAll },
    { id: 'federal', label: dict.authorities.filterFederal },
    { id: 'provincial', label: dict.authorities.filterProvincial },
    { id: 'local', label: dict.authorities.filterLocal },
  ];

  return (
    <div className="space-y-5">
      {/* Filter & Sort Controls */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Level Segmented Control */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
            {levelTabs.map((tab) => {
              const active = (filters.level || 'all') === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onUpdateFilters({ level: tab.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="auth-sort-select"
              className="text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap"
            >
              {dict.authorities.sortLabel}:
            </label>
            <select
              id="auth-sort-select"
              value={filters.sortBy || 'best_match'}
              onChange={(e) =>
                onUpdateFilters({
                  sortBy: e.target.value as AuthorityFinderQuery['sortBy'],
                })
              }
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)]"
            >
              <option value="best_match">{dict.authorities.sortBestMatch}</option>
              <option value="jurisdiction">{dict.authorities.sortJurisdiction}</option>
              <option value="online_portal">{dict.authorities.sortOnline}</option>
            </select>
          </div>
        </div>

        {/* Channel & Verification Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-main)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(filters.onlineOnly)}
                onChange={(e) => onUpdateFilters({ onlineOnly: e.target.checked })}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.authorities.filterOnline}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(filters.helplineOnly)}
                onChange={(e) => onUpdateFilters({ helplineOnly: e.target.checked })}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.authorities.filterHelpline}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(filters.officeOnly)}
                onChange={(e) => onUpdateFilters({ officeOnly: e.target.checked })}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.authorities.filterOffice}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(filters.verifiedOnly)}
                onChange={(e) => onUpdateFilters({ verifiedOnly: e.target.checked })}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.authorities.filterVerified}</span>
            </label>
          </div>

          <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
            {results.length} {dict.authorities.resultsCount}
          </span>
        </div>
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <NoAuthorityFound onReset={onResetAll} />
      ) : (
        <div className="space-y-4">
          {results.map((match) => (
            <AuthorityCard
              key={match.authority.id}
              authority={match.authority}
              rank={match.rank}
              matchReason={match.matchReason[locale]}
              onPrepareComplaint={onPrepareComplaint}
            />
          ))}
        </div>
      )}
    </div>
  );
}
