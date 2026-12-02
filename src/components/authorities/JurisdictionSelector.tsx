import { Info, MapPin } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { JURISDICTIONS, getJurisdictionById } from '../../lib/constants/jurisdictions';
import type { JurisdictionId } from '../../types/legal';

interface JurisdictionSelectorProps {
  jurisdiction: JurisdictionId;
  onJurisdictionChange: (jur: JurisdictionId) => void;
  cityOrDistrict: string;
  onCityChange: (city: string) => void;
  tehsil?: string;
  onTehsilChange?: (tehsil: string) => void;
}

export function JurisdictionSelector({
  jurisdiction,
  onJurisdictionChange,
  cityOrDistrict,
  onCityChange,
  tehsil = '',
  onTehsilChange,
}: JurisdictionSelectorProps) {
  const { locale, dict } = useAppSettings();
  const activeJur = getJurisdictionById(jurisdiction);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
        <span>{dict.controls.languageJurisdictionNote}</span>
      </div>

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {JURISDICTIONS.map((jur) => {
          const active = jur.id === jurisdiction;
          return (
            <button
              key={jur.id}
              type="button"
              onClick={() => onJurisdictionChange(jur.id)}
              className={`rounded-lg border p-3.5 min-w-0 text-start transition-colors ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-main)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-main)] wrap-anywhere">
                  {jur.name[locale]}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 wrap-anywhere">
                {jur.scopeNote[locale]}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div>
          <label
            htmlFor="auth-city-input"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            {dict.controls.cityOrDistrict}
          </label>
          <input
            id="auth-city-input"
            type="text"
            dir="auto"
            value={cityOrDistrict}
            onChange={(e) => onCityChange(e.target.value)}
            placeholder={activeJur.sampleCities.slice(0, 3).join(', ')}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
          />
        </div>

        {onTehsilChange && (
          <div>
            <label
              htmlFor="auth-tehsil-input"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {dict.authorities.tehsilOptional}
            </label>
            <input
              id="auth-tehsil-input"
              type="text"
              dir="auto"
              value={tehsil}
              onChange={(e) => onTehsilChange(e.target.value)}
              placeholder="e.g. Gulberg, Saddar, Cantt..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text-main)]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
