import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { rightsService } from '../lib/services/rightsService';
import { RIGHTS_CATEGORIES } from '../lib/mock-data/rightsData';
import type { RightItem } from '../types/legal';
import { JurisdictionBar } from '../components/shared/JurisdictionBar';
import { DemoModeBanner } from '../components/shared/DemoModeBanner';
import { CategoryIcon } from '../components/shared/CategoryIcon';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';

export function RightsPage() {
  const { locale, dict, jurisdiction, mode } = useAppSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [items, setItems] = useState<RightItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    const urlQ = searchParams.get('q');
    if (urlQ !== null) setQuery(urlQ);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    rightsService
      .searchRights({
        query,
        categorySlug: selectedCategory,
        jurisdiction,
      })
      .then((res) => {
        if (active) {
          setItems(res);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [query, selectedCategory, jurisdiction]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    handleCategoryChange('all');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
          {dict.rights.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
          {dict.rights.subtitle}
        </p>
      </div>

      <DemoModeBanner />
      <JurisdictionBar showCityInput={false} />

      {/* Search & Category Controls */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.rights.searchPlaceholder}
            aria-label={dict.rights.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] ps-10 pe-4 py-3 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Rights categories">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {dict.rights.allCategories}
          </button>
          {RIGHTS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                selectedCategory === cat.slug
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <CategoryIcon name={cat.iconName} className="w-3.5 h-3.5" />
              <span>{cat.title[locale]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">{dict.rights.noResults}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            {dict.rights.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 min-w-0 hover:border-[var(--accent-primary)] transition-colors"
            >
              <Link to={`/${locale}/rights/${item.slug}`} className="block min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] mb-2">
                  <span className={item.verificationStatus === 'verified_reference' ? 'font-medium text-[var(--accent-primary)]' : ''}>
                    {item.verificationStatus === 'verified_reference'
                      ? 'Verified Pakistani Reference'
                      : dict.badges.demoContentLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{item.lastUpdated}</span>
                </div>
                <h2 className="text-lg font-semibold text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors wrap-anywhere">
                  {item.title[locale]}
                </h2>
                <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed wrap-anywhere">
                  {mode === 'simple' ? item.simpleIntro[locale] : item.advancedOverview[locale]}
                </p>
              </Link>
              <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                <ReadAloudButton
                  compact
                  language={locale}
                  text={`${item.title[locale]}. ${
                    mode === 'simple' ? item.simpleIntro[locale] : item.advancedOverview[locale]
                  }`}
                />
                <Link
                  to={`/${locale}/rights/${item.slug}`}
                  className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{dict.home.exploreButton}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
