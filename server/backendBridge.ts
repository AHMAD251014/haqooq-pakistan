import type {
  AssistantStructuredResponse,
  JurisdictionId,
  LegalSource,
  UserQuery,
} from '../src/types/legal';

interface BackendDbHealthResponse {
  status?: string;
  database_connected?: boolean;
  dialect?: string;
  pgvector_enabled?: boolean;
  error?: string;
}

interface BackendLegalSourceRef {
  source_id: string;
  legal_title: string;
  article_or_section: string;
  jurisdiction: string;
  official_source_url?: string | null;
  last_verified_date?: string | null;
  verification_status: string;
}

interface BackendAssistantResponse {
  language: string;
  detected_input_language: string;
  jurisdiction: string;
  summary: string;
  situation_understanding: string;
  possible_rights: string[];
  relevant_laws: string[];
  practical_steps: string[];
  complaint_authorities: string[];
  evidence_checklist: string[];
  professional_assistance: string;
  requires_clarification?: boolean;
  clarification_question?: string | null;
  emergency?: boolean;
  insufficient_evidence?: boolean;
  sources?: BackendLegalSourceRef[];
  legal_disclaimer?: string;
}

/**
 * Resolves the Vercel service binding URL at runtime inside request handlers only
 * (never cached during build time and never evaluated in middleware).
 */
export function getBackendServiceUrl(): string | null {
  const raw = (process.env.BACKEND_URL || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function fetchBackendServiceJson<T>(
  apiPath: string,
  init: RequestInit = {},
  timeoutMs = 5000
): Promise<T | null> {
  const baseUrl = getBackendServiceUrl();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const targetUrl = new URL(apiPath.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
    const resp = await fetch(targetUrl, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init.headers || {}),
      },
    });
    if (!resp.ok) {
      return null;
    }
    return (await resp.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function probeBackendHealth(): Promise<
  | { bound: false }
  | {
      bound: true;
      reachable: boolean;
      status?: string;
      database_connected?: boolean;
      dialect?: string;
      pgvector_enabled?: boolean;
    }
> {
  if (!getBackendServiceUrl()) {
    return { bound: false };
  }
  const data = await fetchBackendServiceJson<BackendDbHealthResponse>('/api/v1/db-health', { method: 'GET' }, 3000);
  if (!data) {
    return { bound: true, reachable: false };
  }
  return {
    bound: true,
    reachable: true,
    status: data.status,
    database_connected: data.database_connected,
    dialect: data.dialect,
    pgvector_enabled: data.pgvector_enabled,
  };
}

function mapJurisdiction(value: string): JurisdictionId {
  const valid: JurisdictionId[] = ['federal', 'sindh', 'punjab', 'kp', 'balochistan', 'ict', 'gb', 'ajk'];
  return valid.includes(value as JurisdictionId) ? (value as JurisdictionId) : 'federal';
}

export async function queryBackendRagIfAvailable(
  query: UserQuery
): Promise<{ response: AssistantStructuredResponse; meta: Record<string, unknown> } | null> {
  if (!getBackendServiceUrl()) return null;

  const payload = {
    question: query.text,
    input_language: query.inputLanguage || 'auto',
    preferred_answer_language: query.answerLanguage || 'en',
    jurisdiction: query.jurisdiction || 'federal',
    city: query.cityOrDistrict || null,
    response_mode: query.mode === 'advanced' ? 'advanced' : 'simple',
  };

  const data = await fetchBackendServiceJson<BackendAssistantResponse>(
    '/api/v1/assistant/query',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    8000
  );

  if (!data || data.insufficient_evidence || !Array.isArray(data.sources) || data.sources.length === 0) {
    return null;
  }

  const mappedSources: LegalSource[] = data.sources.map((src) => ({
    id: src.source_id,
    title: src.legal_title,
    provisionLabel: src.article_or_section,
    jurisdiction: mapJurisdiction(src.jurisdiction),
    sourceName: 'Verified Pakistan Legal Database',
    officialUrlPlaceholder: src.official_source_url || null,
    lastVerifiedDate: src.last_verified_date || new Date().toISOString().slice(0, 10),
    verificationStatus:
      src.verification_status === 'verified' ? 'verified_reference' : 'pending_verification',
  }));

  const response: AssistantStructuredResponse = {
    id: `rag-${Date.now()}`,
    detectedTopic: data.summary || 'Pakistan Statutory Guidance',
    answerLanguage: query.answerLanguage,
    jurisdictionNote: `${data.jurisdiction.toUpperCase()} Jurisdiction`,
    requiresEmergencyBanner: Boolean(data.emergency),
    understandingSituation: data.situation_understanding || data.summary,
    possibleRights: data.possible_rights || [],
    relevantLawSummary: (data.relevant_laws || []).join(' · '),
    advancedLegalNotes:
      query.mode === 'advanced'
        ? data.legal_disclaimer || (data.relevant_laws || []).join('\n')
        : data.summary || '',
    whatYouCanDoNext: data.practical_steps || [],
    possibleComplaintChannels: data.complaint_authorities || [],
    documentsToPreserve: data.evidence_checklist || [],
    whenToConsultLawyer:
      data.professional_assistance ||
      'Consult a licensed Pakistani advocate if formal court petitions, FIRs, or property claims are involved.',
    sources: mappedSources,
    isDemonstration: true,
    generatedAt: new Date().toISOString(),
  };

  return {
    response,
    meta: {
      sourceService: 'backend_pgvector_rag',
      detectedInputLanguage: data.detected_input_language,
      requiresClarification: Boolean(data.requires_clarification),
    },
  };
}
