import { API_CONFIG } from '../constants/apiConfig';
import type {
  AnswerLanguage,
  InputLanguage,
  JurisdictionId,
  LegalSource,
  SupportedLocale,
  ExperienceMode,
} from '../../types/legal';
import type {
  VoiceConfigResponse,
  VoiceName,
  VoiceQueryResponse,
  VoiceSessionCreateResponse,
  VoiceSpeechSegmentMeta,
  VoiceSynthesizeResponse,
  VoiceTranscribeResponse,
  VoiceTtsStreamChunk,
} from '../../types/voice';

function buildUrl(path: string): string {
  return `${API_CONFIG.baseUrl}${path}`;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio blob.'));
    reader.readAsDataURL(blob);
  });
}

export function base64ToBlobUrl(base64Data: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export async function fetchVoiceConfig(): Promise<VoiceConfigResponse> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeouts.defaultMs);
  try {
    const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceConfig), {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Voice configuration unavailable (${res.status}).`);
    }
    return (await res.json()) as VoiceConfigResponse;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function createVoiceSession(params: {
  interfaceLocale: SupportedLocale;
  inputLanguage: InputLanguage;
  outputLanguage: AnswerLanguage;
  jurisdiction: JurisdictionId;
  cityOrDistrict?: string;
  voiceName?: VoiceName;
  mode: ExperienceMode;
}): Promise<VoiceSessionCreateResponse> {
  const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceSession), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Unable to start voice session.');
  }
  return (await res.json()) as VoiceSessionCreateResponse;
}

export async function deleteVoiceSession(sessionId: string): Promise<void> {
  if (!sessionId) return;
  await fetch(buildUrl(`${API_CONFIG.endpoints.voiceSession}/${encodeURIComponent(sessionId)}`), {
    method: 'DELETE',
  }).catch(() => undefined);
}

export class VoiceApiError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function transcribeAudioBlob(params: {
  blob: Blob;
  mimeType: string;
  durationSeconds: number;
  inputLanguage: InputLanguage;
  signal?: AbortSignal;
}): Promise<VoiceTranscribeResponse> {
  const audioBase64 = await blobToBase64(params.blob);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeouts.voiceMs);

  const forwardAbort = () => controller.abort();
  params.signal?.addEventListener('abort', forwardAbort);

  try {
    const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceTranscribe), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        audioBase64,
        mimeType: params.mimeType,
        durationSeconds: Number(params.durationSeconds.toFixed(2)),
        inputLanguage: params.inputLanguage,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new VoiceApiError(
        data.error || 'transcription_failed',
        data.message || 'Unable to transcribe audio.',
        res.status
      );
    }
    return data as VoiceTranscribeResponse;
  } finally {
    window.clearTimeout(timer);
    params.signal?.removeEventListener('abort', forwardAbort);
  }
}

export async function submitVoiceQuery(params: {
  conversationId?: string;
  transcript: string;
  inputLanguage: InputLanguage;
  detectedLanguage?: InputLanguage;
  outputLanguage: AnswerLanguage;
  interfaceLocale: SupportedLocale;
  jurisdiction?: JurisdictionId;
  cityOrDistrict?: string;
  mode: ExperienceMode;
  voiceName: VoiceName;
  signal?: AbortSignal;
}): Promise<VoiceQueryResponse> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeouts.voiceMs);
  const forwardAbort = () => controller.abort();
  params.signal?.addEventListener('abort', forwardAbort);

  try {
    const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceQuery), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        conversationId: params.conversationId,
        transcript: params.transcript,
        inputLanguage: params.inputLanguage,
        detectedLanguage: params.detectedLanguage,
        outputLanguage: params.outputLanguage,
        interfaceLocale: params.interfaceLocale,
        jurisdiction: params.jurisdiction,
        cityOrDistrict: params.cityOrDistrict,
        mode: params.mode,
        voiceName: params.voiceName,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new VoiceApiError(
        data.error || 'voice_query_error',
        data.message || 'Unable to analyze legal query.',
        res.status
      );
    }
    return data as VoiceQueryResponse;
  } finally {
    window.clearTimeout(timer);
    params.signal?.removeEventListener('abort', forwardAbort);
  }
}

export async function synthesizeSpeechSegment(params: {
  text: string;
  language: AnswerLanguage;
  voiceName: VoiceName;
  signal?: AbortSignal;
}): Promise<VoiceSynthesizeResponse> {
  const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceSynthesize), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: params.signal,
    body: JSON.stringify({
      text: params.text,
      language: params.language,
      voiceName: params.voiceName,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new VoiceApiError(
      data.error || 'tts_error',
      data.message || 'Speech synthesis unavailable.',
      res.status
    );
  }
  return data as VoiceSynthesizeResponse;
}

export async function streamSpeechSegments(params: {
  segments: VoiceSpeechSegmentMeta[];
  language: AnswerLanguage;
  voiceName: VoiceName;
  signal?: AbortSignal;
  onChunk: (chunk: VoiceTtsStreamChunk) => void;
  onComplete?: () => void;
}): Promise<void> {
  const res = await fetch(buildUrl(API_CONFIG.endpoints.voiceTtsStream), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: params.signal,
    body: JSON.stringify({
      segments: params.segments,
      language: params.language,
      voiceName: params.voiceName,
    }),
  });

  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new VoiceApiError(
      data.error || 'tts_stream_failed',
      data.message || 'Unable to stream speech.',
      res.status
    );
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const eventBlock = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      const lines = eventBlock.split('\n');
      let eventType = 'message';
      const dataLines: string[] = [];

      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trim());
        }
      }

      if (eventType === 'done') {
        params.onComplete?.();
        return;
      }

      if (dataLines.length > 0) {
        try {
          const parsed = JSON.parse(dataLines.join('\n')) as VoiceTtsStreamChunk;
          params.onChunk(parsed);
        } catch {
          // ignore malformed SSE chunk
        }
      }

      boundary = buffer.indexOf('\n\n');
    }
  }

  params.onComplete?.();
}

export interface LiveVoiceClientCallbacks {
  onReady?: (info: { model: string; voiceName: VoiceName }) => void;
  onInputTranscript?: (text: string) => void;
  onOutputTranscript?: (text: string) => void;
  onStatus?: (status: 'in_progress' | 'idle') => void;
  onLegalGrounding?: (data: {
    sources: LegalSource[];
    authorities: Array<{
      id: string;
      name: string;
      helpline?: string;
      complaintPortal?: string;
    }>;
    emergency: boolean;
  }) => void;
  onAudioLevel?: (level: number) => void;
  onError?: (err: { code: string; message: string }) => void;
  onClosed?: () => void;
}

function downsampleTo16kPcmBase64(float32: Float32Array, inputSampleRate: number): string {
  const ratio = inputSampleRate / 16000;
  const targetLen = Math.max(1, Math.floor(float32.length / ratio));
  const pcm = new Int16Array(targetLen);

  for (let i = 0; i < targetLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(float32.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += float32[j];
      count++;
    }
    const sample = count > 0 ? sum / count : float32[start] || 0;
    const clamped = Math.max(-1, Math.min(1, sample));
    pcm[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }

  const bytes = new Uint8Array(pcm.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function pcm24kBase64ToFloat32(base64Data: string): Float32Array {
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export interface LiveVoiceClientHandle {
  sendTextTurn: (text: string) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  stop: () => void;
}

export async function startLiveVoiceSession(
  params: {
    answerLanguage: AnswerLanguage;
    jurisdiction: JurisdictionId;
    voiceName: VoiceName;
    stream: MediaStream;
  },
  callbacks: LiveVoiceClientCallbacks
): Promise<LiveVoiceClientHandle> {
  const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const query = new URLSearchParams({
    answerLanguage: params.answerLanguage,
    jurisdiction: params.jurisdiction,
    voiceName: params.voiceName,
  });
  const wsUrl = `${wsProto}//${window.location.host}${API_CONFIG.endpoints.voiceLiveWs}?${query.toString()}`;

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const inputCtx = new AudioCtx();
  const outputCtx = new AudioCtx({ sampleRate: 24000 });
  const gainNode = outputCtx.createGain();
  gainNode.gain.value = 1;
  gainNode.connect(outputCtx.destination);

  let nextStartTime = 0;
  const activeSources = new Set<AudioBufferSourceNode>();
  let muted = false;
  let closed = false;

  const clearScheduledAudio = () => {
    for (const src of activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // already ended
      }
    }
    activeSources.clear();
    nextStartTime = outputCtx.currentTime;
  };

  const ws = new WebSocket(wsUrl);

  const source = inputCtx.createMediaStreamSource(params.stream);
  const processor = inputCtx.createScriptProcessor(4096, 1, 1);

  processor.onaudioprocess = (ev) => {
    if (closed || muted || ws.readyState !== WebSocket.OPEN) {
      callbacks.onAudioLevel?.(0);
      return;
    }
    const inputData = ev.inputBuffer.getChannelData(0);
    let rms = 0;
    for (let i = 0; i < inputData.length; i++) {
      rms += inputData[i] * inputData[i];
    }
    callbacks.onAudioLevel?.(Math.min(1, Math.sqrt(rms / inputData.length) * 4));
    const encoded = downsampleTo16kPcmBase64(inputData, inputCtx.sampleRate);
    ws.send(JSON.stringify({ type: 'audio', audio: encoded }));
  };

  source.connect(processor);
  processor.connect(inputCtx.destination);

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(String(event.data || '{}'));
      if (msg.type === 'ready') {
        callbacks.onReady?.({ model: msg.model, voiceName: msg.voiceName });
      } else if (msg.type === 'input_transcript' && msg.text) {
        callbacks.onInputTranscript?.(msg.text);
      } else if (msg.type === 'output_transcript' && msg.text) {
        callbacks.onOutputTranscript?.(msg.text);
      } else if (msg.type === 'status') {
        callbacks.onStatus?.(msg.status);
      } else if (msg.type === 'legal_grounding') {
        callbacks.onLegalGrounding?.(msg);
      } else if (msg.type === 'interrupted') {
        clearScheduledAudio();
      } else if (msg.type === 'audio' && msg.data) {
        const float32 = pcm24kBase64ToFloat32(msg.data);
        const audioBuf = outputCtx.createBuffer(1, float32.length, 24000);
        audioBuf.copyToChannel(new Float32Array(float32), 0);
        const bufSource = outputCtx.createBufferSource();
        bufSource.buffer = audioBuf;
        bufSource.connect(gainNode);

        const now = outputCtx.currentTime;
        const startAt = Math.max(now + 0.02, nextStartTime);
        bufSource.start(startAt);
        nextStartTime = startAt + audioBuf.duration;

        activeSources.add(bufSource);
        bufSource.onended = () => {
          activeSources.delete(bufSource);
        };
      } else if (msg.type === 'error') {
        callbacks.onError?.({
          code: msg.code || 'live_error',
          message: msg.message || 'Live voice session encountered an error.',
        });
      }
    } catch {
      // ignore parse errors
    }
  };

  const stop = () => {
    if (closed) return;
    closed = true;
    clearScheduledAudio();
    try {
      processor.disconnect();
      source.disconnect();
    } catch {
      // ignore disconnect errors
    }
    try {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    } catch {
      // ignore ws close errors
    }
    void inputCtx.close().catch(() => undefined);
    void outputCtx.close().catch(() => undefined);
    callbacks.onClosed?.();
  };

  ws.onerror = () => {
    callbacks.onError?.({
      code: 'ws_error',
      message: 'Live WebSocket connection lost. You can switch to Push-to-Talk anytime.',
    });
  };

  ws.onclose = () => {
    if (!closed) {
      stop();
    }
  };

  return {
    sendTextTurn: (text: string) => {
      if (!closed && ws.readyState === WebSocket.OPEN && text.trim()) {
        ws.send(JSON.stringify({ type: 'text', text: text.trim() }));
      }
    },
    setMuted: (nextMuted: boolean) => {
      muted = nextMuted;
    },
    setVolume: (vol: number) => {
      gainNode.gain.value = Math.max(0, Math.min(1, vol));
    },
    stop,
  };
}
