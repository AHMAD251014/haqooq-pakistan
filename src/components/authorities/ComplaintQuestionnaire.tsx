import { useAppSettings } from '../../context/AppSettingsContext';
import { RESPONDENT_OPTIONS } from '../../lib/mock-data/complaintCategoriesData';
import type { RespondentType } from '../../types/legal';

interface ComplaintQuestionnaireProps {
  respondentType: RespondentType | 'any';
  onSelectRespondent: (respondent: RespondentType | 'any') => void;
  onSkip?: () => void;
}

export function ComplaintQuestionnaire({
  respondentType,
  onSelectRespondent,
  onSkip,
}: ComplaintQuestionnaireProps) {
  const { locale, dict } = useAppSettings();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-main)]">
            {dict.authorities.respondentTitle}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
            {dict.authorities.respondentSubtitle}
          </p>
        </div>

        {onSkip && (
          <button
            type="button"
            onClick={() => {
              onSelectRespondent('any');
              onSkip();
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            {dict.authorities.skipStep}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {RESPONDENT_OPTIONS.map((opt) => {
          const active = respondentType === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex min-h-[48px] items-center gap-3 rounded-lg border p-3 min-w-0 cursor-pointer transition-colors ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-main)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <input
                type="radio"
                name="authority-respondent"
                value={opt.id}
                checked={active}
                onChange={() => onSelectRespondent(opt.id)}
                className="accent-[var(--accent-primary)] shrink-0"
              />
              <span className="text-xs sm:text-sm font-medium text-[var(--text-main)] min-w-0 wrap-anywhere">
                {opt.label[locale]}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
