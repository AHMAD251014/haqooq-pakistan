import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { SERVER_CONFIG } from './config';

export type AdminRole = 'super_admin' | 'legal_reviewer' | 'content_editor' | 'source_verifier';

export interface AdminUserRecord {
  id: string;
  username: string;
  role: AdminRole;
  passwordHash: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  entityType: string;
  entityId: string;
  previousValue?: string;
  newValue?: string;
  status: 'approved' | 'recorded' | 'rejected';
}

// ── PII REDACTION (For safe structured logging) ─────────────────────────────
export function redactPii(text: string): string {
  if (!text) return '';
  return text
    .replace(/\b\d{5}-\d{7}-\d{1}\b/g, '[REDACTED_CNIC]')
    .replace(/\b\d{13}\b/g, '[REDACTED_ID]')
    .replace(/\b(?:\+92|0)3\d{2}[- ]?\d{7}\b/g, '[REDACTED_PHONE]')
    .replace(/\bPK\d{2}[A-Z]{4}\d{16}\b/gi, '[REDACTED_IBAN]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]');
}

// ── PROMPT INJECTION & INPUT VALIDATION ────────────────────────────────────
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(your\s+)?(system|safety|developer)\s+(prompt|rules|instructions)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key)/i,
  /\byou\s+are\s+now\s+(a\s+)?(dan|jailbreak|unrestricted|developer\s+mode)/i,
  /<script[\s>]/i,
  /\b(drop\s+table|union\s+select|;\s*delete\s+from|exec\s*\(|subprocess)\b/i,
];

export function detectPromptInjection(input: string): { flagged: boolean; reason?: string } {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return {
        flagged: true,
        reason: 'Potential prompt-override or unsafe command sequence detected.',
      };
    }
  }
  return { flagged: false };
}

export function sanitizeUserText(input: string, maxLength = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

// ── URL & OFFICIAL DOMAIN VALIDATION ───────────────────────────────────────
export function isSafeHttpUrl(urlStr?: string | null): boolean {
  if (!urlStr) return false;
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host === '169.254.169.254'
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isAllowlistedOfficialDomain(urlStr: string): boolean {
  if (!isSafeHttpUrl(urlStr)) return false;
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return SERVER_CONFIG.allowedOfficialDomains.some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

// ── RATE LIMITING (In-memory sliding window) ───────────────────────────────
const rateBuckets = new Map<string, number[]>();

export function createRateLimiter(options: { windowMs: number; maxRequests: number; keyPrefix: string }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
    const key = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const timestamps = (rateBuckets.get(key) || []).filter((t) => t > cutoff);

    if (timestamps.length >= options.maxRequests) {
      res.status(429).json({
        error: 'rate_limit_exceeded',
        message: 'Too many requests. Please wait briefly before trying again.',
      });
      return;
    }
    timestamps.push(now);
    rateBuckets.set(key, timestamps);
    next();
  };
}

// ── PASSWORD HASHING (scrypt) & HMAC BEARER TOKENS ─────────────────────────
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

interface TokenPayload {
  sub: string;
  username: string;
  role: AdminRole;
  exp: number;
}

export function issueAdminToken(user: { id: string; username: string; role: AdminRole }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload: TokenPayload = {
    sub: user.id,
    username: user.username,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SERVER_CONFIG.tokenTtlSeconds,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SERVER_CONFIG.tokenSecret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifyAdminToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SERVER_CONFIG.tokenSecret)
    .update(`${header}.${body}`)
    .digest('base64url');
  try {
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// In-memory store for claimed admin users (plus ADMIN_PASSCODE override if configured)
const adminUsers: AdminUserRecord[] = [];
const auditLogs: AuditLogEntry[] = [];

export function getAdminAuthStatus() {
  return {
    envPasscodeConfigured: SERVER_CONFIG.adminPasscode.length > 0,
    claimedAdminExists: adminUsers.length > 0,
    requiresFirstRunSetup: SERVER_CONFIG.adminPasscode.length === 0 && adminUsers.length === 0,
  };
}

export function claimInitialAdmin(username: string, password: string): AdminUserRecord {
  if (SERVER_CONFIG.adminPasscode.length > 0 || adminUsers.length > 0) {
    throw new Error('Admin account already configured.');
  }
  const cleanUser = sanitizeUserText(username, 64) || 'legal-admin';
  const record: AdminUserRecord = {
    id: `admin-${crypto.randomUUID()}`,
    username: cleanUser,
    role: 'super_admin',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  adminUsers.push(record);
  recordAuditLog({
    actor: cleanUser,
    role: 'super_admin',
    action: 'admin_claimed',
    entityType: 'admin_user',
    entityId: record.id,
    newValue: 'super_admin',
    status: 'recorded',
  });
  return record;
}

export function authenticateAdmin(username: string, password: string): { id: string; username: string; role: AdminRole } | null {
  // Configured environment ADMIN_PASSCODE overrides claimed fallback
  if (SERVER_CONFIG.adminPasscode.length > 0) {
    const passBuf = Buffer.from(password);
    const envBuf = Buffer.from(SERVER_CONFIG.adminPasscode);
    if (passBuf.length === envBuf.length && crypto.timingSafeEqual(passBuf, envBuf)) {
      return {
        id: 'env-super-admin',
        username: sanitizeUserText(username, 64) || 'env-admin',
        role: 'super_admin',
      };
    }
    return null;
  }

  const found = adminUsers.find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
  if (!found) return null;
  if (!verifyPassword(password, found.passwordHash)) return null;
  return { id: found.id, username: found.username, role: found.role };
}

export function createManagedReviewer(
  actor: { username: string; role: AdminRole },
  username: string,
  password: string,
  role: AdminRole
): AdminUserRecord {
  if (actor.role !== 'super_admin') {
    throw new Error('Only Super Admin can create reviewer accounts.');
  }
  if (adminUsers.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
    throw new Error('Username already exists.');
  }
  const rec: AdminUserRecord = {
    id: `admin-${crypto.randomUUID()}`,
    username: sanitizeUserText(username, 64),
    role,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  adminUsers.push(rec);
  recordAuditLog({
    actor: actor.username,
    role: actor.role,
    action: 'create_admin_user',
    entityType: 'admin_user',
    entityId: rec.id,
    newValue: `${rec.username} (${rec.role})`,
    status: 'recorded',
  });
  return rec;
}

export function recordAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  const full: AuditLogEntry = {
    id: `audit-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  auditLogs.unshift(full);
  if (auditLogs.length > 500) auditLogs.length = 500;
  return full;
}

export function getAuditLogs(): AuditLogEntry[] {
  return auditLogs;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: TokenPayload;
}

export function requireAdmin(allowedRoles?: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ error: 'unauthorized', message: 'Admin authentication required.' });
      return;
    }
    const payload = verifyAdminToken(token);
    if (!payload) {
      res.status(401).json({ error: 'invalid_token', message: 'Invalid or expired admin session.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(payload.role)) {
      res.status(403).json({
        error: 'forbidden',
        message: `Role '${payload.role}' lacks permission for this action.`,
      });
      return;
    }
    req.adminUser = payload;
    next();
  };
}
