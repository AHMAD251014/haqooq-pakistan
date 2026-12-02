import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Landmark,
  Mic,
  MicOff,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useVoiceAssistant } from '../../context/VoiceAssistantContext';
import { ANSWER_LANGUAGE_OPTIONS, INPUT_LANGUAGE_OPTIONS } from '../../i18n/config';
import { VOICE_UI_STRINGS } from '../../i18n/voiceStrings';
import { JURISDICTIONS } from '../../lib/constants/jurisdictions';
import {
  base64ToBlobUrl,
  createVoiceSession,
  deleteVoiceSession,
  fetchVoiceConfig,
  startLiveVoiceSession,
  streamSpeechSegments,
  submitVoiceQuery,
  transcribeAudioBlob,
  VoiceApiError,
  type LiveVoiceClientHandle,
} from '../../lib/services/voiceService';
import type { AnswerLanguage, InputLanguage, JurisdictionId, LegalSource } from '../../types/legal';
import type {
  VoiceAssistantState,
  VoiceConfigResponse,
  VoiceInteractionMode,
  VoiceName,
  VoiceQueryResponse,
} from '../../types/voice';
import { EmergencyNotice } from '../shared/EmergencyNotice';
import { SourceCitationCard } from '../shared/SourceCitationCard';
import { AudioWaveform } from './AudioWaveform';
import { VoiceOrb } from './VoiceOrb';

interface QueuedAudioSegment {
  index: number;
  sectionId: string;
  url: string;
}

const DEFAULT_VOICES = [
  { id: 'Kore' as VoiceName, label: 'Kore — Calm Civic Advisor' },
  { id: 'Zephyr' as VoiceName, label: 'Zephyr — Warm & Clear' },
  { id: 'Charon' as VoiceName, label: 'Charon — Measured & Formal' },
  { id: 'Puck' as VoiceName, label: 'Puck — Conversational' },
  { id: 'Fenrir' as VoiceName, label: 'Fenrir — Deep & Steady' },
];

const QUICK_PROVINCES: Array<{ id: JurisdictionId; label: string }> = [
  { id: 'punjab', label: 'Punjab' },
  { id: 'sindh', label: 'Sindh' },
  { id: 'kp', label: 'Khyber Pakhtunkhwa' },
  { id: 'balochistan', label: 'Balochistan' },
  { id: 'ict', label: 'Islamabad (ICT)' },
];

function pickSupportedRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return 'audio/webm';
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VoiceAssistantModal() {
  const { isOpen, openOptions, closeVoiceAssistant } = useVoiceAssistant();
  const {
    locale,
    dict,
    answerLanguage,
    setAnswerLanguage,
    inputLanguage,
    setInputLanguage,
    jurisdiction,
    setJurisdiction,
    cityOrDistrict,
    mode,
    setMode,
    reducedMotion,
  } = useAppSettings();

  const [voiceConfig, setVoiceConfig] = useState<VoiceConfigResponse | null>(null);
  const [voiceName, setVoiceName] = useState<VoiceName>('Kore');
  const [interactionMode, setInteractionMode] = useState<VoiceInteractionMode>('push_to_talk');
  const [micPermissionGranted, setMicPermissionGranted] = useState<boolean>(false);
  const [autoAnalyzeClear, setAutoAnalyzeClear] = useState<boolean>(false);

  const [assistantState, setAssistantState] = useState<VoiceAssistantState>('idle');
  const [analysisStageIndex, setAnalysisStageIndex] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [qualityWarning, setQualityWarning] = useState<string | null>(null);

  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [detectedInputLang, setDetectedInputLang] = useState<InputLanguage | undefined>(undefined);
  const [hasPendingTranscriptConfirm, setHasPendingTranscriptConfirm] = useState<boolean>(false);
  const voiceUi = VOICE_UI_STRINGS[locale] || VOICE_UI_STRINGS.en;

  const [voiceResponse, setVoiceResponse] = useState<VoiceQueryResponse | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);

  // Audio Playback State
  const [queuedSegments, setQueuedSegments] = useState<QueuedAudioSegment[]>([]);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isStreamingTts, setIsStreamingTts] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Live Conversation State
  const [liveActive, setLiveActive] = useState<boolean>(false);
  const [liveMuted, setLiveMuted] = useState<boolean>(false);
  const [liveUserTranscript, setLiveUserTranscript] = useState<string>('');
  const [liveAiTranscript, setLiveAiTranscript] = useState<string>('');
  const [liveGrounding, setLiveGrounding] = useState<{
    sources: LegalSource[];
    authorities: Array<{ id: string; name: string; helpline?: string; complaintPortal?: string }>;
    emergency: boolean;
  } | null>(null);

  // Mutable Refs for deterministic cleanup
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartMsRef = useRef<number>(0);
  const cancelRecordingFlagRef = useRef<boolean>(false);
  const levelRafRef = useRef<number>(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<QueuedAudioSegment[]>([]);
  const activeIdxRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const requestAbortRef = useRef<AbortController | null>(null);
  const liveHandleRef = useRef<LiveVoiceClientHandle | null>(null);

  const maxDurationSeconds = voiceConfig?.limits.maxDurationSeconds ?? 90;

  // Keep refs synced with state
  useEffect(() => {
    queueRef.current = queuedSegments;
  }, [queuedSegments]);

  useEffect(() => {
    activeIdxRef.current = activeSegmentIdx;
  }, [activeSegmentIdx]);

  // Load server voice configuration whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchVoiceConfig()
      .then((cfg) => {
        if (!active) return;
        setVoiceConfig(cfg);
        if (cfg.defaultVoice) {
          setVoiceName((prev) => prev || cfg.defaultVoice);
        }
      })
      .catch(() => {
        // Keep safe defaults if config call fails transiently
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Prefill initial question if modal opened from a prompt box
  useEffect(() => {
    if (isOpen && openOptions.initialQuestion?.trim()) {
      setTranscriptText(openOptions.initialQuestion.trim());
      setHasPendingTranscriptConfirm(true);
    }
  }, [isOpen, openOptions.initialQuestion]);

  const revokeAudioQueue = useCallback(() => {
    for (const seg of queueRef.current) {
      try {
        URL.revokeObjectURL(seg.url);
      } catch {
        // ignore
      }
    }
    queueRef.current = [];
    setQueuedSegments([]);
  }, []);

  const stopAudioPlayback = useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    setIsStreamingTts(false);

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current.removeAttribute('src');
    }
    isPlayingRef.current = false;
    setIsPaused(false);
    setActiveSegmentIdx(null);
    activeIdxRef.current = null;
  }, []);

  const stopMicCapture = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (levelRafRef.current) {
      window.cancelAnimationFrame(levelRafRef.current);
      levelRafRef.current = 0;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (micStreamRef.current) {
      for (const track of micStreamRef.current.getTracks()) {
        track.stop();
      }
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAnalyserNode(null);
    setAudioLevel(0);
  }, []);

  const stopLiveSession = useCallback(() => {
    liveHandleRef.current?.stop();
    liveHandleRef.current = null;
    stopMicCapture();
    setLiveActive(false);
    setLiveMuted(false);
  }, [stopMicCapture]);

  const handleCloseModal = useCallback(() => {
    cancelRecordingFlagRef.current = true;
    requestAbortRef.current?.abort();
    stopAudioPlayback();
    revokeAudioQueue();
    stopLiveSession();
    stopMicCapture();
    closeVoiceAssistant();
  }, [closeVoiceAssistant, revokeAudioQueue, stopAudioPlayback, stopLiveSession, stopMicCapture]);

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleCloseModal]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      requestAbortRef.current?.abort();
      ttsAbortRef.current?.abort();
      liveHandleRef.current?.stop();
      stopMicCapture();
      revokeAudioQueue();
    };
  }, [revokeAudioQueue, stopMicCapture]);

  // Sync audio volume & playback rate dynamically
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.playbackRate = playbackSpeed;
      audioElRef.current.volume = volume;
    }
    liveHandleRef.current?.setVolume(volume);
  }, [playbackSpeed, volume]);

  const playSegmentAtIndex = useCallback(
    (index: number) => {
      const seg = queueRef.current.find((s) => s.index === index);
      if (!seg || !audioElRef.current) {
        return false;
      }

      const audioEl = audioElRef.current;
      audioEl.src = seg.url;
      audioEl.playbackRate = playbackSpeed;
      audioEl.volume = volume;

      isPlayingRef.current = true;
      setIsPaused(false);
      setActiveSegmentIdx(index);
      activeIdxRef.current = index;
      setAssistantState('speaking');

      void audioEl.play().catch(() => {
        isPlayingRef.current = false;
        setIsPaused(true);
        setTtsNotice((prev) => prev || voiceUi.labels.autoplayNotice);
        setAssistantState('speaking');
      });
      return true;
    },
    [playbackSpeed, voiceUi.labels.autoplayNotice, volume]
  );

  const handleAudioEnded = useCallback(() => {
    const current = activeIdxRef.current;
    if (current === null) {
      isPlayingRef.current = false;
      setAssistantState('completed');
      return;
    }
    const nextIdx = current + 1;
    const playedNext = playSegmentAtIndex(nextIdx);
    if (!playedNext) {
      isPlayingRef.current = false;
      if (!isStreamingTts) {
        setActiveSegmentIdx(null);
        activeIdxRef.current = null;
        setAssistantState('completed');
      }
    }
  }, [isStreamingTts, playSegmentAtIndex]);

  // If a chunk just arrived while audio ended waiting for next segment, resume seamlessly
  useEffect(() => {
    if (
      activeIdxRef.current !== null &&
      !isPlayingRef.current &&
      !isPaused &&
      assistantState === 'speaking'
    ) {
      const nextIdx = activeIdxRef.current + 1;
      const found = queuedSegments.find((s) => s.index === nextIdx);
      if (found) {
        playSegmentAtIndex(nextIdx);
      }
    }
  }, [queuedSegments, isPaused, assistantState, playSegmentAtIndex]);

  const startProgressiveSpeech = useCallback(
    async (resData: VoiceQueryResponse, chosenVoice: VoiceName, targetLang: AnswerLanguage) => {
      stopAudioPlayback();
      revokeAudioQueue();
      setTtsNotice(resData.speech.language_notice);

      if (!resData.speech.available || resData.speech.segments.length === 0) {
        setAssistantState('completed');
        return;
      }

      setAssistantState('preparing');
      setIsStreamingTts(true);
      const abortCtrl = new AbortController();
      ttsAbortRef.current = abortCtrl;
      let startedPlayback = false;

      try {
        await streamSpeechSegments({
          segments: resData.speech.segments,
          language: targetLang,
          voiceName: chosenVoice,
          signal: abortCtrl.signal,
          onChunk: (chunk) => {
            if (abortCtrl.signal.aborted) return;
            if (!chunk.available || !chunk.audio_base64) {
              if (chunk.unavailable_reason) {
                setTtsNotice(chunk.unavailable_reason);
              }
              return;
            }
            const url = base64ToBlobUrl(chunk.audio_base64, chunk.mime_type || 'audio/wav');
            const newItem: QueuedAudioSegment = {
              index: chunk.index,
              sectionId: chunk.sectionId,
              url,
            };
            queueRef.current = [...queueRef.current, newItem].sort((a, b) => a.index - b.index);
            setQueuedSegments([...queueRef.current]);

            if (!startedPlayback) {
              startedPlayback = true;
              playSegmentAtIndex(chunk.index);
            }
          },
          onComplete: () => {
            setIsStreamingTts(false);
            if (!startedPlayback) {
              setAssistantState('completed');
            }
          },
        });
      } catch (err) {
        setIsStreamingTts(false);
        if ((err as Error)?.name !== 'AbortError') {
          setTtsNotice(
            'Audio playback could not start right now. Complete verified legal text is ready below.'
          );
          setAssistantState('completed');
        }
      }
    },
    [playSegmentAtIndex, revokeAudioQueue, stopAudioPlayback]
  );

  // Stage progression while waiting on real backend legal analysis
  useEffect(() => {
    if (assistantState !== 'analyzing') {
      setAnalysisStageIndex(0);
      return;
    }
    const t1 = window.setTimeout(() => setAnalysisStageIndex(1), 650);
    const t2 = window.setTimeout(() => setAnalysisStageIndex(2), 1400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [assistantState]);

  const handleAnalyzeTranscript = useCallback(
    async (
      textToAnalyze?: string,
      overrideJurisdiction?: JurisdictionId,
      detectedLangOverride?: InputLanguage
    ) => {
      const clean = (textToAnalyze ?? transcriptText).trim();
      if (clean.length < 3) {
        setErrorMessage('Please speak or type at least 3 characters describing your situation.');
        setAssistantState('error');
        return;
      }

      setErrorMessage(null);
      setHasPendingTranscriptConfirm(false);
      setAssistantState('analyzing');
      stopAudioPlayback();
      revokeAudioQueue();

      requestAbortRef.current?.abort();
      const abortCtrl = new AbortController();
      requestAbortRef.current = abortCtrl;

      try {
        let activeConvId = conversationId;
        if (!activeConvId) {
          const sess = await createVoiceSession({
            interfaceLocale: locale,
            inputLanguage,
            outputLanguage: answerLanguage,
            jurisdiction: overrideJurisdiction ?? jurisdiction,
            cityOrDistrict,
            voiceName,
            mode,
          });
          activeConvId = sess.conversation_id;
          setConversationId(activeConvId);
        }

        const result = await submitVoiceQuery({
          conversationId: activeConvId,
          transcript: clean,
          inputLanguage,
          detectedLanguage: detectedLangOverride ?? detectedInputLang,
          outputLanguage: answerLanguage,
          interfaceLocale: locale,
          jurisdiction: overrideJurisdiction ?? jurisdiction,
          cityOrDistrict,
          mode,
          voiceName,
          signal: abortCtrl.signal,
        });

        setConversationId(result.conversation_id);
        if (result.jurisdiction !== 'pending_clarification') {
          setJurisdiction(result.jurisdiction);
        }
        setVoiceResponse(result);
        openOptions.onResultReady?.(clean, result);

        await startProgressiveSpeech(result, voiceName, answerLanguage);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        const msg =
          err instanceof VoiceApiError
            ? err.message
            : 'Unable to analyze your legal question right now. Please try again.';
        setErrorMessage(msg);
        setAssistantState('error');
      }
    },
    [
      answerLanguage,
      cityOrDistrict,
      conversationId,
      detectedInputLang,
      inputLanguage,
      jurisdiction,
      locale,
      mode,
      openOptions,
      revokeAudioQueue,
      setJurisdiction,
      startProgressiveSpeech,
      stopAudioPlayback,
      transcriptText,
      voiceName,
    ]
  );

  // Push-to-Talk Recording Start & Stop
  const stopAndTranscribeRecording = useCallback(() => {
    cancelRecordingFlagRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      stopMicCapture();
    }
  }, [stopMicCapture]);

  const cancelRecording = useCallback(() => {
    cancelRecordingFlagRef.current = true;
    audioChunksRef.current = [];
    stopMicCapture();
    setRecordingSeconds(0);
    setAssistantState(voiceResponse ? 'completed' : 'idle');
  }, [stopMicCapture, voiceResponse]);

  const startPushToTalkRecording = useCallback(async () => {
    setErrorMessage(null);
    setQualityWarning(null);
    stopAudioPlayback();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage(
        'Microphone recording is not supported in this browser. You can type your legal question directly below.'
      );
      setAssistantState('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      setMicPermissionGranted(true);
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      setAnalyserNode(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        analyser.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 0; i < bins.length; i++) sum += bins[i];
        const avg = bins.length > 0 ? sum / (bins.length * 255) : 0;
        setAudioLevel(Math.min(1, avg * 2.2));
        levelRafRef.current = window.requestAnimationFrame(updateLevel);
      };
      levelRafRef.current = window.requestAnimationFrame(updateLevel);

      const mimeType = pickSupportedRecorderMime();
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      cancelRecordingFlagRef.current = false;
      recordStartMsRef.current = Date.now();
      setRecordingSeconds(0);
      setAssistantState('listening');

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const durationSec = Math.max(0.1, (Date.now() - recordStartMsRef.current) / 1000);
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        stopMicCapture();

        if (cancelRecordingFlagRef.current) {
          return;
        }

        const blob = new Blob(chunks, { type: mimeType });
        if (durationSec < 0.35 || blob.size < 256) {
          setErrorMessage('Recording was too short or quiet. Please hold and speak clearly.');
          setAssistantState('error');
          return;
        }

        setAssistantState('transcribing');
        try {
          const result = await transcribeAudioBlob({
            blob,
            mimeType,
            durationSeconds: durationSec,
            inputLanguage,
          });

          setDetectedInputLang(result.detected_language);
          setTranscriptText(result.transcript);
          setHasPendingTranscriptConfirm(true);

          if (!result.speech_detected || result.unclear_audio || result.quality_warning) {
            setQualityWarning(
              result.quality_warning ||
                'Audio may be unclear. Please review or edit the transcribed text below before analyzing.'
            );
            setAssistantState('idle');
            return;
          }

          setQualityWarning(null);
          if (!autoAnalyzeClear) {
            // Allow user to verify and edit Pakistani names, cities, and legal terms before submitting
            setAssistantState('idle');
            return;
          }
          await handleAnalyzeTranscript(result.transcript, undefined, result.detected_language);
        } catch (err) {
          const msg =
            err instanceof VoiceApiError
              ? err.message
              : 'Could not transcribe your recording. You can re-record or type your question below.';
          setErrorMessage(msg);
          setHasPendingTranscriptConfirm(true);
          setAssistantState('error');
        }
      };

      recorder.start(250);

      recordTimerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordStartMsRef.current) / 1000);
        setRecordingSeconds(elapsed);
        if (elapsed >= maxDurationSeconds) {
          stopAndTranscribeRecording();
        }
      }, 250);
    } catch (err) {
      stopMicCapture();
      const name = (err as Error)?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          'Microphone permission was denied. You can allow microphone access in browser settings or type your legal question below.'
        );
      } else {
        setErrorMessage(
          'Could not access microphone device. Please check your device or type your question below.'
        );
      }
      setHasPendingTranscriptConfirm(true);
      setAssistantState('error');
    }
  }, [
    autoAnalyzeClear,
    handleAnalyzeTranscript,
    inputLanguage,
    maxDurationSeconds,
    stopAndTranscribeRecording,
    stopAudioPlayback,
    stopMicCapture,
  ]);

  // Continuous Live Conversation Start
  const startLiveModeConversation = useCallback(async () => {
    setErrorMessage(null);
    stopAudioPlayback();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage('Microphone is not supported here. Use text input below.');
      setAssistantState('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      setMicPermissionGranted(true);
      micStreamRef.current = stream;
      setLiveUserTranscript('');
      setLiveAiTranscript('');
      setLiveGrounding(null);
      setLiveActive(true);
      setAssistantState('listening');

      const handle = await startLiveVoiceSession(
        {
          answerLanguage,
          jurisdiction,
          voiceName,
          stream,
        },
        {
          onReady: () => {
            setAssistantState('listening');
          },
          onInputTranscript: (txt) => {
            setLiveUserTranscript((prev) => `${prev} ${txt}`.trim());
          },
          onOutputTranscript: (txt) => {
            setLiveAiTranscript((prev) => `${prev} ${txt}`.trim());
          },
          onStatus: (status) => {
            setAssistantState(status === 'in_progress' ? 'speaking' : 'listening');
          },
          onLegalGrounding: (data) => {
            setLiveGrounding(data);
          },
          onAudioLevel: (lvl) => {
            setAudioLevel(lvl);
          },
          onError: (err) => {
            setErrorMessage(err.message);
            setAssistantState('error');
            setLiveActive(false);
          },
          onClosed: () => {
            setLiveActive(false);
          },
        }
      );

      liveHandleRef.current = handle;
      handle.setVolume(volume);
    } catch {
      stopLiveSession();
      setErrorMessage(
        'Unable to access microphone or connect Continuous Live Voice. You can use Push-to-Talk or type below.'
      );
      setAssistantState('error');
    }
  }, [answerLanguage, jurisdiction, stopAudioPlayback, stopLiveSession, voiceName, volume]);

  const handleEndAndClearSession = useCallback(async () => {
    stopAudioPlayback();
    revokeAudioQueue();
    stopLiveSession();
    stopMicCapture();
    if (conversationId) {
      await deleteVoiceSession(conversationId);
    }
    setConversationId(undefined);
    setTranscriptText('');
    setDetectedInputLang(undefined);
    setVoiceResponse(null);
    setHasPendingTranscriptConfirm(false);
    setQualityWarning(null);
    setErrorMessage(null);
    setTtsNotice(null);
    setLiveUserTranscript('');
    setLiveAiTranscript('');
    setLiveGrounding(null);
    setAssistantState('idle');
  }, [conversationId, revokeAudioQueue, stopAudioPlayback, stopLiveSession, stopMicCapture]);

  const togglePauseResume = () => {
    const el = audioElRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => undefined);
      setIsPaused(false);
      isPlayingRef.current = true;
      setAssistantState('speaking');
    } else {
      el.pause();
      setIsPaused(true);
      isPlayingRef.current = false;
    }
  };

  const handleReplayFullAnswer = () => {
    if (queueRef.current.length > 0) {
      playSegmentAtIndex(0);
    } else if (voiceResponse) {
      void startProgressiveSpeech(voiceResponse, voiceName, answerLanguage);
    }
  };

  const handleReplaySingleSection = (idx: number) => {
    const found = queueRef.current.find((s) => s.index === idx);
    if (found) {
      playSegmentAtIndex(idx);
    }
  };

  const orbStatusLabel = useMemo(() => {
    switch (assistantState) {
      case 'listening':
        return liveActive ? voiceUi.states.liveListening : voiceUi.states.listening;
      case 'transcribing':
        return voiceUi.states.transcribing;
      case 'analyzing': {
        const stages = voiceUi.states.analyzingStages;
        return stages[analysisStageIndex] || stages[0];
      }
      case 'preparing':
        return voiceUi.states.preparing;
      case 'speaking':
        return isPaused ? voiceUi.states.paused : voiceUi.states.speaking;
      case 'completed':
        return voiceUi.states.completed;
      case 'error':
        return errorMessage || voiceUi.states.errorFallback;
      default:
        return micPermissionGranted
          ? voiceUi.states.tapToSpeak
          : voiceUi.states.allowMicToSpeak;
    }
  }, [analysisStageIndex, assistantState, errorMessage, isPaused, liveActive, micPermissionGranted, voiceUi]);

  if (!isOpen) return null;

  const voiceOptions = voiceConfig?.voices?.length ? voiceConfig.voices : DEFAULT_VOICES;
  const activeLanguageSupport = voiceConfig?.languageSupport?.[answerLanguage];
  const isLiveSupported = Boolean(voiceConfig?.liveMode?.available);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-assistant-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={handleCloseModal}
        aria-hidden="true"
      />

      {/* Hidden managed audio element */}
      <audio ref={audioElRef} onEnded={handleAudioEnded} className="hidden" />

      {/* Main Responsive Container */}
      <div className="relative z-10 flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-surface)] text-[var(--text-main)] sm:h-auto sm:max-h-[92dvh] sm:max-w-4xl sm:rounded-2xl sm:border sm:border-[var(--border-hairline)] sm:shadow-2xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-main)] px-3.5 py-3 sm:px-6 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shrink-0">
              <Mic className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="voice-assistant-modal-title"
                className="font-display text-sm sm:text-lg font-bold text-[var(--text-main)] truncate"
              >
                {voiceUi.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                {voiceUi.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Interaction Mode Switch */}
            <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => {
                  if (liveActive) stopLiveSession();
                  setInteractionMode('push_to_talk');
                }}
                className={`min-h-[36px] sm:min-h-0 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  interactionMode === 'push_to_talk'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {voiceUi.pushToTalk}
              </button>
              <button
                type="button"
                onClick={() => setInteractionMode('live')}
                className={`inline-flex min-h-[36px] sm:min-h-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  interactionMode === 'live'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                <Radio className="w-3 h-3" aria-hidden="true" />
                <span>{voiceUi.liveVoice}</span>
              </button>
            </div>

            {conversationId && (
              <button
                type="button"
                onClick={handleEndAndClearSession}
                title={voiceUi.endSession}
                aria-label={voiceUi.endSession}
                className="inline-flex h-10 w-10 sm:w-auto sm:h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{voiceUi.endSession}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCloseModal}
              aria-label={voiceUi.closeLabel}
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)] shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 pb-safe sm:px-6 sm:py-5 space-y-5">
          {/* Privacy & Temporary Memory Notice (First-use explicit disclosure) */}
          {!micPermissionGranted && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed space-y-1">
              <p>
                <strong className="text-[var(--text-main)]">{voiceUi.privacyTitle}: </strong>
                {voiceUi.privacyWarning}
              </p>
              <p className="text-[11px]">
                {voiceConfig?.privacyDisclosure ||
                  'Audio is processed temporarily in-memory via the server speech provider (Gemini) and never stored permanently. You can always type instead.'}
              </p>
            </div>
          )}

          {/* Selectors Row: Input Language, Answer Language, Voice, Jurisdiction, Mode */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div>
              <label
                htmlFor="voice-input-lang"
                className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
              >
                {dict.controls.inputLanguage}
              </label>
              <select
                id="voice-input-lang"
                value={inputLanguage}
                onChange={(e) => setInputLanguage(e.target.value as InputLanguage)}
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 py-2 text-base sm:text-xs text-[var(--text-main)]"
              >
                {INPUT_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="voice-answer-lang"
                className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
              >
                {dict.controls.answerLanguage}
              </label>
              <select
                id="voice-answer-lang"
                value={answerLanguage}
                onChange={(e) => setAnswerLanguage(e.target.value as AnswerLanguage)}
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 py-2 text-base sm:text-xs text-[var(--text-main)]"
              >
                {ANSWER_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.nativeLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="voice-speaker-select"
                className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
              >
                {voiceUi.labels.aiVoice}
              </label>
              <select
                id="voice-speaker-select"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value as VoiceName)}
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 py-2 text-base sm:text-xs text-[var(--text-main)]"
              >
                {voiceOptions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="voice-jurisdiction"
                className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
              >
                {dict.controls.jurisdiction}
              </label>
              <select
                id="voice-jurisdiction"
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value as JurisdictionId)}
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] px-2.5 py-2 text-base sm:text-xs text-[var(--text-main)]"
              >
                {JURISDICTIONS.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-[420px]:col-span-2 lg:col-span-1">
              <span className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                {dict.controls.experienceMode}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-main)] p-1">
                <button
                  type="button"
                  onClick={() => setMode('simple')}
                  className={`min-h-[36px] sm:min-h-0 rounded py-1 text-xs font-medium ${
                    mode === 'simple'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {dict.controls.simpleMode}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('advanced')}
                  className={`min-h-[36px] sm:min-h-0 rounded py-1 text-xs font-medium ${
                    mode === 'advanced'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {dict.controls.advancedMode}
                </button>
              </div>
            </div>
          </div>

          {/* Honest Language Support Availability Note */}
          {activeLanguageSupport && activeLanguageSupport.status !== 'verified' && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
              <strong>Voice Language Notice ({answerLanguage.toUpperCase()}): </strong>
              {activeLanguageSupport.note}
            </div>
          )}

          {/* Central Interactive Voice Stage */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-5 flex flex-col items-center gap-4">
            <VoiceOrb
              state={assistantState}
              audioLevel={audioLevel}
              reducedMotion={reducedMotion}
              label={orbStatusLabel}
            />

            <AudioWaveform
              active={assistantState === 'listening' || (assistantState === 'speaking' && !isPaused)}
              analyser={analyserNode}
              levelFallback={assistantState === 'speaking' && !isPaused ? 0.55 : audioLevel}
              reducedMotion={reducedMotion}
            />

            {/* Recording Timer when listening in Push-to-Talk */}
            {interactionMode === 'push_to_talk' && assistantState === 'listening' && (
              <div className="font-mono-tabular text-xs font-semibold text-[var(--text-main)]">
                {formatTimer(recordingSeconds)} / {formatTimer(maxDurationSeconds)}
              </div>
            )}

            {/* Primary Action Buttons */}
            {interactionMode === 'push_to_talk' ? (
              <div className="flex w-full sm:w-auto flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5">
                {assistantState === 'listening' ? (
                  <>
                    <button
                      type="button"
                      onClick={stopAndTranscribeRecording}
                      className="inline-flex min-h-[48px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-normal sm:whitespace-nowrap text-center"
                    >
                      <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                      <span>{voiceUi.buttons.stopAndTranscribe}</span>
                    </button>
                    <button
                      type="button"
                      onClick={cancelRecording}
                      className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] whitespace-normal sm:whitespace-nowrap text-center"
                    >
                      <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{voiceUi.buttons.cancel}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={assistantState === 'transcribing' || assistantState === 'analyzing'}
                    onClick={startPushToTalkRecording}
                    className="inline-flex min-h-[48px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 whitespace-normal sm:whitespace-nowrap text-center"
                  >
                    <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {voiceResponse
                        ? voiceUi.buttons.askFollowUp
                        : micPermissionGranted
                          ? voiceUi.buttons.speakQuestion
                          : voiceUi.buttons.allowMicAndSpeak}
                    </span>
                  </button>
                )}

                {assistantState === 'error' && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setAssistantState('idle');
                    }}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-main)] whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{voiceUi.buttons.reset}</span>
                  </button>
                )}
              </div>
            ) : (
              /* Continuous Conversational Live Mode Controls */
              <div className="flex flex-col items-center gap-3 w-full">
                {!isLiveSupported ? (
                  <p className="text-xs text-center text-[var(--text-secondary)] max-w-md">
                    Continuous Live Voice requires an active server Gemini API key. Please switch to{' '}
                    <button
                      type="button"
                      onClick={() => setInteractionMode('push_to_talk')}
                      className="font-semibold text-[var(--accent-primary)] underline"
                    >
                      Push-to-Talk or Typing Fallback
                    </button>
                    .
                  </p>
                ) : !liveActive ? (
                  <button
                    type="button"
                    onClick={startLiveModeConversation}
                    className="inline-flex min-h-[48px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-normal sm:whitespace-nowrap text-center"
                  >
                    <Radio className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Start Continuous Live Conversation</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !liveMuted;
                        setLiveMuted(next);
                        liveHandleRef.current?.setMuted(next);
                      }}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--text-main)] whitespace-nowrap"
                    >
                      {liveMuted ? (
                        <>
                          <MicOff className="w-4 h-4 text-red-500" aria-hidden="true" />
                          <span>Unmute Mic</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                          <span>Mute Mic</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={stopLiveSession}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Stop Live Session</span>
                    </button>
                  </div>
                )}

                {(liveUserTranscript || liveAiTranscript || liveGrounding) && (
                  <div className="w-full mt-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
                    {liveUserTranscript && (
                      <div>
                        <span className="font-semibold text-[var(--text-secondary)]">You: </span>
                        <span dir="auto" className="text-[var(--text-main)]">
                          {liveUserTranscript}
                        </span>
                      </div>
                    )}
                    {liveAiTranscript && (
                      <div>
                        <span className="font-semibold text-[var(--accent-primary)]">Haqooq AI: </span>
                        <span dir="auto" className="text-[var(--text-main)] leading-relaxed">
                          {liveAiTranscript}
                        </span>
                      </div>
                    )}
                    {liveGrounding?.emergency && <EmergencyNotice compact />}
                    {liveGrounding?.authorities && liveGrounding.authorities.length > 0 && (
                      <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1">
                        <p className="font-semibold text-[var(--text-main)]">Matched Authorities:</p>
                        {liveGrounding.authorities.map((a) => (
                          <div key={a.id} className="flex flex-wrap items-center gap-3">
                            <Link
                              to={`/${locale}/complaint-authorities/${a.id}`}
                              onClick={handleCloseModal}
                              className="font-medium text-[var(--accent-primary)] hover:underline"
                            >
                              {a.name}
                            </Link>
                            {a.helpline && (
                              <span dir="ltr" className="font-mono-tabular text-[var(--text-secondary)]">
                                Helpline: {a.helpline}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Unclear Audio Notice */}
          {qualityWarning && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{qualityWarning}</span>
            </div>
          )}

          {/* Editable Transcript Preview & Typing Fallback */}
          {interactionMode === 'push_to_talk' && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="voice-transcript-editor"
                  className="text-xs font-semibold text-[var(--text-main)]"
                >
                  {hasPendingTranscriptConfirm
                    ? voiceUi.labels.reviewTranscript
                    : voiceUi.labels.typeOrTranscript}
                </label>
                <div className="flex items-center gap-3">
                  {detectedInputLang && (
                    <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                      Detected: {detectedInputLang}
                    </span>
                  )}
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoAnalyzeClear}
                      onChange={(e) => setAutoAnalyzeClear(e.target.checked)}
                      className="rounded accent-[var(--accent-primary)]"
                    />
                    <span>{voiceUi.labels.autoAnalyzeClear}</span>
                  </label>
                </div>
              </div>
              <textarea
                id="voice-transcript-editor"
                rows={2}
                dir="auto"
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                placeholder={voiceUi.labels.placeholder}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 text-base sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/75 resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {conversationId
                    ? 'Follow-up context active for this session.'
                    : 'Temporary in-memory session — never saved to disk.'}
                </span>
                <button
                  type="button"
                  disabled={
                    transcriptText.trim().length < 3 ||
                    assistantState === 'analyzing' ||
                    assistantState === 'transcribing'
                  }
                  onClick={() => handleAnalyzeTranscript(transcriptText)}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  <span>{voiceUi.buttons.analyzeQuestion}</span>
                </button>
              </div>
            </div>
          )}

          {/* Synchronized Structured Answer & Speech Playback Controls */}
          {voiceResponse && (
            <div className="space-y-4">
              {voiceResponse.answer.emergency && <EmergencyNotice compact />}

              {/* Jurisdiction Clarification Banner */}
              {voiceResponse.answer.clarification_required &&
                voiceResponse.answer.clarification_question && (
                  <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-subtle)] p-4 space-y-2.5">
                    <div className="flex items-start gap-2 text-xs text-[var(--text-main)]">
                      <ShieldAlert
                        className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="font-medium leading-relaxed">
                        {voiceResponse.answer.clarification_question}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROVINCES.map((prov) => (
                        <button
                          key={prov.id}
                          type="button"
                          onClick={() => {
                            setJurisdiction(prov.id);
                            void handleAnalyzeTranscript(`${prov.label} mein`, prov.id);
                          }}
                          className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] transition-colors"
                        >
                          {prov.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* Persistent Audio Playback Controls Bar */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {assistantState === 'speaking' ? (
                      <button
                        type="button"
                        onClick={togglePauseResume}
                        className="inline-flex min-h-[42px] sm:min-h-0 sm:h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
                      >
                        {isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{voiceUi.buttons.resume}</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{voiceUi.buttons.pause}</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!voiceResponse.speech.available}
                        onClick={handleReplayFullAnswer}
                        className="inline-flex min-h-[42px] sm:min-h-0 sm:h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-45 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{voiceUi.buttons.replayFull}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={assistantState !== 'speaking' && !isStreamingTts}
                      onClick={() => {
                        stopAudioPlayback();
                        setAssistantState('completed');
                      }}
                      className="inline-flex min-h-[42px] sm:min-h-0 sm:h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-main)] disabled:opacity-45 whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{voiceUi.buttons.stopAudio}</span>
                    </button>
                  </div>

                  {/* Speed & Volume Controls */}
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <span>{voiceUi.labels.speed}</span>
                      <select
                        aria-label="Audio playback speed"
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-base sm:text-xs font-mono-tabular text-[var(--text-main)]"
                      >
                        <option value={0.85}>0.85x</option>
                        <option value={1}>1.0x</option>
                        <option value={1.15}>1.15x</option>
                        <option value={1.25}>1.25x</option>
                      </select>
                    </label>

                    <label className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                      {volume === 0 ? (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <input
                        type="range"
                        aria-label="Audio volume"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-20 accent-[var(--accent-primary)]"
                      />
                    </label>
                  </div>
                </div>

                {ttsNotice && (
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {ttsNotice}
                  </p>
                )}
              </div>

              {/* Written Sections Synchronized with Active Audio Section */}
              <div className="space-y-3">
                {voiceResponse.answer.sections.map((section, idx) => {
                  const isActiveSection = activeSegmentIdx === idx && assistantState === 'speaking';
                  const isChunkReady = queuedSegments.some((q) => q.index === idx);

                  return (
                    <div
                      key={section.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isActiveSection
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-main)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-sm font-semibold text-[var(--text-main)]">
                          {section.heading}
                        </h3>
                        {isChunkReady && (
                          <button
                            type="button"
                            onClick={() => handleReplaySingleSection(idx)}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-[11px] font-medium text-[var(--accent-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
                          >
                            <Volume2 className="w-3 h-3" aria-hidden="true" />
                            <span>{isActiveSection ? voiceUi.buttons.playing : voiceUi.buttons.listen}</span>
                          </button>
                        )}
                      </div>
                      <p
                        dir="auto"
                        className="text-sm text-[var(--text-secondary)] whitespace-pre-line leading-relaxed"
                      >
                        {section.text}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Matched Official Pakistani Complaint Authorities */}
              {voiceResponse.answer.authorities.length > 0 && (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-main)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-[var(--text-main)]">
                      {dict.assistant.sections.reportWhere}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {voiceResponse.answer.authorities.map((auth) => (
                      <div
                        key={auth.id}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs space-y-1.5"
                      >
                        <p className="font-semibold text-[var(--text-main)]">{auth.name}</p>
                        {auth.helpline && (
                          <p dir="ltr" className="font-mono-tabular text-[var(--text-secondary)]">
                            Helpline: <strong className="text-[var(--text-main)]">{auth.helpline}</strong>
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <Link
                            to={`/${locale}/complaint-authorities/${auth.id}`}
                            onClick={handleCloseModal}
                            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>{dict.authorities.viewDetails}</span>
                          </Link>
                          {(auth.complaintPortal || auth.officialWebsite) && (
                            <a
                              href={auth.complaintPortal || auth.officialWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:underline"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Pakistani Legal Sources */}
              {voiceResponse.answer.legal_sources.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--text-main)]">
                    {dict.assistant.sections.sources}
                  </h3>
                  <div className="space-y-2">
                    {voiceResponse.answer.legal_sources.map((src) => (
                      <SourceCitationCard key={src.id} source={src} />
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-hairline)] pt-3">
                {voiceResponse.answer.disclaimer}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
