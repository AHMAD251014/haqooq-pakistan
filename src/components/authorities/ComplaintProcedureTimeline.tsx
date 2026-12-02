import { useAppSettings } from '../../context/AppSettingsContext';

interface ComplaintProcedureTimelineProps {
  activeStep?: number;
}

export function ComplaintProcedureTimeline({ activeStep }: ComplaintProcedureTimelineProps) {
  const { dict } = useAppSettings();
  const steps = dict.authorities.timelineSteps;

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-6 min-w-0">
      <h2 className="text-base sm:text-lg font-bold text-[var(--text-main)] mb-4">
        {dict.authorities.timelineTitle}
      </h2>

      <ol className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((stepText, idx) => {
          const stepNumber = idx + 1;
          const isCurrent = activeStep === stepNumber;
          return (
            <li
              key={stepText}
              className={`rounded-lg border p-3.5 min-w-0 transition-colors ${
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-main)]'
              }`}
            >
              <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                {String(stepNumber).padStart(2, '0')}
              </span>
              <p className="mt-1.5 text-xs sm:text-sm font-medium text-[var(--text-main)] leading-snug wrap-anywhere">
                {stepText}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
