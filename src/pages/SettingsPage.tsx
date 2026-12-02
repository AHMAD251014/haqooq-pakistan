import { useNavigate } from 'react-router-dom';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  ANSWER_LANGUAGE_OPTIONS,
  INPUT_LANGUAGE_OPTIONS,
  LOCALE_META,
  SUPPORTED_LOCALES,
} from '../i18n/config';
import { JURISDICTIONS } from '../lib/constants/jurisdictions';
import type {
  AnswerLanguage,
  InputLanguage,
  JurisdictionId,
  SupportedLocale,
  TextSizeSetting,
} from '../types/legal';

export function SettingsPage() {
  const {
    locale,
    dict,
    answerLanguage,
    setAnswerLanguage,
    inputLanguage,
    setInputLanguage,
    theme,
    setTheme,
    mode,
    setMode,
    textSize,
    setTextSize,
    reducedMotion,
    setReducedMotion,
    jurisdiction,
    setJurisdiction,
  } = useAppSettings();

  const navigate = useNavigate();

  const handleLocaleChange = (nextLocale: SupportedLocale) => {
    navigate(`/${nextLocale}/settings`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10 lg:py-12 space-y-6">
      <div>
        <h1 className="font-display text-[1.65rem] sm:text-4xl font-bold text-[var(--text-main)] leading-tight">
          {dict.nav.settings}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          Configure website language, answer language, experience mode, theme, and accessibility preferences independently.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
        {/* Website Language */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.websiteLanguage}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Changes navigation, interface labels, and document direction (LTR / RTL).
            </p>
          </div>
          <select
            aria-label={dict.controls.websiteLanguage}
            value={locale}
            onChange={(e) => handleLocaleChange(e.target.value as SupportedLocale)}
            className="w-full sm:w-64 min-h-[44px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
          >
            {SUPPORTED_LOCALES.map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].nativeName} ({LOCALE_META[code].nameEnglish})
              </option>
            ))}
          </select>
        </div>

        {/* Preferred Answer Language */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.answerLanguage}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Independent from website language. Includes Roman Urdu demonstration output.
            </p>
          </div>
          <select
            aria-label={dict.controls.answerLanguage}
            value={answerLanguage}
            onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
            className="w-full sm:w-64 min-h-[44px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
          >
            {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label} ({opt.nativeLabel})
              </option>
            ))}
          </select>
        </div>

        {/* Question Input Language */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.inputLanguage}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Supports Roman Urdu, Roman Punjabi, and mixed Urdu + English questions.
            </p>
          </div>
          <select
            aria-label={dict.controls.inputLanguage}
            value={inputLanguage}
            onChange={(e) => setInputLanguage(e.target.value as InputLanguage)}
            className="w-full sm:w-64 min-h-[44px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
          >
            {INPUT_LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Jurisdiction */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.jurisdiction}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {dict.controls.languageJurisdictionNote}
            </p>
          </div>
          <select
            aria-label={dict.controls.jurisdiction}
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value as JurisdictionId)}
            className="w-full sm:w-64 min-h-[44px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
          >
            {JURISDICTIONS.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name[locale]}
              </option>
            ))}
          </select>
        </div>

        {/* Experience Mode */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.experienceMode}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Switch between plain-language guidance and deeper legal terminology.
            </p>
          </div>
          <div className="inline-flex max-w-full flex-wrap gap-1 self-start sm:self-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
            <button
              type="button"
              onClick={() => setMode('simple')}
              className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-md ${
                mode === 'simple'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {dict.controls.simpleMode}
            </button>
            <button
              type="button"
              onClick={() => setMode('advanced')}
              className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-md ${
                mode === 'advanced'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {dict.controls.advancedMode}
            </button>
          </div>
        </div>

        {/* Theme */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              {dict.controls.theme}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Choose Light or Dark theme across all pages and scripts.
            </p>
          </div>
          <div className="inline-flex max-w-full flex-wrap gap-1 self-start sm:self-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-md ${
                theme === 'light'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {dict.controls.lightMode}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-md ${
                theme === 'dark'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {dict.controls.darkMode}
            </button>
          </div>
        </div>

        {/* Text Size */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Text Size</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Adjust base reading size for improved readability.
            </p>
          </div>
          <div className="inline-flex max-w-full flex-wrap gap-1 self-start sm:self-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
            {(['normal', 'large', 'xlarge'] as TextSizeSetting[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setTextSize(sz)}
                className={`min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs font-medium rounded-md capitalize ${
                  textSize === sz
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {sz === 'xlarge' ? 'Extra Large' : sz}
              </button>
            ))}
          </div>
        </div>

        {/* Reduced Motion */}
        <div className="p-4 sm:p-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--text-main)]">Reduced Motion</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Minimizes UI transitions and smooth scrolling animations.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`relative shrink-0 inline-flex h-7 w-12 items-center rounded-full transition-colors ${
              reducedMotion ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-hairline)]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                reducedMotion ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
