import { MapPin } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { JURISDICTIONS } from '../../lib/constants/jurisdictions';
import { ANSWER_LANGUAGE_OPTIONS } from '../../i18n/config';
import type { AnswerLanguage, JurisdictionId } from '../../types/legal';

interface JurisdictionBarProps {
  showAnswerLanguage?: boolean;
  showCityInput?: boolean;
}

export function JurisdictionBar({
  showAnswerLanguage = false,
  showCityInput = true,
}: JurisdictionBarProps) {
  const {
    locale,
    dict,
    jurisdiction,
    setJurisdiction,
    cityOrDistrict,
    setCityOrDistrict,
    mode,
    setMode,
    answerLanguage,
    setAnswerLanguage,
  } = useAppSettings();

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-col lg:flex-row lg:items-end gap-4 justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-end gap-3 flex-1">
          <div className="min-w-0 sm:min-w-[200px]">
            <label
              htmlFor="jurisdiction-select"
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{dict.controls.jurisdiction}</span>
            </label>
            <select
              id="jurisdiction-select"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value as JurisdictionId)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
            >
              {JURISDICTIONS.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name[locale]}
                </option>
              ))}
            </select>
          </div>

          {showCityInput && (
            <div className="min-w-0 sm:min-w-[180px]">
              <label
                htmlFor="city-district-input"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                {dict.controls.cityOrDistrict}
              </label>
              <input
                id="city-district-input"
                type="text"
                dir="auto"
                value={cityOrDistrict}
                onChange={(e) => setCityOrDistrict(e.target.value)}
                placeholder="e.g. Lahore, Karachi, Swat..."
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/70"
              />
            </div>
          )}

          {showAnswerLanguage && (
            <div className="min-w-0 sm:min-w-[190px]">
              <label
                htmlFor="answer-lang-select"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                {dict.controls.answerLanguage}
              </label>
              <select
                id="answer-lang-select"
                value={answerLanguage}
                onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3 py-2 text-base sm:text-sm text-[var(--text-main)]"
              >
                {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.nativeLabel})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Simple / Advanced Experience Mode Segmented Control */}
        <div className="shrink-0">
          <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            {dict.controls.experienceMode}
          </span>
          <div
            role="group"
            aria-label={dict.controls.experienceMode}
            className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1"
          >
            <button
              type="button"
              onClick={() => setMode('simple')}
              className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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
              className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'advanced'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {dict.controls.advancedMode}
            </button>
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
        {dict.controls.languageJurisdictionNote}
      </p>
    </div>
  );
}
