import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';

interface EscalationPathProps {
  priorSteps?: string[];
  escalationOptions?: string[];
}

export function EscalationPath({ priorSteps = [], escalationOptions = [] }: EscalationPathProps) {
  const { dict } = useAppSettings();

  if (priorSteps.length === 0 && escalationOptions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5">
      {priorSteps.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 dark:bg-amber-400/10 p-5">
          <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2.5">
            {dict.authorities.priorSteps}
          </h3>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {priorSteps.map((step) => (
              <li key={step} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {escalationOptions.length > 0 && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5">
          <h3 className="text-sm font-semibold text-[var(--text-main)] mb-3">
            {dict.authorities.escalationTitle}
          </h3>
          <ol className="space-y-2.5">
            {escalationOptions.map((option, idx) => (
              <li key={option} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mt-0.5 shrink-0">
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                </span>
                <span>{option}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
