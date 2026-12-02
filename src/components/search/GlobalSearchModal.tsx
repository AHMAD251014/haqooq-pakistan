import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CornerDownLeft,
  MessageSquare,
  Scale,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { JURISDICTIONS, getJurisdictionById } from '../../lib/constants/jurisdictions';
import { RIGHTS_CATEGORIES } from '../../lib/mock-data/rightsData';
import { LAW_CATEGORIES } from '../../lib/mock-data/lawLibraryData';
import {
  globalSearchService,
  type GlobalSearchResult,
  type GlobalSearchScope,
} from '../../lib/services/globalSearchService';
import type {
  ComplaintAuthority,
  JurisdictionId,
  LawDocument,
  RightItem,
  SupportedLocale,
} from '../../types/legal';

interface GlobalSearchCopy {
  searchLabel: string;
  placeholder: string;
  closeLabel: string;
  clearLabel: string;
  tabAll: string;
  tabRights: string;
  tabLaws: string;
  tabAuthorities: string;
  allJurisdictions: string;
  sectionRights: string;
  sectionLaws: string;
  sectionAuthorities: string;
  quickSearchesTitle: string;
  quickDestinationsTitle: string;
  searching: string;
  noResultsTitle: string;
  noResultsSubtitle: string;
  askAssistant: string;
  resetFilters: string;
  minCharsHint: string;
  keyboardHint: string;
  verifiedLaw: string;
  verifiedAuthority: string;
  helplineLabel: string;
}

const SEARCH_COPY: Record<SupportedLocale, GlobalSearchCopy> = {
  en: {
    searchLabel: 'Global legal search',
    placeholder: 'Search legal rights, statutes, or complaint authorities... (English, Urdu, Roman Urdu)',
    closeLabel: 'Close search',
    clearLabel: 'Clear query',
    tabAll: 'All',
    tabRights: 'Legal Rights',
    tabLaws: 'Legal Documents',
    tabAuthorities: 'Authorities',
    allJurisdictions: 'All Jurisdictions',
    sectionRights: 'Legal Rights',
    sectionLaws: 'Legal Documents & Statutes',
    sectionAuthorities: 'Official Complaint Authorities',
    quickSearchesTitle: 'Popular Searches',
    quickDestinationsTitle: 'Direct Sections',
    searching: 'Searching verified records...',
    noResultsTitle: 'No matching rights, legal documents, or authorities found',
    noResultsSubtitle: 'Try broader keywords, switch jurisdiction to All Jurisdictions, or ask the AI Legal Assistant.',
    askAssistant: 'Ask AI Legal Assistant',
    resetFilters: 'Reset filters',
    minCharsHint: 'Type at least 2 characters to search across rights, published laws, and complaint authorities.',
    keyboardHint: 'Use Up/Down arrows to navigate · Enter to open · Esc to close',
    verifiedLaw: 'Published reference',
    verifiedAuthority: 'Verified source',
    helplineLabel: 'Helpline',
  },
  ur: {
    searchLabel: 'مجموعی قانونی تلاش',
    placeholder: 'حقوق، قانونی دستاویزات یا شکایت اتھارٹیز تلاش کریں... (اردو، انگریزی، رومن اردو)',
    closeLabel: 'تلاش بند کریں',
    clearLabel: 'صاف کریں',
    tabAll: 'سب',
    tabRights: 'قانونی حقوق',
    tabLaws: 'قانونی دستاویزات',
    tabAuthorities: 'شکایت اتھارٹیز',
    allJurisdictions: 'تمام دائرہ اختیار',
    sectionRights: 'قانونی حقوق',
    sectionLaws: 'قانونی دستاویزات و دفعات',
    sectionAuthorities: 'سرکاری شکایت اتھارٹیز',
    quickSearchesTitle: 'عام تلاش',
    quickDestinationsTitle: 'براہِ راست حصے',
    searching: 'تصدیق شدہ ریکارڈ تلاش کیا جا رہا ہے...',
    noResultsTitle: 'کوئی متعلقہ حق، قانونی دستاویز یا اتھارٹی نہیں ملی',
    noResultsSubtitle: 'مختلف الفاظ آزمائیں، تمام دائرہ اختیار منتخب کریں، یا AI قانونی اسسٹنٹ سے پوچھیں۔',
    askAssistant: 'AI قانونی اسسٹنٹ سے پوچھیں',
    resetFilters: 'فلٹرز صاف کریں',
    minCharsHint: 'حقوق، شائع شدہ قوانین اور شکایت اتھارٹیز تلاش کرنے کے لیے کم از کم 2 حروف لکھیں۔',
    keyboardHint: 'تیر کے بٹن سے منتخب کریں · کھولنے کے لیے Enter · بند کرنے کے لیے Esc',
    verifiedLaw: 'شائع شدہ حوالہ',
    verifiedAuthority: 'تصدیق شدہ ادارہ',
    helplineLabel: 'ہیلپ لائن',
  },
  sd: {
    searchLabel: 'مجموعي قانوني ڳولا',
    placeholder: 'قانوني حق، دستاويز يا شڪايت جا ادارا ڳوليو...',
    closeLabel: 'بند ڪريو',
    clearLabel: 'صاف ڪريو',
    tabAll: 'سڀ',
    tabRights: 'قانوني حق',
    tabLaws: 'قانوني دستاويز',
    tabAuthorities: 'ادارا',
    allJurisdictions: 'سڀ صوبا ۽ وفاق',
    sectionRights: 'قانوني حق',
    sectionLaws: 'قانوني دستاويز ۽ شقون',
    sectionAuthorities: 'سرڪاري شڪايت جا ادارا',
    quickSearchesTitle: 'مقبول ڳولا',
    quickDestinationsTitle: 'سڌو رسائي',
    searching: 'تصديق ٿيل رڪارڊ ڳولهي رهيو آهي...',
    noResultsTitle: 'ڪو به لاڳاپيل حق، قانون يا ادارو نه مليو',
    noResultsSubtitle: 'ٻيا لفظ آزمايو يا AI قانوني اسسٽنٽ کان پڇو.',
    askAssistant: 'AI اسسٽنٽ کان پڇو',
    resetFilters: 'فلٽر صاف ڪريو',
    minCharsHint: 'ڳولا لاءِ گهٽ ۾ گهٽ 2 اکر لکو.',
    keyboardHint: 'اڳتي پٺتي لاءِ تير · کولڻ لاءِ Enter · بند لاءِ Esc',
    verifiedLaw: 'شايع ٿيل حوالو',
    verifiedAuthority: 'تصديق ٿيل ادارو',
    helplineLabel: 'هيلپ لائين',
  },
  ps: {
    searchLabel: 'ټولیزه قانوني پلټنه',
    placeholder: 'قانوني حقونه، قوانین یا د شکایت ادارې ولټوئ...',
    closeLabel: 'تړل',
    clearLabel: 'پاکول',
    tabAll: 'ټول',
    tabRights: 'قانوني حقونه',
    tabLaws: 'قانوني اسناد',
    tabAuthorities: 'ادارې',
    allJurisdictions: 'ټول واکونه',
    sectionRights: 'قانوني حقونه',
    sectionLaws: 'قانوني اسناد او مادې',
    sectionAuthorities: 'رسمي د شکایت ادارې',
    quickSearchesTitle: 'عامې پلټنې',
    quickDestinationsTitle: 'مستقیمې برخې',
    searching: 'تایید شوي ریکارډونه لټول کېږي...',
    noResultsTitle: 'هېڅ اړوند حق، قانون یا اداره ونه موندل شوه',
    noResultsSubtitle: 'نورې کلمې وکاروئ یا له AI قانوني مرستیال څخه وپوښتئ.',
    askAssistant: 'له AI مرستیال وپوښتئ',
    resetFilters: 'فلټرونه پاک کړئ',
    minCharsHint: 'د پلټنې لپاره لږترلږه ۲ توري ولیکئ.',
    keyboardHint: 'د انتخاب لپاره غشي · د پرانیستلو لپاره Enter · د تړلو لپاره Esc',
    verifiedLaw: 'خپره شوې سرچینه',
    verifiedAuthority: 'تایید شوې سرچینه',
    helplineLabel: 'هیلپ لاین',
  },
  pa: {
    searchLabel: 'مجموعی قانونی کھوج',
    placeholder: 'قانونی حق، دستاویزاں یا شکایت دے ادارے لبھو...',
    closeLabel: 'بند کرو',
    clearLabel: 'صاف کرو',
    tabAll: 'سارے',
    tabRights: 'قانونی حق',
    tabLaws: 'قانونی دستاویزاں',
    tabAuthorities: 'ادارے',
    allJurisdictions: 'سارے دائرے',
    sectionRights: 'قانونی حق',
    sectionLaws: 'قانونی دستاویزاں تے دفعات',
    sectionAuthorities: 'سرکاری شکایت ادارے',
    quickSearchesTitle: 'عام کھوجاں',
    quickDestinationsTitle: 'سدھے حصے',
    searching: 'تصدیق شدہ ریکارڈ لبھیا جا رہیا اے...',
    noResultsTitle: 'کوئی متعلقہ حق، قانون یا ادارہ نہیں لبھیا',
    noResultsSubtitle: 'دوجے لفظ آزماؤ یا AI قانونی اسسٹنٹ توں پچھو۔',
    askAssistant: 'AI اسسٹنٹ توں پچھو',
    resetFilters: 'فلٹر صاف کرو',
    minCharsHint: 'کھوج لئی گھٹ توں گھٹ 2 اکھر لکھو۔',
    keyboardHint: 'چنن لئی تیر · کھولن لئی Enter · بند کرن لئی Esc',
    verifiedLaw: 'شائع شدہ حوالہ',
    verifiedAuthority: 'تصدیق شدہ ادارہ',
    helplineLabel: 'ہیلپ لائن',
  },
};

const QUICK_SUGGESTIONS: Record<SupportedLocale, string[]> = {
  en: ['Police arrest', 'WhatsApp blackmail', 'FIR 154', 'Unpaid salary', 'NCCIA', 'Workplace harassment'],
  ur: ['گرفتاری', 'بلیک میل', 'ایف آئی آر', 'تنخواہ', 'NCCIA', 'دفتر میں ہراسانی'],
  sd: ['گرفتاري', 'سائبر', 'ايف آءِ آر', 'پگهار', 'NCCIA', 'هراساني'],
  ps: ['نیول', 'سایبر', 'راپور', 'معاش', 'NCCIA', 'ځورونه'],
  pa: ['گرفتاری', 'بلیک میل', 'ایف آئی آر', 'تنخواہ', 'NCCIA', 'ہراسانی'],
};

type FlattenedSearchEntry =
  | { kind: 'right'; item: RightItem; route: string }
  | { kind: 'law'; item: LawDocument; route: string }
  | { kind: 'authority'; item: ComplaintAuthority; route: string };

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const { locale, dict } = useAppSettings();
  const navigate = useNavigate();
  const copy = SEARCH_COPY[locale] || SEARCH_COPY.en;

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<GlobalSearchScope>('all');
  const [jurisdiction, setJurisdiction] = useState<JurisdictionId | 'all'>('all');
  const [result, setResult] = useState<GlobalSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Restore focus & lock body scroll cleanly
  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  // Debounced search query with AbortController cancellation
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResult(null);
      setLoading(false);
      setActiveIndex(0);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const debounceId = window.setTimeout(() => {
      globalSearchService
        .search({
          query: trimmed,
          jurisdiction,
          type: scope,
          limit: 6,
          signal: controller.signal,
        })
        .then((res) => {
          setResult(res);
          setLoading(false);
          setActiveIndex(0);
        })
        .catch((err) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setLoading(false);
        });
    }, 150);

    return () => {
      window.clearTimeout(debounceId);
      controller.abort();
    };
  }, [open, query, scope, jurisdiction]);

  const flattenedEntries = useMemo<FlattenedSearchEntry[]>(() => {
    if (!result) return [];
    const entries: FlattenedSearchEntry[] = [];
    for (const right of result.rights) {
      entries.push({
        kind: 'right',
        item: right,
        route: `/${locale}/rights/${right.slug}`,
      });
    }
    for (const law of result.laws) {
      entries.push({
        kind: 'law',
        item: law,
        route: `/${locale}/law-library?law=${encodeURIComponent(law.id)}`,
      });
    }
    for (const auth of result.authorities) {
      entries.push({
        kind: 'authority',
        item: auth,
        route: `/${locale}/complaint-authorities/${auth.id}`,
      });
    }
    return entries;
  }, [result, locale]);

  const navigateTo = useCallback(
    (route: string) => {
      onClose();
      navigate(route);
    },
    [navigate, onClose]
  );

  // Scroll highlighted option into view during keyboard navigation
  useEffect(() => {
    if (!open || flattenedEntries.length === 0) return;
    const el = listRef.current?.querySelector(`[data-search-index="${activeIndex}"]`);
    if (el && el instanceof HTMLElement) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeIndex, flattenedEntries.length]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (flattenedEntries.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flattenedEntries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flattenedEntries.length) % flattenedEntries.length);
    } else if (e.key === 'Enter') {
      const selected = flattenedEntries[activeIndex];
      if (selected) {
        e.preventDefault();
        navigateTo(selected.route);
      }
    }
  };

  if (!open) return null;

  const trimmedQuery = query.trim();
  const hasSearched = trimmedQuery.length >= 2;
  const totalCount = result?.totalResults ?? 0;

  let runningIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-2.5 sm:pt-16 sm:px-6 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={copy.searchLabel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="w-full max-w-3xl max-h-[calc(100dvh-1.25rem)] sm:max-h-[85vh] flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Top Search Bar */}
        <div className="flex items-center gap-2.5 sm:gap-3 border-b border-[var(--border-hairline)] px-3.5 sm:px-4 py-2.5 sm:py-3 shrink-0">
          <Search className="h-5 w-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            aria-label={copy.searchLabel}
            aria-controls="global-search-results"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-[var(--text-main)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={copy.clearLabel}
              className="inline-flex min-h-[40px] sm:min-h-0 sm:h-9 items-center rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)] transition-colors whitespace-nowrap shrink-0"
            >
              {copy.clearLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 sm:px-4 py-2.5 shrink-0">
          <div
            role="tablist"
            aria-label="Search scope filters"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 max-w-full"
          >
            {(
              [
                { id: 'all', label: copy.tabAll, count: result?.totalResults },
                { id: 'rights', label: copy.tabRights, count: result?.rights.length },
                { id: 'laws', label: copy.tabLaws, count: result?.laws.length },
                { id: 'authorities', label: copy.tabAuthorities, count: result?.authorities.length },
              ] as { id: GlobalSearchScope; label: string; count?: number }[]
            ).map((tab) => {
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScope(tab.id)}
                  className={`inline-flex min-h-[36px] sm:min-h-0 sm:h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {hasSearched && typeof tab.count === 'number' && (
                    <span className="font-mono-tabular opacity-85">({tab.count})</span>
                  )}
                </button>
              );
            })}
          </div>

          <select
            aria-label={dict.controls.jurisdiction}
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value as JurisdictionId | 'all')}
            className="h-10 sm:h-9 w-full sm:w-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-base sm:text-xs font-medium text-[var(--text-main)]"
          >
            <option value="all">{copy.allJurisdictions}</option>
            {JURISDICTIONS.map((jur) => (
              <option key={jur.id} value={jur.id}>
                {jur.name[locale] || jur.name.en}
              </option>
            ))}
          </select>
        </div>

        {/* Results / Discovery Body */}
        <div
          id="global-search-results"
          ref={listRef}
          role="listbox"
          aria-label={copy.searchLabel}
          className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-hairline)]"
        >
          {!hasSearched ? (
            <div className="p-4 sm:p-5 space-y-5">
              <p className="text-xs text-[var(--text-secondary)]">{copy.minCharsHint}</p>

              {/* Popular Queries */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  {copy.quickSearchesTitle}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(QUICK_SUGGESTIONS[locale] || QUICK_SUGGESTIONS.en).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setQuery(suggestion);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex max-w-full min-h-[40px] sm:min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-1.5 text-start text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-normal sm:whitespace-nowrap"
                    >
                      <Search className="h-3 w-3 opacity-70 shrink-0" aria-hidden="true" />
                      <span>{suggestion}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Destinations */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                <h2 className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  {copy.quickDestinationsTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      route: `/${locale}/rights`,
                      title: dict.nav.rights,
                      desc: dict.rights.subtitle,
                      icon: Scale,
                    },
                    {
                      route: `/${locale}/law-library`,
                      title: dict.nav.lawLibrary,
                      desc: dict.lawLibrary.subtitle,
                      icon: BookOpen,
                    },
                    {
                      route: `/${locale}/complaint-authorities`,
                      title: dict.nav.findAuthority,
                      desc: dict.authorities.pageSubtitle,
                      icon: Building2,
                    },
                    {
                      route: `/${locale}/assistant`,
                      title: dict.nav.assistant,
                      desc: dict.assistant.welcomeDescription,
                      icon: MessageSquare,
                    },
                  ].map((dest) => {
                    const Icon = dest.icon;
                    return (
                      <button
                        key={dest.route}
                        type="button"
                        onClick={() => navigateTo(dest.route)}
                        className="flex min-h-[56px] items-start gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3 text-start hover:border-[var(--accent-primary)] transition-colors"
                      >
                        <Icon className="h-4 w-4 text-[var(--accent-primary)] mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[var(--text-main)] truncate">
                            {dest.title}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                            {dest.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="p-6 space-y-3">
              <p className="text-xs font-medium text-[var(--text-secondary)]">{copy.searching}</p>
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] animate-pulse"
                />
              ))}
            </div>
          ) : totalCount === 0 ? (
            <div className="p-8 text-center space-y-4">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[var(--text-main)]">{copy.noResultsTitle}</p>
                <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                  {copy.noResultsSubtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {(scope !== 'all' || jurisdiction !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setScope('all');
                      setJurisdiction('all');
                    }}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-2 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    {copy.resetFilters}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigateTo(`/${locale}/assistant?q=${encodeURIComponent(trimmedQuery)}`)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.askAssistant}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {/* Group 1: Legal Rights */}
              {result && result.rights.length > 0 && (
                <section aria-label={copy.sectionRights} className="p-3 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
                      {copy.sectionRights}
                    </h2>
                    <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                      {result.rights.length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {result.rights.map((right) => {
                      const idx = runningIdx++;
                      const selected = idx === activeIndex;
                      const cat = RIGHTS_CATEGORIES.find((c) => c.slug === right.categorySlug);
                      const jurList = right.jurisdictions
                        .slice(0, 2)
                        .map((j) => getJurisdictionById(j).name[locale] || j)
                        .join(', ');
                      return (
                        <button
                          key={right.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          data-search-index={idx}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(`/${locale}/rights/${right.slug}`)}
                          className={`flex w-full min-h-[48px] items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-start transition-colors ${
                            selected
                              ? 'bg-[var(--accent-subtle)] text-[var(--text-main)]'
                              : 'hover:bg-[var(--bg-main)] text-[var(--text-main)]'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <Scale
                              className="h-4 w-4 text-[var(--accent-primary)] mt-1 shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-xs text-[var(--text-secondary)]">
                                <span>{cat?.title[locale] || right.categorySlug}</span>
                                {jurList && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span>{jurList}</span>
                                  </>
                                )}
                              </div>
                              <div className="text-sm font-semibold text-[var(--text-main)]">
                                {right.title[locale] || right.title.en}
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                                {right.simpleIntro[locale] || right.simpleIntro.en}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 text-[var(--text-secondary)] mt-1 shrink-0 rtl:rotate-180"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Group 2: Published Legal Documents / Statutes */}
              {result && result.laws.length > 0 && (
                <section aria-label={copy.sectionLaws} className="p-3 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
                      {copy.sectionLaws}
                    </h2>
                    <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                      {result.laws.length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {result.laws.map((law) => {
                      const idx = runningIdx++;
                      const selected = idx === activeIndex;
                      const jur = getJurisdictionById(law.jurisdiction);
                      const cat = LAW_CATEGORIES.find((c) => c.id === law.category);
                      return (
                        <button
                          key={law.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          data-search-index={idx}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() =>
                            navigateTo(`/${locale}/law-library?law=${encodeURIComponent(law.id)}`)
                          }
                          className={`flex w-full min-h-[48px] items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-start transition-colors ${
                            selected
                              ? 'bg-[var(--accent-subtle)] text-[var(--text-main)]'
                              : 'hover:bg-[var(--bg-main)] text-[var(--text-main)]'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <BookOpen
                              className="h-4 w-4 text-[var(--accent-primary)] mt-1 shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-xs text-[var(--text-secondary)]">
                                <span>{jur.name[locale] || jur.name.en}</span>
                                <span aria-hidden="true"> · </span>
                                <span>{cat?.label[locale] || law.category}</span>
                                <span aria-hidden="true"> · </span>
                                <span className="font-mono-tabular">{law.provisionReference}</span>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[var(--accent-primary)]">{copy.verifiedLaw}</span>
                              </div>
                              <div className="text-sm font-semibold text-[var(--text-main)]">
                                {law.title}
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                                {law.simpleExplanation[locale] || law.simpleExplanation.en}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 text-[var(--text-secondary)] mt-1 shrink-0 rtl:rotate-180"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Group 3: Official Complaint Authorities */}
              {result && result.authorities.length > 0 && (
                <section aria-label={copy.sectionAuthorities} className="p-3 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between px-2">
                    <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
                      {copy.sectionAuthorities}
                    </h2>
                    <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                      {result.authorities.length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {result.authorities.map((auth) => {
                      const idx = runningIdx++;
                      const selected = idx === activeIndex;
                      const jurLabel = auth.jurisdictions
                        .slice(0, 2)
                        .map((j) => getJurisdictionById(j).name[locale] || j)
                        .join(', ');
                      return (
                        <button
                          key={auth.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          data-search-index={idx}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(`/${locale}/complaint-authorities/${auth.id}`)}
                          className={`flex w-full min-h-[48px] items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-start transition-colors ${
                            selected
                              ? 'bg-[var(--accent-subtle)] text-[var(--text-main)]'
                              : 'hover:bg-[var(--bg-main)] text-[var(--text-main)]'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <Building2
                              className="h-4 w-4 text-[var(--accent-primary)] mt-1 shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--text-secondary)]">
                                <span className="capitalize">{auth.level}</span>
                                {jurLabel && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span>{jurLabel}</span>
                                  </>
                                )}
                                {auth.helpline && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="font-mono-tabular">
                                      {copy.helplineLabel}: {auth.helpline}
                                    </span>
                                  </>
                                )}
                                {auth.verificationStatus === 'verified' && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="inline-flex items-center gap-1 text-[var(--accent-primary)]">
                                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                      <span>{copy.verifiedAuthority}</span>
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="text-sm font-semibold text-[var(--text-main)]">
                                {auth.name}
                              </div>
                              <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                                {auth.description[locale] || auth.description.en}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 text-[var(--text-secondary)] mt-1 shrink-0 rtl:rotate-180"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        {/* Footer Keyboard Help */}
        <div className="hidden sm:flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-2 text-xs text-[var(--text-secondary)]">
          <span>{copy.keyboardHint}</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
            <span>Enter</span>
          </span>
        </div>
      </div>
    </div>
  );
}
