import fs from 'fs';
import { SERVER_CONFIG } from '../config';

export const ACCEPTED_AUDIO_MIME_TYPES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/aac',
] as const;

export interface AudioValidationResult {
  valid: boolean;
  normalizedMimeType: string;
  buffer: Buffer;
  errorCode?: string;
  errorMessage?: string;
}

export function normalizeAudioMimeType(rawMime: string): string {
  const base = rawMime.split(';')[0].trim().toLowerCase();
  if (base === 'audio/wave' || base === 'audio/x-wav') return 'audio/wav';
  if (base === 'audio/mp3') return 'audio/mpeg';
  if (base === 'audio/m4a' || base === 'audio/x-m4a') return 'audio/mp4';
  return base;
}

export function isAcceptedAudioMimeType(rawMime: string): boolean {
  const normalized = normalizeAudioMimeType(rawMime);
  return (ACCEPTED_AUDIO_MIME_TYPES as readonly string[]).includes(normalized);
}

export function validateAudioPayload(params: {
  audioBase64?: unknown;
  mimeType?: unknown;
  durationSeconds?: unknown;
}): AudioValidationResult {
  const rawMime = typeof params.mimeType === 'string' ? params.mimeType.trim() : '';
  if (!rawMime || !isAcceptedAudioMimeType(rawMime)) {
    return {
      valid: false,
      normalizedMimeType: rawMime,
      buffer: Buffer.alloc(0),
      errorCode: 'unsupported_audio_format',
      errorMessage: `Unsupported audio format. Accepted formats: WebM, OGG, MP4/M4A, MP3, WAV, or AAC.`,
    };
  }

  const normalizedMime = normalizeAudioMimeType(rawMime);
  const rawBase64 = typeof params.audioBase64 === 'string' ? params.audioBase64.trim() : '';
  const strippedBase64 = rawBase64.replace(/^data:audio\/[a-z0-9.+-]+(?:;[^,]+)?,/i, '');

  if (!strippedBase64 || strippedBase64.length < 32) {
    return {
      valid: false,
      normalizedMimeType: normalizedMime,
      buffer: Buffer.alloc(0),
      errorCode: 'empty_recording',
      errorMessage: 'The audio recording appears empty. Please tap the microphone and speak clearly.',
    };
  }

  // Quick pre-decode length check against maxFileSizeMb
  const maxBytes = SERVER_CONFIG.voice.maxFileSizeMb * 1024 * 1024;
  const estimatedBytes = Math.ceil((strippedBase64.length * 3) / 4);
  if (estimatedBytes > maxBytes) {
    return {
      valid: false,
      normalizedMimeType: normalizedMime,
      buffer: Buffer.alloc(0),
      errorCode: 'audio_too_large',
      errorMessage: `Recording exceeds the ${SERVER_CONFIG.voice.maxFileSizeMb} MB limit. Please record a shorter question.`,
    };
  }

  const buffer = Buffer.from(strippedBase64, 'base64');
  if (buffer.byteLength < 256) {
    return {
      valid: false,
      normalizedMimeType: normalizedMime,
      buffer: Buffer.alloc(0),
      errorCode: 'empty_recording',
      errorMessage: 'Recording was too short or contained no audio data. Please speak for at least 1 second.',
    };
  }
  if (buffer.byteLength > maxBytes) {
    return {
      valid: false,
      normalizedMimeType: normalizedMime,
      buffer: Buffer.alloc(0),
      errorCode: 'audio_too_large',
      errorMessage: `Recording exceeds the ${SERVER_CONFIG.voice.maxFileSizeMb} MB limit.`,
    };
  }

  if (params.durationSeconds !== undefined && params.durationSeconds !== null) {
    const dur = Number(params.durationSeconds);
    if (!Number.isFinite(dur) || dur < 0.3) {
      return {
        valid: false,
        normalizedMimeType: normalizedMime,
        buffer: Buffer.alloc(0),
        errorCode: 'recording_too_short',
        errorMessage: 'Recording was too short. Please speak clearly for at least 1 second.',
      };
    }
    if (dur > SERVER_CONFIG.voice.maxDurationSeconds + 2) {
      return {
        valid: false,
        normalizedMimeType: normalizedMime,
        buffer: Buffer.alloc(0),
        errorCode: 'duration_exceeded',
        errorMessage: `Recording exceeded the ${SERVER_CONFIG.voice.maxDurationSeconds}-second limit.`,
      };
    }
  }

  return {
    valid: true,
    normalizedMimeType: normalizedMime,
    buffer,
  };
}

/**
 * Helper to guarantee any transient temp audio path is deleted immediately after processing or error.
 */
export async function cleanupTempAudioFile(filePath: string | null | undefined): Promise<void> {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // file already absent or unlinked
  }
}
