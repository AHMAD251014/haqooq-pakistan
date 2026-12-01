import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import type { AuthorityVerificationStatus } from '../../types/legal';

interface VerificationStatusProps {
  status: AuthorityVerificationStatus;
  lastVerified?: string;
}

export function VerificationStatus({ status, lastVerified }: VerificationStatusProps) {
  const { dict } = useAppSettings();

  const meta =
    status === 'verified'
      ? {
          icon: CheckCircle2,
          label: dict.authorities.verifiedLabel,
          colorClass: 'text-emerald-700 dark:text-emerald-400',
        }
      : status === 'needs-review'
        ? {
            icon: AlertTriangle,
            label: dict.authorities.needsReviewLabel,
            colorClass: 'text-amber-700 dark:text-amber-400',
          }
        : {
            icon: HelpCircle,
            label: dict.authorities.unavailableLabel,
            colorClass: 'text-[var(--text-secondary)]',
          };

  const Icon = meta.icon;

  return (
    <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className={`inline-flex items-center gap-1.5 font-medium ${meta.colorClass}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
      </span>
      {lastVerified && (
        <>
          <span aria-hidden="true" className="text-[var(--border-hairline)]">
            ·
          </span>
          <span className="text-[var(--text-secondary)] font-mono-tabular">
            {dict.authorities.lastVerified}: {lastVerified}
          </span>
        </>
      )}
    </div>
  );
}
