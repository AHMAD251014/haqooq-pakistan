import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

function normalizeAppUrl(): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured;
  }
  const customDomain = (process.env.CUSTOM_DOMAIN || '').trim();
  if (customDomain) {
    return customDomain.startsWith('http') ? customDomain : `https://${customDomain}`;
  }
  const vercelProd = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  if (vercelProd) return `https://${vercelProd}`;
  const vercelUrl = (process.env.VERCEL_URL || '').trim();
  if (vercelUrl) return `https://${vercelUrl}`;
  return `http://localhost:${Number(process.env.PORT || 3000)}`;
}

function buildCorsOrigins(): string[] {
  const configured = (process.env.CORS_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const customDomain = (process.env.CUSTOM_DOMAIN || '').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  const bareCustom = customDomain.replace(/^www\./i, '');
  const dynamicOrigins = [
    process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? process.env.APP_URL.trim() : '',
    bareCustom ? `https://${bareCustom}` : '',
    bareCustom ? `https://www.${bareCustom}` : '',
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '',
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL.trim()}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '',
  ].filter(Boolean);
  return Array.from(new Set([...configured, ...dynamicOrigins]));
}

export const SERVER_CONFIG = {
  appEnv: process.env.APP_ENV || process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  appUrl: normalizeAppUrl(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiChatModel: (process.env.GEMINI_CHAT_MODEL || 'gemini-4-hydrogen').trim(),
  geminiEmbeddingModel: (process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-2').trim(),
  embeddingDimensions: Number(process.env.EMBEDDING_DIMENSIONS || 768),
  aiEnabled: (process.env.AI_ENABLED || 'true').toLowerCase() !== 'false',
  corsOrigins: buildCorsOrigins(),
  adminPasscode: (process.env.ADMIN_PASSCODE || '').trim(),
  tokenSecret: (process.env.JWT_SECRET_KEY || runtimeFallbackSecret).trim(),
  tokenTtlSeconds: Number(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || 120) * 60,
  logLevel: (process.env.LOG_LEVEL || 'INFO').toUpperCase(),
  allowedOfficialDomains: [
    'pakistancode.gov.pk',
    'sindhlaws.gov.pk',
    'punjablaws.gov.pk',
    'kpcode.kp.gov.pk',
    'balochistan.gov.pk',
    'na.gov.pk',
    'senate.gov.pk',
    'molaw.gov.pk',
    'nccia.gov.pk',
    'portal.nccia.gov.pk',
    'citizenportal.gov.pk',
    'mohtasib.gov.pk',
    'ombudsmanpunjab.gov.pk',
    'ombudsperson.punjab.gov.pk',
    'ombudsmansindh.gov.pk',
    'ombudsmankp.gov.pk',
    'ombudsmanbalochistan.gov.pk',
    'mohr.gov.pk',
    'nchr.gov.pk',
    'fospah.gov.pk',
    'sbp.org.pk',
    'sunwai.sbp.org.pk',
    'bankingmohtasib.gov.pk',
    'nepra.org.pk',
    'ogra.org.pk',
    'pta.gov.pk',
    'complaint.pta.gov.pk',
    'nab.gov.pk',
    'drap.gov.pk',
    'dra.gov.pk',
    'hec.gov.pk',
    'fbr.gov.pk',
    'nadra.gov.pk',
    'dgip.gov.pk',
    'punjabpolice.gov.pk',
    'sindhpolice.gov.pk',
    'kppolice.gov.pk',
    'islamabadpolice.gov.pk',
    'phc.org.pk',
    'shcc.org.pk',
    'eobi.gov.pk',
    'zarra.gov.pk',
    'fia.gov.pk',
    'ssgc.com.pk',
    'sngpl.com.pk',
    'ke.com.pk',
    'lesco.gov.pk',
    'iesco.com.pk',
    'fesco.com.pk',
    'mepco.com.pk',
    'gepco.com.pk',
    'pesco.gov.pk',
    'hesco.gov.pk',
    'sepco.com.pk',
    'qesco.com.pk',
    'secp.gov.pk',
    'ipo.gov.pk',
    'ecp.gov.pk',
    'supremecourt.gov.pk',
    'ppra.org.pk',
    'cc.gov.pk',
    'law.ajk.gov.pk',
    'gilgitbaltistan.gov.pk',
    'pemra.gov.pk',
    'wafaqimohtasib.gov.pk',
    'fto.gov.pk',
    'fio.gov.pk',
    'pfa.gop.pk',
    'sfa.gos.pk',
    'environment.gov.pk',
    'epd.punjab.gov.pk',
  ],
  voice: {
    enabled: (process.env.VOICE_ENABLED || 'true').toLowerCase() !== 'false',
    inputEnabled: (process.env.VOICE_INPUT_ENABLED || 'true').toLowerCase() !== 'false',
    outputEnabled: (process.env.VOICE_OUTPUT_ENABLED || 'true').toLowerCase() !== 'false',
    transcriptionModel: (process.env.GEMINI_TRANSCRIPTION_MODEL || 'gemini-3.5-transcribe').trim(),
    ttsModel: (process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts').trim(),
    liveModel: (process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live-extended-thinking').trim(),
    defaultVoice: (process.env.GEMINI_TTS_VOICE || 'Kore').trim(),
    allowedVoices: ['Kore', 'Charon', 'Puck', 'Fenrir', 'Zephyr'] as const,
    maxDurationSeconds: Math.min(Math.max(Number(process.env.VOICE_MAX_DURATION_SECONDS || 90), 10), 180),
    maxFileSizeMb: Math.min(Math.max(Number(process.env.VOICE_MAX_FILE_SIZE_MB || 8), 1), 15),
    sessionTimeoutSeconds: Math.min(
      Math.max(Number(process.env.VOICE_SESSION_TIMEOUT_SECONDS || 1800), 120),
      7200
    ),
    requestTimeoutMs: 30000,
  },
};
