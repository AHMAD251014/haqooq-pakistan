import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import type { AnswerLanguage, SupportedLocale } from '../../types/legal';

interface ReadAloudButtonProps {
  text: string;
  language?: AnswerLanguage | SupportedLocale;
  compact?: boolean;
  className?: string;
}

interface SpeechLabels {
  readAloud: string;
  pause: string;
  resume: string;
  stop: string;
  speakingPrefix: string;
}

const SPEECH_LABELS: Record<SupportedLocale, SpeechLabels> = {
  en: {
    readAloud: 'Read Aloud',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    speakingPrefix: 'Reading',
  },
  ur: {
    readAloud: 'سنیں (پڑھ کر سنائیں)',
    pause: 'روکیں',
    resume: 'جاری رکھیں',
    stop: 'بند کریں',
    speakingPrefix: 'پڑھا جا رہا ہے',
  },
  sd: {
    readAloud: 'ٻڌو (پڙهي ٻڌايو)',
    pause: 'ترسو',
    resume: 'جاري رکو',
    stop: 'بند ڪريو',
    speakingPrefix: 'پڙهجي رهيو آهي',
  },
  ps: {
    readAloud: 'واورئ (په لوړ غږ)',
    pause: 'ودروئ',
    resume: 'دوام ورکړئ',
    stop: 'بند کړئ',
    speakingPrefix: 'لوستل کېږي',
  },
  pa: {
    readAloud: 'سُنو (پڑھ کے سُناؤ)',
    pause: 'روکو',
    resume: 'جاری رکھو',
    stop: 'بند کرو',
    speakingPrefix: 'پڑھیا جا رہیا اے',
  },
};

function getLanguageCandidates(lang: AnswerLanguage | SupportedLocale): string[] {
  switch (lang) {
    case 'ur':
      return ['ur-PK', 'ur', 'ur-IN'];
    case 'sd':
      return ['sd-PK', 'sd', 'ur-PK', 'ur'];
    case 'ps':
      return ['ps-PK', 'ps-AF', 'ps', 'ur-PK', 'ur'];
    case 'pa':
      return ['pa-PK', 'pa', 'ur-PK', 'ur'];
    case 'roman_ur':
      return ['en-PK', 'en-GB', 'ur-PK', 'en-US'];
    default:
      return ['en-PK', 'en-GB', 'en-US', 'en'];
  }
}

function splitSpeechChunks(rawText: string): string[] {
  const normalized = rawText
    .replace(/[#*_`]+/g, ' ')
    .replace(/\s*\|\s*/g, '. ')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const sentences = normalized
    .split(/(?<=[.!?؟۔])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= 180) {
      chunks.push(sentence);
      continue;
    }
    const words = sentence.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (`${current} ${word}`.trim().length > 180) {
        if (current.trim()) chunks.push(current.trim());
        current = word;
      } else {
        current = `${current} ${word}`.trim();
      }
    }
    if (current.trim()) chunks.push(current.trim());
  }
  return chunks;
}

export function ReadAloudButton({
  text,
  language,
  compact = false,
  className = '',
}: ReadAloudButtonProps) {
  const { locale } = useAppSettings();
  const labels = SPEECH_LABELS[locale] || SPEECH_LABELS.en;
  const effectiveLang = language || locale;

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [status, setStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const playbackTokenRef = useRef(0);

  useEffect(() => {
    if (!isSupported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      try {
        setVoices(synth.getVoices());
      } catch {
        setVoices([]);
      }
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  // Cancel speech cleanly when source text, language changes, or component unmounts
  useEffect(() => {
    return () => {
      playbackTokenRef.current += 1;
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
      setStatus('idle');
    };
  }, [text, effectiveLang, isSupported]);

  if (!isSupported || !text.trim()) {
    return null;
  }

  const pickVoice = (): SpeechSynthesisVoice | null => {
    if (voices.length === 0) return null;
    const candidates = getLanguageCandidates(effectiveLang);
    for (const tag of candidates) {
      const lowerTag = tag.toLowerCase();
      const exact = voices.find((v) => v.lang.toLowerCase() === lowerTag);
      if (exact) return exact;
      const prefix = lowerTag.split('-')[0];
      const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (partial) return partial;
    }
    return null;
  };

  const stopSpeech = () => {
    playbackTokenRef.current += 1;
    window.speechSynthesis.cancel();
    setStatus('idle');
  };

  const startSpeech = () => {
    const chunks = splitSpeechChunks(text);
    if (chunks.length === 0) return;

    const synth = window.speechSynthesis;
    synth.cancel();
    const token = ++playbackTokenRef.current;
    const selectedVoice = pickVoice();
    const fallbackLangTag = selectedVoice?.lang || getLanguageCandidates(effectiveLang)[0];

    setStatus('speaking');

    const speakChunk = (index: number) => {
      if (playbackTokenRef.current !== token) return;
      if (index >= chunks.length) {
        setStatus('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = fallbackLangTag;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = 0.96;

      utterance.onend = () => {
        if (playbackTokenRef.current === token) {
          speakChunk(index + 1);
        }
      };

      utterance.onerror = () => {
        if (playbackTokenRef.current === token) {
          setStatus('idle');
        }
      };

      synth.speak(utterance);
    };

    speakChunk(0);
  };

  const togglePauseResume = () => {
    const synth = window.speechSynthesis;
    if (status === 'speaking') {
      synth.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      synth.resume();
      setStatus('speaking');
    }
  };

  const sizeClasses = compact
    ? 'min-h-[38px] sm:min-h-8 h-auto px-2.5 py-1.5 sm:py-1 text-xs gap-1.5 rounded-md'
    : 'min-h-[42px] sm:min-h-[40px] px-3.5 py-2 text-xs gap-2 rounded-lg';

  if (status === 'idle') {
    return (
      <button
        type="button"
        onClick={startSpeech}
        aria-pressed={false}
        aria-label={labels.readAloud}
        className={`inline-flex max-w-full items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-normal sm:whitespace-nowrap text-start shrink-0 ${sizeClasses} ${className}`}
      >
        <Volume2 className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
        <span>{labels.readAloud}</span>
      </button>
    );
  }

  return (
    <div
      className={`inline-flex max-w-full flex-wrap items-center gap-1.5 shrink-0 ${className}`}
      role="group"
      aria-label={labels.speakingPrefix}
    >
      <button
        type="button"
        onClick={togglePauseResume}
        aria-pressed={status === 'speaking'}
        aria-label={status === 'speaking' ? labels.pause : labels.resume}
        className={`inline-flex items-center border border-[var(--accent-primary)] bg-[var(--accent-subtle)] font-semibold text-[var(--accent-primary)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        {status === 'speaking' ? (
          <>
            <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{labels.pause}</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{labels.resume}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={stopSpeech}
        aria-label={labels.stop}
        className={`inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-medium text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/40 transition-colors whitespace-nowrap shrink-0 ${sizeClasses}`}
      >
        <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
        <span>{labels.stop}</span>
      </button>
    </div>
  );
}
