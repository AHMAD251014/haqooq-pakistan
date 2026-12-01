import { CheckCircle2, Loader2, Mic, Scale, Volume2, AlertTriangle } from 'lucide-react';
import type { VoiceAssistantState } from '../../types/voice';

interface VoiceOrbProps {
  state: VoiceAssistantState;
  audioLevel?: number;
  reducedMotion?: boolean;
  label: string;
}

export function VoiceOrb({ state, audioLevel = 0, reducedMotion = false, label }: VoiceOrbProps) {
  const scaleBoost =
    !reducedMotion && (state === 'listening' || state === 'speaking')
      ? 1 + Math.min(0.18, audioLevel * 0.18)
      : 1;

  const isBusy = state === 'transcribing' || state === 'analyzing' || state === 'preparing';
  const isError = state === 'error';
  const isDone = state === 'completed';
  const isActiveWave = state === 'listening' || state === 'speaking';

  const ringBorderClass = isError
    ? 'border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-400'
    : isDone
      ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
      : isActiveWave
        ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
        : 'border-[var(--border-hairline)] bg-[var(--bg-main)] text-[var(--accent-primary)]';

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-2">
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Outer subtle animated ring (transform & opacity only) */}
        {!reducedMotion && (isActiveWave || isBusy) && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[var(--accent-primary)]/40 transition-transform duration-150"
            style={{
              transform: `scale(${isActiveWave ? 1.12 + audioLevel * 0.16 : 1.08})`,
              opacity: isActiveWave ? 0.55 + audioLevel * 0.35 : 0.45,
            }}
          />
        )}

        {/* Primary Orb Circle */}
        <div
          className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 transition-transform duration-150 ${ringBorderClass}`}
          style={{
            transform: `scale(${scaleBoost})`,
          }}
        >
          {state === 'idle' && <Mic className="h-8 w-8" aria-hidden="true" />}
          {state === 'listening' && <Mic className="h-8 w-8" aria-hidden="true" />}
          {isBusy && (
            <Loader2
              className={`h-8 w-8 ${reducedMotion ? '' : 'animate-spin'}`}
              aria-hidden="true"
            />
          )}
          {state === 'speaking' && <Volume2 className="h-8 w-8" aria-hidden="true" />}
          {state === 'completed' && <CheckCircle2 className="h-8 w-8" aria-hidden="true" />}
          {state === 'error' && <AlertTriangle className="h-8 w-8" aria-hidden="true" />}
          {state === 'analyzing' && (
            <Scale className="sr-only" aria-hidden="true" />
          )}
        </div>
      </div>

      <p
        aria-live="polite"
        className={`text-sm font-semibold text-center ${
          isError ? 'text-red-600 dark:text-red-400' : 'text-[var(--text-main)]'
        }`}
      >
        {label}
      </p>
    </div>
  );
}
