import { Mic } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useVoiceAssistant } from '../../context/VoiceAssistantContext';
import type { SupportedLocale } from '../../types/legal';
import type { VoiceOpenOptions } from '../../types/voice';

interface VoiceAssistantButtonProps {
  variant?: 'primary' | 'secondary' | 'compact' | 'icon';
  labelOverride?: string;
  options?: VoiceOpenOptions;
  className?: string;
  onTriggerBeforeOpen?: () => void;
}

const VOICE_CTA_LABELS: Record<SupportedLocale, { full: string; short: string }> = {
  en: { full: 'Talk to AI Assistant', short: 'Voice AI' },
  ur: { full: 'AI وائس اسسٹنٹ سے بات کریں', short: 'وائس AI' },
  sd: { full: 'AI وائس اسسٽنٽ سان ڳالهايو', short: 'وائس AI' },
  ps: { full: 'د AI غږیز مرستیال سره وغږیږئ', short: 'غږیز AI' },
  pa: { full: 'AI وائس اسسٹنٹ نال گل کرو', short: 'وائس AI' },
};

export function VoiceAssistantButton({
  variant = 'secondary',
  labelOverride,
  options,
  className = '',
  onTriggerBeforeOpen,
}: VoiceAssistantButtonProps) {
  const { locale } = useAppSettings();
  const { openVoiceAssistant } = useVoiceAssistant();
  const localized = VOICE_CTA_LABELS[locale] || VOICE_CTA_LABELS.en;

  const handleClick = () => {
    onTriggerBeforeOpen?.();
    openVoiceAssistant(options);
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={labelOverride || localized.full}
        title={labelOverride || localized.full}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0 ${className}`}
      >
        <Mic className="w-4 h-4" aria-hidden="true" />
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={labelOverride || localized.full}
        title={labelOverride || localized.full}
        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-subtle)] px-2.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors whitespace-nowrap shrink-0 ${className}`}
      >
        <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{labelOverride || localized.short}</span>
      </button>
    );
  }

  const baseStyles =
    variant === 'primary'
      ? 'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary-hover)]'
      : 'border border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-center transition-colors whitespace-normal sm:whitespace-nowrap sm:shrink-0 ${baseStyles} ${className}`}
    >
      <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{labelOverride || localized.full}</span>
    </button>
  );
}
