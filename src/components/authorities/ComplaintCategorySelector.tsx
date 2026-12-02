import { useState } from 'react';
import { Search } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { COMPLAINT_CATEGORIES } from '../../lib/mock-data/complaintCategoriesData';
import { CategoryIcon } from '../shared/CategoryIcon';
import type { ComplaintCategoryId } from '../../types/legal';

interface ComplaintCategorySelectorProps {
  selectedCategory: ComplaintCategoryId | 'all';
  onSelect: (category: ComplaintCategoryId | 'all') => void;
  showAllOption?: boolean;
}

export function ComplaintCategorySelector({
  selectedCategory,
  onSelect,
  showAllOption = true,
}: ComplaintCategorySelectorProps) {
  const { locale, dict } = useAppSettings();
  const [search, setSearch] = useState('');

  const filtered = COMPLAINT_CATEGORIES.filter((cat) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.title[locale].toLowerCase().includes(q) ||
      cat.title.en.toLowerCase().includes(q) ||
      cat.shortDesc[locale].toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md min-w-0">
          <Search
            className="w-4 h-4 text-[var(--text-secondary)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            dir="auto"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.authorities.categorySearchPlaceholder}
            aria-label={dict.authorities.categorySearchPlaceholder}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] ps-9 pe-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
          />
        </div>

        {showAllOption && (
          <button
            type="button"
            onClick={() => onSelect('all')}
            className={`inline-flex min-h-[40px] sm:min-h-[38px] items-center justify-center rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-main)] hover:border-[var(--accent-primary)]'
            }`}
          >
            {dict.authorities.allCategories}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pe-1">
        {filtered.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className={`flex items-start gap-3 rounded-lg border p-3 min-w-0 text-start transition-colors ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-main)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-primary)] shrink-0 mt-0.5">
                <CategoryIcon name={cat.iconName} className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs sm:text-sm font-semibold text-[var(--text-main)] leading-snug wrap-anywhere">
                  {cat.title[locale]}
                </span>
                <span className="mt-1 block text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 wrap-anywhere">
                  {cat.shortDesc[locale]}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
