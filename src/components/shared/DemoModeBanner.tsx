import { Info } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';

interface DemoModeBannerProps {
  message?: string;
}

export function DemoModeBanner({ message }: DemoModeBannerProps) {
  const { dict } = useAppSettings();

  return (
    <div
      role="note"
      className="flex items-start sm:items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
    >
      <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
      <span>{message || dict.badges.demoMode}</span>
    </div>
  );
}
