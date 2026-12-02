import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Briefcase, Info, Search, ShieldCheck } from 'lucide-react';
import { useAppSettings } from '../context/AppSettingsContext';
import { JURISDICTIONS, getJurisdictionById } from '../lib/constants/jurisdictions';
import { LAW_CATEGORIES } from '../lib/mock-data/lawLibraryData';
import { legalSearchService } from '../lib/services/legalSearchService';
import { LawAdvisorModal } from '../components/laws/LawAdvisorModal';
import { ReadAloudButton } from '../components/shared/ReadAloudButton';
import type { JurisdictionId, LawCategoryId, LawDocument, SupportedLocale } from '../types/legal';

interface LawLibraryUiCopy {
  headline: string;
  lead: string;
  disclaimerNote: string;
  verifiedLabel: string;
  pendingLabel: string;
  explainButton: string;
  examplesCountLabel: string;
  sectionsCountLabel: string;
  lawsFoundLabel: string;
  resetButton: string;
}

const PAGE_COPY: Record<SupportedLocale, LawLibraryUiCopy> = {
  en: {
    headline: 'Pakistani Laws — Lawyer-Style Explanations & Real Examples',
    lead: 'Click any Pakistani statute below to read a plain-language lawyer breakdown, key statutory sections, real-life Pakistani examples, common mistakes to avoid, and ask follow-up questions.',
    disclaimerNote:
      'Independent civic legal education platform grounded in Pakistani statutory texts (Constitution 1973, CrPC 1898, PPC 1860, PECA 2016, MFLO 1961, Provincial Labour, Tenancy & Consumer Acts). Not formal legal representation.',
    verifiedLabel: 'Verified Pakistani Statute',
    pendingLabel: 'Pending Source Verification',
    explainButton: 'Explain Like a Lawyer & Real Examples',
    examplesCountLabel: 'real examples',
    sectionsCountLabel: 'key sections',
    lawsFoundLabel: 'Pakistani statutes',
    resetButton: 'Show All Laws',
  },
  ur: {
    headline: 'پاکستانی قوانین — وکیل جیسی سادہ وضاحت اور حقیقی مثالیں',
    lead: 'نیچے دیے گئے کسی بھی پاکستانی قانون پر کلک کریں تاکہ وکیل کی طرح سادہ زبان میں وضاحت، اہم دفعات، حقیقی مثالیں، عام غلطیاں اور اپنا سوال پوچھنے کی سہولت مل سکے۔',
    disclaimerNote:
      'یہ عوامی قانونی آگاہی کا پلیٹ فارم ہے جو مستند پاکستانی قوانین (آئین 1973، ضابطہ فوجداری، تعزیراتِ پاکستان، پیکا 2016، عائلی و صوبائی قوانین) پر مبنی ہے۔',
    verifiedLabel: 'مستند پاکستانی قانون',
    pendingLabel: 'تصدیق زیرِ التواء',
    explainButton: 'وکیل کی وضاحت اور حقیقی مثالیں دیکھیں',
    examplesCountLabel: 'حقیقی مثالیں',
    sectionsCountLabel: 'اہم دفعات',
    lawsFoundLabel: 'پاکستانی قوانین',
    resetButton: 'تمام قوانین دکھائیں',
  },
  sd: {
    headline: 'پاڪستاني قانون — وڪيل جهڙي سادي وضاحت ۽ حقيقي مثال',
    lead: 'هيٺين مان ڪنهن به قانون تي ڪلڪ ڪري سادي وضاحت، اهم شقون، حقيقي مثال ۽ عملي صلاح ڏسو.',
    disclaimerNote:
      'پاڪستاني قانونن تي ٻڌل شهري آگاهي پليٽ فارم؛ باضابطه وڪالت جو متبادل ناهي.',
    verifiedLabel: 'تصديق ٿيل پاڪستاني قانون',
    pendingLabel: 'تصديق هيٺ',
    explainButton: 'وڪيل جيان وضاحت ۽ مثال ڏسو',
    examplesCountLabel: 'حقيقي مثال',
    sectionsCountLabel: 'اهم شقون',
    lawsFoundLabel: 'قانون',
    resetButton: 'سڀ قانون ڏيکاريو',
  },
  ps: {
    headline: 'پاکستاني قوانین — د وکیل په څېر تشریح او ریښتیني بېلګې',
    lead: 'پر هر قانون کلیک وکړئ ترڅو ساده تشریح، مهمې مادې، ریښتیني پاکستاني بېلګې او عملي لارښوونه وګورئ.',
    disclaimerNote:
      'دا د پاکستاني قوانینو پر بنسټ د عامه پوهاوي خپلواک پلاتفورم دی.',
    verifiedLabel: 'تایید شوی پاکستاني قانون',
    pendingLabel: 'تر کتنې لاندې',
    explainButton: 'د وکیل تشریح او بېلګې وګورئ',
    examplesCountLabel: 'ریښتیني بېلګې',
    sectionsCountLabel: 'مهمې مادې',
    lawsFoundLabel: 'قوانین',
    resetButton: 'ټول قوانین وښایاست',
  },
  pa: {
    headline: 'پاکستانی قانون — وکیل ورگی سوکھی وضاحت تے اصلی مثالاں',
    lead: 'ہیٹھاں دتے کسے وی پاکستانی قانون تے کلک کرو تاں جو وکیل ورگی سوکھی وضاحت، اہم دفعات تے اصلی مثالاں ویکھ سکو۔',
    disclaimerNote:
      'پاکستانی قنوناں تے مبنی شہری آگاہی پلیٹ فارم؛ باضابطہ وکالت دا متبادل نہیں۔',
    verifiedLabel: 'تصدیق شدہ پاکستانی قانون',
    pendingLabel: 'تصدیق ہیٹھ',
    explainButton: 'وکیل دی وضاحت تے مثالاں ویکھو',
    examplesCountLabel: 'اصلی مثالاں',
    sectionsCountLabel: 'اہم دفعات',
    lawsFoundLabel: 'پاکستانی قانون',
    resetButton: 'سارے قانون ویکھاؤ',
  },
};

export function LawLibraryPage() {
  const { locale, dict, mode, setMode } = useAppSettings();
  const copy = PAGE_COPY[locale] || PAGE_COPY.en;
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<JurisdictionId | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<LawCategoryId | 'all'>('all');
  const [results, setResults] = useState<LawDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLaw, setActiveLaw] = useState<LawDocument | null>(null);

  const urlLawId = searchParams.get('law');

  useEffect(() => {
    const urlQ = searchParams.get('q');
    if (urlQ !== null) {
      setQuery(urlQ);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    legalSearchService
      .searchLaws({
        query,
        jurisdiction: selectedJurisdiction,
        category: selectedCategory,
      })
      .then((res) => {
        if (active) {
          setResults(res);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [query, selectedJurisdiction, selectedCategory]);

  // Open Lawyer Explanation Modal when ?law=<id> is in URL
  useEffect(() => {
    if (!urlLawId) {
      setActiveLaw(null);
      return;
    }
    const existing = results.find((r) => r.id === urlLawId);
    if (existing) {
      setActiveLaw(existing);
      return;
    }
    let active = true;
    legalSearchService.getLawById(urlLawId).then((fetched) => {
      if (active && fetched) {
        setActiveLaw(fetched);
      }
    });
    return () => {
      active = false;
    };
  }, [urlLawId, results]);

  const openLawModal = (doc: LawDocument) => {
    setActiveLaw(doc);
    const next = new URLSearchParams(searchParams);
    next.set('law', doc.id);
    setSearchParams(next, { replace: false });
  };

  const closeLawModal = () => {
    setActiveLaw(null);
    const next = new URLSearchParams(searchParams);
    next.delete('law');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] text-balance leading-tight">
            {copy.headline}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            {copy.lead}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 self-start shrink-0">
          <button
            type="button"
            onClick={() => setMode('simple')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'simple'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.controls.simpleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'advanced'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.controls.advancedMode}
          </button>
        </div>
      </div>

      {/* Independent Civic Reference Note */}
      <div
        role="note"
        className="flex items-start sm:items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
      >
        <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span>{copy.disclaimerNote}</span>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.lawLibrary.searchPlaceholder}
              aria-label={dict.lawLibrary.searchPlaceholder}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] ps-10 pe-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={dict.controls.jurisdiction}
              value={selectedJurisdiction}
              onChange={(e) => setSelectedJurisdiction(e.target.value as JurisdictionId | 'all')}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            >
              <option value="all">{dict.lawLibrary.allJurisdictions}</option>
              {JURISDICTIONS.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name[locale]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Legal category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as LawCategoryId | 'all')}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            >
              <option value="all">{dict.lawLibrary.allCategories}</option>
              {LAW_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label[locale]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] sm:min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            {dict.lawLibrary.allCategories}
          </button>
          {LAW_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[40px] sm:min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {cat.label[locale]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count Line */}
      {!loading && (
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1">
          <span className="font-mono-tabular">
            {results.length} {copy.lawsFoundLabel}
          </span>
          {(query || selectedCategory !== 'all' || selectedJurisdiction !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
                setSelectedJurisdiction('all');
              }}
              className="font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {copy.resetButton}
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] animate-pulse"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">{dict.lawLibrary.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
              setSelectedJurisdiction('all');
            }}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-primary)]"
          >
            {copy.resetButton}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {results.map((doc) => {
            const jur = getJurisdictionById(doc.jurisdiction);
            const cat = LAW_CATEGORIES.find((c) => c.id === doc.category);
            const exp = doc.lawyerExplanation;
            const exampleCount = exp?.realLifeExamples.length ?? 0;
            const keySectionCount = exp?.keyProvisions.length ?? 0;

            return (
              <article
                key={doc.id}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 min-w-0 hover:border-[var(--accent-primary)] transition-colors"
              >
                <div className="min-w-0">
                  {/* Metadata Line */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)] mb-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-[var(--accent-primary)]">
                        {jur.name[locale]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{cat?.label[locale]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{doc.year}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-primary)]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {doc.verificationStatus === 'verified_reference'
                          ? copy.verifiedLabel
                          : copy.pendingLabel}
                      </span>
                    </span>
                  </div>

                  {/* Clickable Law Heading */}
                  <button
                    type="button"
                    onClick={() => openLawModal(doc)}
                    className="text-start w-full focus:outline-none"
                  >
                    <h2 className="text-lg sm:text-xl font-bold text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors leading-snug wrap-anywhere">
                      {doc.title}
                    </h2>
                  </button>

                  <p className="mt-1.5 text-xs font-mono-tabular text-[var(--text-secondary)] wrap-anywhere">
                    {doc.provisionReference}
                  </p>

                  {/* Plain / Advanced Mode Body */}
                  <p className="mt-4 text-sm text-[var(--text-main)] leading-relaxed wrap-anywhere">
                    {mode === 'simple'
                      ? doc.simpleExplanation[locale]
                      : doc.advancedAnalysis[locale]}
                  </p>

                  {/* Preview of Real-Life Example */}
                  {exp?.realLifeExamples[0] && (
                    <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                        <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="wrap-anywhere">{exp.realLifeExamples[0].scenarioTitle}</span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed wrap-anywhere">
                        {exp.realLifeExamples[0].whatHappened}
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Footer Action */}
                <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-[var(--text-secondary)]">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    <span>
                      {keySectionCount} {copy.sectionsCountLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {exampleCount} {copy.examplesCountLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <ReadAloudButton
                      compact
                      language={locale}
                      text={[
                        doc.title,
                        doc.provisionReference,
                        mode === 'simple'
                          ? doc.simpleExplanation[locale] || doc.simpleExplanation.en
                          : doc.advancedAnalysis[locale] || doc.advancedAnalysis.en,
                      ].join('. ')}
                    />
                    <button
                      type="button"
                      onClick={() => openLawModal(doc)}
                      className="inline-flex flex-1 sm:flex-initial min-h-[42px] sm:min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-normal sm:whitespace-nowrap text-center shrink-0"
                    >
                      <span>{copy.explainButton}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lawyer / Legal Advisor Interactive Modal */}
      <LawAdvisorModal law={activeLaw} onClose={closeLawModal} />
    </div>
  );
}
