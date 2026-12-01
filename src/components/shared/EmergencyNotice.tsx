import { ShieldAlert } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';

interface EmergencyNoticeProps {
  compact?: boolean;
}

export function EmergencyNotice({ compact = false }: EmergencyNoticeProps) {
  const { dict } = useAppSettings();

  return (
    <div
      role="region"
      aria-label={dict.assistant.emergencyTitle}
      className={`rounded-lg border border-amber-500/40 bg-amber-500/5 dark:bg-amber-400/10 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[var(--text-main)]">
            {dict.assistant.emergencyTitle}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {dict.assistant.emergencyBody}
          </p>
        </div>
      </div>
    </div>
  );
}
