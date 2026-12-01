import crypto from 'crypto';
import type {
  AnswerLanguage,
  ExperienceMode,
  InputLanguage,
  JurisdictionId,
  SupportedLocale,
} from '../../src/types/legal';
import { SERVER_CONFIG } from '../config';
import { redactPii } from '../security';
import type { VoiceName, VoiceSession, VoiceSessionTurn } from './types';

const sessions = new Map<string, VoiceSession>();

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(id);
    }
  }
}

setInterval(pruneExpiredSessions, 5 * 60_000).unref();

export function createVoiceSession(params?: {
  interfaceLocale?: SupportedLocale;
  inputLanguage?: InputLanguage;
  outputLanguage?: AnswerLanguage;
  jurisdiction?: JurisdictionId;
  cityOrDistrict?: string;
  voiceName?: VoiceName;
  mode?: ExperienceMode;
}): VoiceSession {
  pruneExpiredSessions();
  const now = Date.now();
  const ttlMs = SERVER_CONFIG.voice.sessionTimeoutSeconds * 1000;
  const id = `vsess-${crypto.randomUUID().slice(0, 12)}`;
  const validVoice = SERVER_CONFIG.voice.allowedVoices.includes(
    (params?.voiceName || SERVER_CONFIG.voice.defaultVoice) as VoiceName
  )
    ? ((params?.voiceName || SERVER_CONFIG.voice.defaultVoice) as VoiceName)
    : ('Kore' as VoiceName);

  const session: VoiceSession = {
    id,
    createdAt: now,
    lastActiveAt: now,
    expiresAt: now + ttlMs,
    interfaceLocale: params?.interfaceLocale || 'en',
    inputLanguage: params?.inputLanguage || 'auto',
    outputLanguage: params?.outputLanguage || 'en',
    jurisdiction: params?.jurisdiction || 'federal',
    jurisdictionConfirmed: Boolean(params?.jurisdiction && params.jurisdiction !== 'federal'),
    cityOrDistrict: params?.cityOrDistrict,
    voiceName: validVoice,
    mode: params?.mode === 'advanced' ? 'advanced' : 'simple',
    turns: [],
  };
  sessions.set(id, session);
  return session;
}

export function getVoiceSession(sessionId: string): VoiceSession | undefined {
  pruneExpiredSessions();
  const found = sessions.get(sessionId);
  if (!found) return undefined;
  if (found.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return undefined;
  }
  return found;
}

export function updateVoiceSessionTurn(
  sessionId: string,
  updates: {
    jurisdiction?: JurisdictionId;
    jurisdictionConfirmed?: boolean;
    cityOrDistrict?: string;
    outputLanguage?: AnswerLanguage;
    inputLanguage?: InputLanguage;
    voiceName?: VoiceName;
    mode?: ExperienceMode;
    turn?: Omit<VoiceSessionTurn, 'timestamp'>;
    assistantTurn?: Omit<VoiceSessionTurn, 'timestamp'>;
  }
): VoiceSession | undefined {
  const session = getVoiceSession(sessionId);
  if (!session) return undefined;

  const now = Date.now();
  session.lastActiveAt = now;
  session.expiresAt = now + SERVER_CONFIG.voice.sessionTimeoutSeconds * 1000;

  if (updates.jurisdiction) session.jurisdiction = updates.jurisdiction;
  if (updates.jurisdictionConfirmed !== undefined) {
    session.jurisdictionConfirmed = updates.jurisdictionConfirmed;
  }
  if (updates.cityOrDistrict !== undefined) session.cityOrDistrict = updates.cityOrDistrict;
  if (updates.outputLanguage) session.outputLanguage = updates.outputLanguage;
  if (updates.inputLanguage) session.inputLanguage = updates.inputLanguage;
  if (updates.voiceName) session.voiceName = updates.voiceName;
  if (updates.mode) session.mode = updates.mode;

  if (updates.turn) {
    session.turns.push({
      ...updates.turn,
      redactedSummary: redactPii(updates.turn.redactedSummary).slice(0, 350),
      timestamp: new Date(now).toISOString(),
    });
  }
  if (updates.assistantTurn) {
    session.turns.push({
      ...updates.assistantTurn,
      redactedSummary: redactPii(updates.assistantTurn.redactedSummary).slice(0, 350),
      timestamp: new Date(now).toISOString(),
    });
  }

  // Cap temporary turn memory to last 8 turns
  if (session.turns.length > 8) {
    session.turns = session.turns.slice(-8);
  }

  return session;
}

export function deleteVoiceSession(sessionId: string): boolean {
  return sessions.delete(sessionId);
}

/**
 * Extracts explicit Pakistani province/territory mentions from natural follow-up speech
 * (e.g., "Sindh mein", "Lahore Punjab", "Peshawar KPK", "Quetta Balochistan", "Islamabad").
 */
export function inferJurisdictionFromSpeech(text: string): {
  jurisdiction: JurisdictionId | null;
  cityOrDistrict?: string;
} {
  const clean = text.trim();
  if (/\b(sindh|karachi|hyderabad|sukkur|larkana|mirpurkhas)\b|سندھ|سنڌ|کراچی|حیدرآباد/iu.test(clean)) {
    const cityMatch = clean.match(/\b(karachi|hyderabad|sukkur|larkana|mirpurkhas)\b/i);
    return { jurisdiction: 'sindh', cityOrDistrict: cityMatch?.[1] };
  }
  if (/\b(punjab|lahore|rawalpindi|faisalabad|multan|gujranwala|sialkot|bahawalpur)\b|پنجاب|لاہور|ملتان|راولپنڈی/iu.test(clean)) {
    const cityMatch = clean.match(/\b(lahore|rawalpindi|faisalabad|multan|gujranwala|sialkot|bahawalpur)\b/i);
    return { jurisdiction: 'punjab', cityOrDistrict: cityMatch?.[1] };
  }
  if (/\b(kp|kpk|khyber\s*pakhtunkhwa|peshawar|mardan|abbottabad|swat)\b|خیبر\s*پختونخوا|پشاور|پېښور/iu.test(clean)) {
    const cityMatch = clean.match(/\b(peshawar|mardan|abbottabad|swat)\b/i);
    return { jurisdiction: 'kp', cityOrDistrict: cityMatch?.[1] };
  }
  if (/\b(balochistan|quetta|gwadar|turbat|khuzdar)\b|بلوچستان|کوئٹہ/iu.test(clean)) {
    const cityMatch = clean.match(/\b(quetta|gwadar|turbat|khuzdar)\b/i);
    return { jurisdiction: 'balochistan', cityOrDistrict: cityMatch?.[1] };
  }
  if (/\b(islamabad|ict|capital territory)\b|اسلام\s*آباد/iu.test(clean)) {
    return { jurisdiction: 'ict', cityOrDistrict: 'Islamabad' };
  }
  if (/\b(gilgit|baltistan|skardu|hunza)\b|گلگت|بلتستان/iu.test(clean)) {
    return { jurisdiction: 'gb', cityOrDistrict: 'Gilgit' };
  }
  if (/\b(azad\s*kashmir|ajk|muzaffarabad|mirpur)\b|آزاد\s*کشمیر|مظفرآباد/iu.test(clean)) {
    return { jurisdiction: 'ajk', cityOrDistrict: 'Muzaffarabad' };
  }
  return { jurisdiction: null };
}
