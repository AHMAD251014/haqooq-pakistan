import { PhoneCall, ShieldAlert } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { getJurisdictionById } from '../../lib/constants/jurisdictions';
import type { JurisdictionId } from '../../types/legal';

interface AuthorityEmergencyNoticeProps {
  jurisdiction?: JurisdictionId | 'all';
  reasons?: string[];
  compact?: boolean;
}

export function AuthorityEmergencyNotice({
  jurisdiction = 'federal',
  reasons = [],
  compact = false,
}: AuthorityEmergencyNoticeProps) {
  const { locale, dict } = useAppSettings();
  const activeJur =
    jurisdiction === 'all' ? getJurisdictionById('federal') : getJurisdictionById(jurisdiction);

  const regionalPoliceLine =
    jurisdiction === 'punjab'
      ? '15 (Emergency) · 1787 (Punjab IGP Complaint)'
      : jurisdiction === 'sindh'
        ? '15 (Emergency) · 1715 (Sindh Police Complaint)'
        : jurisdiction === 'kp'
          ? '15 (Emergency) · 0800-00400 (KP Police Access)'
          : jurisdiction === 'ict'
            ? '15 (Emergency) · 1715 (ICT IGP) · 1815 (Women)'
            : '15 (Police Emergency)';

  return (
    <div
      role="region"
      aria-label={dict.authorities.emergencyTitle}
      className={`rounded-xl border border-amber-500/50 bg-amber-500/5 dark:bg-amber-400/10 ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-semibold text-[var(--text-main)]">
              {dict.authorities.emergencyTitle}
            </h3>
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {activeJur.name[locale]}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {dict.authorities.emergencyBody}
          </p>

          {reasons.length > 0 && (
            <ul className="space-y-1 text-xs text-[var(--text-main)]">
              {reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-amber-500/20 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-main)]">
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <PhoneCall className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>{regionalPoliceLine}</span>
            </span>
            <span aria-hidden="true" className="text-[var(--border-hairline)]">
              ·
            </span>
            <span className="font-mono-tabular">1099 (MoHR Human Rights Helpline)</span>
            <span aria-hidden="true" className="text-[var(--border-hairline)]">
              ·
            </span>
            <span>ZARRA (Missing Children: zarra.gov.pk)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
