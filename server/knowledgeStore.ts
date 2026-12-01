import crypto from 'crypto';
import type {
  JurisdictionId,
  LawCategoryId,
  LawDocument,
  LegalClassificationResult,
  LegalDocumentType,
  LegalDomainId,
  LegalSource,
  VerificationStatus,
} from '../src/types/legal';
import {
  DOCUMENT_TYPE_BY_ID,
  PAKISTAN_LEGAL_TAXONOMY,
  mapCategoryToPrimaryDomain,
  normalizeDocumentType,
} from '../src/lib/legal/taxonomy';
import { PAKISTAN_LAW_CATALOG } from '../src/lib/mock-data/pakistanLawCatalog';
import type { RetrievedEvidenceChunk } from './aiProvider';
import { isAllowlistedOfficialDomain, recordAuditLog, type AdminRole } from './security';

export type DocumentWorkflowStatus =
  | 'draft'
  | 'extracted'
  | 'needs_review'
  | 'approved'
  | 'published'
  | 'superseded'
  | 'archived';

export interface StoredLegalSource {
  id: string;
  title: string;
  officialOrganization: string;
  sourceType: 'constitution' | 'act' | 'ordinance' | 'rules' | 'gazette' | 'notification';
  documentType: LegalDocumentType;
  primaryDomain: LegalDomainId;
  originalUrl: string | null;
  officialDomain: string | null;
  jurisdiction: JurisdictionId;
  publicationDate: string;
  retrievedDate: string;
  lastVerifiedDate: string;
  verificationStatus: 'pending' | 'under_review' | 'verified' | 'needs_reverification' | 'rejected' | 'archived';
  reviewer: string | null;
  notes: string;
}

export interface StoredLegalSection {
  id: string;
  documentId: string;
  sourceId: string;
  articleOrSection: string;
  heading: string;
  shortTitle?: string;
  originalText: string;
  simpleExplanation: LawDocument['simpleExplanation'];
  advancedAnalysis: LawDocument['advancedAnalysis'];
  practicalRelevance?: LawDocument['practicalRelevance'];
  relatedProvisions?: string[];
  jurisdiction: JurisdictionId;
  category: LawCategoryId;
  primaryDomain: LegalDomainId;
  subdomain: string;
  topic: string;
  secondaryDomains: LegalDomainId[];
  documentType: LegalDocumentType;
  pageNumber: string;
  effectiveDate: string;
  workflowStatus: DocumentWorkflowStatus;
  verificationStatus: VerificationStatus;
  keywords: string[];
  lawyerExplanation?: LawDocument['lawyerExplanation'];
}

export interface StoredFeedbackItem {
  id: string;
  category: string;
  subject: string;
  createdAt: string;
}

export type CoverageMatrixStatus =
  | 'domain_supported'
  | 'sources_collected'
  | 'sources_verified'
  | 'coverage_incomplete'
  | 'not_yet_researched';

export interface FailedRetrievalCase {
  query: string;
  detectedDomain: LegalDomainId;
  reason: string;
  recordedAt: string;
}

const CATALOG_SOURCES: StoredLegalSource[] = Array.from(
  PAKISTAN_LAW_CATALOG.reduce<Map<string, StoredLegalSource>>((map, entry) => {
    if (!map.has(entry.sourceId)) {
      const primaryDomain = entry.primaryDomain || mapCategoryToPrimaryDomain(entry.category);
      const docType: LegalDocumentType = normalizeDocumentType(entry.documentType || entry.sourceType);
      map.set(entry.sourceId, {
        id: entry.sourceId,
        title: entry.sourceTitle,
        officialOrganization: entry.officialOrganization,
        sourceType: entry.sourceType,
        documentType: docType,
        primaryDomain,
        originalUrl: entry.officialUrl,
        officialDomain: entry.officialDomain,
        jurisdiction: entry.jurisdiction,
        publicationDate: entry.publicationDate,
        retrievedDate: '2026-12-01',
        lastVerifiedDate: '2026-12-01',
        verificationStatus: 'verified',
        reviewer: 'Haqooq Legal Reference Baseline',
        notes: 'Audited Pakistani legal/regulatory source. Always verify latest official gazette updates.',
      });
    }
    return map;
  }, new Map()).values()
);

const SOURCES: StoredLegalSource[] = [
  ...CATALOG_SOURCES,
  {
    id: 'src-balochistan-gazette-pending',
    title: 'Balochistan Tenancy & Provincial Labour Amendments Consolidation',
    officialOrganization: 'Law & Parliamentary Affairs Department, Government of Balochistan',
    sourceType: 'gazette',
    documentType: 'gazette_notification',
    primaryDomain: 'labour_employment',
    originalUrl: null,
    officialDomain: 'balochistan.gov.pk',
    jurisdiction: 'balochistan',
    publicationDate: 'Pending Gazette Upload',
    retrievedDate: '2026-12-01',
    lastVerifiedDate: '2026-12-01',
    verificationStatus: 'under_review',
    reviewer: null,
    notes: 'Awaiting consolidated provincial gazette copy and Legal Reviewer sign-off before public publication.',
  },
];

const SECTIONS: StoredLegalSection[] = [
  ...PAKISTAN_LAW_CATALOG.map((entry): StoredLegalSection => ({
    id: entry.id,
    documentId: entry.documentId,
    sourceId: entry.sourceId,
    articleOrSection: entry.provisionReference,
    heading: entry.title,
    shortTitle: entry.shortTitle,
    originalText: entry.originalText,
    simpleExplanation: entry.simpleExplanation,
    advancedAnalysis: entry.advancedAnalysis,
    practicalRelevance: entry.practicalRelevance,
    relatedProvisions: entry.relatedProvisions,
    jurisdiction: entry.jurisdiction,
    category: entry.category,
    primaryDomain: entry.primaryDomain || mapCategoryToPrimaryDomain(entry.category),
    subdomain: entry.subdomain || 'general',
    topic: entry.topic || entry.shortTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    secondaryDomains: entry.secondaryDomains || [],
    documentType: normalizeDocumentType(entry.documentType || entry.sourceType),
    pageNumber: entry.provisionReference,
    effectiveDate: entry.year,
    workflowStatus: 'published',
    verificationStatus: 'verified_reference',
    keywords: entry.keywords,
    lawyerExplanation: entry.lawyerExplanation,
  })),
  {
    id: 'sec-balochistan-draft',
    documentId: 'doc-balochistan-draft',
    sourceId: 'src-balochistan-gazette-pending',
    articleOrSection: 'Provincial Consolidation (Under Review)',
    heading: 'Balochistan Provincial Wage & Tenancy Amendments (Pending Reviewer Approval)',
    shortTitle: 'Balochistan Amendments (Pending Review)',
    originalText:
      'Draft provincial consolidation pending legal reviewer verification against printed Balochistan Gazette notifications.',
    simpleExplanation: {
      en: 'Pending review before public release.',
      ur: 'عوامی اشاعت سے قبل قانونی نظرِ ثانی کے تحت۔',
      sd: 'اشاعت کان اڳ قانوني نظرثاني هيٺ.',
      ps: 'تر خپرېدو مخکې تر قانوني بیاکتنې لاندې.',
      pa: 'اشاعت توں پہلاں قانونی نظرثانی ہیٹھ۔',
    },
    advancedAnalysis: {
      en: 'Unverified draft awaiting reviewer sign-off.',
      ur: 'تصدیق کا منتظر مسودہ۔',
      sd: 'تصديق جو منتظر مسودو.',
      ps: 'د تایید په تمه مسوده.',
      pa: 'تصدیق دا منتظر مسودہ۔',
    },
    jurisdiction: 'balochistan',
    category: 'labour',
    primaryDomain: 'labour_employment',
    subdomain: 'provincial_wage_notifications',
    topic: 'balochistan_labour_amendments',
    secondaryDomains: ['property_land'],
    documentType: 'gazette_notification',
    pageNumber: 'Pending Review',
    effectiveDate: 'Pending',
    workflowStatus: 'needs_review',
    verificationStatus: 'pending_verification',
    keywords: ['balochistan', 'draft'],
  },
];

const FEEDBACK_ITEMS: StoredFeedbackItem[] = [];
const FAILED_RETRIEVAL_CASES: FailedRetrievalCase[] = [];
let FAILED_INGESTION_JOBS_COUNT = 0;

export function recordFailedRetrievalCase(entry: Omit<FailedRetrievalCase, 'recordedAt'>): void {
  FAILED_RETRIEVAL_CASES.unshift({
    ...entry,
    recordedAt: new Date().toISOString(),
  });
  if (FAILED_RETRIEVAL_CASES.length > 50) {
    FAILED_RETRIEVAL_CASES.length = 50;
  }
}

export function incrementFailedIngestionJobs(): void {
  FAILED_INGESTION_JOBS_COUNT += 1;
}

// ── HYBRID SEARCH (Domain-Gated + Boundary-Aware Lexical + Authority + Bounded Semantic) ─
const chunkEmbeddings = new Map<string, number[]>();

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom > 0 ? dot / denom : 0;
}

const RETRIEVAL_STOPWORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
  'the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'by',
  'about', 'into', 'through', 'and', 'or', 'but', 'if', 'then', 'else',
  'my', 'your', 'our', 'his', 'her', 'their', 'this', 'that', 'these', 'those',
  'can', 'could', 'should', 'would', 'will', 'shall', 'do', 'does', 'did',
  'has', 'have', 'had', 'under', 'also', 'please', 'tell', 'explain', 'give',
  'installed', 'house', 'home', 'own', 'owns', 'owner', 'company',
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeToken(haystack: string, token: string): boolean {
  if (/^[a-z0-9-]+$/i.test(token)) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegex(token)}([^a-z0-9]|$)`, 'i').test(haystack);
  }
  return haystack.includes(token);
}

export function retrieveLegalEvidence(params: {
  query: string;
  jurisdiction: JurisdictionId;
  queryVector?: number[] | null;
  classification?: LegalClassificationResult;
  strictDomainOnly?: boolean;
  includePendingFallback?: boolean;
}): RetrievedEvidenceChunk[] {
  const qLower = params.query.toLowerCase();
  const tokens = qLower
    .split(/[\s,.;:!?()"'\/\\]+/)
    .map((t) => t.trim())
    .filter((t) => {
      if (!t || RETRIEVAL_STOPWORDS.has(t)) return false;
      if (/^[a-z]+$/i.test(t)) return t.length >= 3;
      return t.length >= 2;
    });

  const cls = params.classification;
  const allowedDomains = cls
    ? new Set<LegalDomainId>([cls.primary_domain, ...cls.secondary_domains])
    : null;
  const excludedDomains = cls ? new Set<LegalDomainId>(cls.excluded_domains) : new Set<LegalDomainId>();

  const candidates = SECTIONS.filter((sec) => {
    const isPublished = sec.workflowStatus === 'published';
    if (!isPublished && !params.includePendingFallback) return false;
    if (sec.workflowStatus === 'superseded' || sec.workflowStatus === 'archived') return false;

    const src = SOURCES.find((s) => s.id === sec.sourceId);
    if (src && (src.verificationStatus === 'rejected' || src.verificationStatus === 'archived')) {
      return false;
    }

    // Jurisdiction filtering: federal applies everywhere; provincial laws match the active province
    if ((params.jurisdiction as string) !== 'all') {
      if (sec.jurisdiction !== 'federal' && sec.jurisdiction !== params.jurisdiction) {
        return false;
      }
    }

    // Domain exclusion check: strictly block excluded domains (e.g. family_law on gas meter questions)
    if (excludedDomains.has(sec.primaryDomain) && (!allowedDomains || !allowedDomains.has(sec.primaryDomain))) {
      return false;
    }

    // Strict domain gate when retrying or when primary domain is identified cleanly
    if (params.strictDomainOnly && cls) {
      if (
        sec.primaryDomain !== cls.primary_domain &&
        !cls.secondary_domains.includes(sec.primaryDomain)
      ) {
        return false;
      }
    }

    return true;
  });

  const scored = candidates
    .map((sec) => {
      const source = SOURCES.find((s) => s.id === sec.sourceId);
      const exp = sec.lawyerExplanation;
      const hayParts = [
        sec.heading,
        sec.shortTitle || '',
        sec.articleOrSection,
        sec.originalText,
        ...Object.values(sec.simpleExplanation),
        ...(sec.relatedProvisions || []),
        ...sec.keywords,
        ...(exp
          ? [
              ...Object.values(exp.howALawyerExplainsIt),
              ...exp.keyProvisions.map((kp) => `${kp.section} ${kp.meaning}`),
              ...exp.realLifeExamples.map((ex) => `${ex.scenarioTitle} ${ex.whatHappened} ${ex.howLawApplies}`),
            ]
          : []),
      ];
      const haystack = hayParts.join(' ').toLowerCase();
      const titleAndProvision = `${sec.heading} ${sec.shortTitle || ''} ${sec.articleOrSection}`.toLowerCase();

      // 1. Domain / Subdomain / Topic Alignment Score
      let domainScore = 0;
      let domainMatched = false;
      if (cls) {
        if (sec.primaryDomain === cls.primary_domain) {
          domainScore += 45;
          domainMatched = true;
          if (sec.subdomain === cls.subdomain) domainScore += 25;
          if (sec.topic === cls.topic) domainScore += 20;
        } else if (cls.secondary_domains.includes(sec.primaryDomain)) {
          domainScore += 18;
          domainMatched = true;
        } else if (sec.secondaryDomains.some((sd) => sd === cls.primary_domain)) {
          domainScore += 15;
          domainMatched = true;
        } else {
          // Cross-domain penalty prevents random house/company/contract hits from unrelated statutes
          domainScore -= 45;
        }
      }

      // 2. Boundary-aware Lexical + Metadata Keyword Score
      let lexicalScore = 0;
      let lexicalHits = 0;
      for (const tok of tokens) {
        const titleHit = hasWholeToken(titleAndProvision, tok);
        const keywordHit = sec.keywords.some((k) => hasWholeToken(k.toLowerCase(), tok));
        const haystackHit = hasWholeToken(haystack, tok);

        if (titleHit) {
          lexicalScore += 18;
          lexicalHits += 1;
        } else if (keywordHit) {
          lexicalScore += 16;
          lexicalHits += 1;
        } else if (haystackHit) {
          lexicalScore += 6;
          lexicalHits += 1;
        }
      }

      for (const kw of sec.keywords) {
        const kwLower = kw.toLowerCase();
        const kwHit =
          !/^[a-z0-9\s-]+$/i.test(kwLower)
            ? qLower.includes(kwLower)
            : hasWholeToken(qLower, kwLower);
        if (kwHit) {
          lexicalScore += 18;
          lexicalHits += 1;
        }
      }

      // 3. Document-Type Authority Weighting (Statute / Regulations / Contracts vs FAQ)
      const docMeta = DOCUMENT_TYPE_BY_ID.get(sec.documentType);
      const authorityBoost = docMeta ? Math.round((docMeta.authorityRank / 100) * 10) : 5;

      // 4. Semantic Vector Similarity — STRICTLY bounded & gated so cosine alone CANNOT override wrong domain
      let semanticScore = 0;
      const vec = chunkEmbeddings.get(sec.id);
      if (params.queryVector && vec && (domainMatched || lexicalHits > 0)) {
        semanticScore = Math.max(0, cosineSimilarity(params.queryVector, vec)) * 28;
      }

      // 5. Regional Utility / Jurisdiction Specificity Bonus
      const jurToCompare = cls?.jurisdiction || params.jurisdiction;
      let jurisdictionBonus =
        sec.jurisdiction === jurToCompare ? 10 : sec.jurisdiction === 'federal' ? 4 : 0;

      // Gas utility company specificity boost (SSGC vs SNGPL)
      if (sec.subdomain === 'natural_gas') {
        const mentionsSsgc = /\bssgc\b/i.test(qLower) || jurToCompare === 'sindh' || jurToCompare === 'balochistan';
        const mentionsSngpl =
          /\bsngpl\b/i.test(qLower) ||
          jurToCompare === 'punjab' ||
          jurToCompare === 'kp' ||
          jurToCompare === 'ict';
        if (sec.sourceId === 'src-ssgc-faq-consumer' && mentionsSsgc) jurisdictionBonus += 14;
        if (sec.sourceId === 'src-sngpl-consumer-terms' && mentionsSngpl) jurisdictionBonus += 14;
        if (sec.sourceId === 'src-ogra-regulations-contracts') domainScore += 10;
      }

      const rawScore = domainScore + lexicalScore + semanticScore + authorityBoost + jurisdictionBonus;
      const totalScore = lexicalHits > 0 || domainMatched ? rawScore : 0;

      const excerptSections = [
        `[DocumentType: ${sec.documentType} | PrimaryDomain: ${sec.primaryDomain} | Subdomain: ${sec.subdomain}]`,
        sec.originalText,
        `Simple summary: ${sec.simpleExplanation.en}`,
        `Advanced analysis: ${sec.advancedAnalysis.en}`,
        exp?.keyProvisions?.length
          ? `Key provisions: ${exp.keyProvisions.slice(0, 4).map((kp) => `${kp.section} — ${kp.meaning}`).join(' | ')}`
          : '',
        exp?.realLifeExamples?.[0]
          ? `Real Pakistani example (${exp.realLifeExamples[0].scenarioTitle}): ${exp.realLifeExamples[0].howLawApplies}`
          : '',
        exp?.commonMistakes?.length
          ? `Avoid common mistakes: ${exp.commonMistakes.slice(0, 2).join('; ')}`
          : '',
        exp?.recommendedAuthorityLabel ? `Forum: ${exp.recommendedAuthorityLabel}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      return {
        chunk: {
          sourceId: sec.sourceId,
          documentId: sec.documentId,
          title: source?.title || sec.heading,
          provisionLabel: sec.articleOrSection,
          jurisdiction: sec.jurisdiction,
          primaryDomain: sec.primaryDomain,
          subdomain: sec.subdomain,
          topic: sec.topic,
          secondaryDomains: sec.secondaryDomains,
          documentType: sec.documentType,
          sourceName: source?.officialOrganization || 'Official Legal Reference',
          officialUrl: source?.originalUrl || null,
          lastVerifiedDate: source?.lastVerifiedDate || '2026-12-01',
          verificationStatus: sec.verificationStatus,
          excerpt: excerptSections,
          score: totalScore,
        } satisfies RetrievedEvidenceChunk,
        domainMatched,
        lexicalHits,
      };
    })
    .filter((entry) => {
      if (entry.chunk.score < 20) return false;
      if (cls && cls.topic !== 'unclassified_requires_clarification') {
        // Must match classified domain (primary or secondary) OR have high lexical agreement without cross-domain penalty
        return entry.domainMatched || (entry.lexicalHits >= 3 && entry.chunk.score >= 45);
      }
      return entry.lexicalHits >= 2;
    })
    .map((entry) => entry.chunk)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 5);
}

export function setChunkEmbedding(sectionId: string, vector: number[]): void {
  chunkEmbeddings.set(sectionId, vector);
}

export function getPublishedSectionByDocumentId(documentId: string): StoredLegalSection | undefined {
  return SECTIONS.find((s) => s.workflowStatus === 'published' && s.documentId === documentId);
}

let embeddingsWarmPromise: Promise<void> | null = null;
export function warmKnowledgeEmbeddings(embedFn: (text: string) => Promise<number[] | null>): Promise<void> {
  if (embeddingsWarmPromise) return embeddingsWarmPromise;
  embeddingsWarmPromise = (async () => {
    for (const sec of SECTIONS) {
      if (sec.workflowStatus !== 'published' || chunkEmbeddings.has(sec.id)) continue;
      const summaryText = [
        sec.primaryDomain,
        sec.subdomain,
        sec.heading,
        sec.shortTitle || '',
        sec.articleOrSection,
        sec.originalText,
        sec.simpleExplanation.en,
        sec.keywords.join(', '),
      ]
        .filter(Boolean)
        .join('\n');
      try {
        const vec = await embedFn(summaryText);
        if (vec) {
          chunkEmbeddings.set(sec.id, vec);
        }
      } catch {
        // Ignore single embedding failure during background warmup
      }
    }
  })();
  return embeddingsWarmPromise;
}

export function validateCitedSources(
  citedIds: string[],
  retrievedEvidence: RetrievedEvidenceChunk[]
): LegalSource[] {
  const validById = new Map<string, RetrievedEvidenceChunk>();
  for (const ev of retrievedEvidence) {
    if (ev.verificationStatus === 'verified_reference' && !validById.has(ev.sourceId)) {
      validById.set(ev.sourceId, ev);
    }
  }

  const out: LegalSource[] = [];
  const seen = new Set<string>();
  for (const id of citedIds) {
    const match = validById.get(id);
    if (match && !seen.has(id)) {
      seen.add(id);
      out.push({
        id: match.sourceId,
        title: match.title,
        provisionLabel: match.provisionLabel,
        jurisdiction: match.jurisdiction,
        sourceName: match.sourceName,
        officialUrlPlaceholder: match.officialUrl,
        lastVerifiedDate: match.lastVerifiedDate,
        verificationStatus: match.verificationStatus,
      });
    }
  }
  return out;
}

export function listAllSources(): StoredLegalSource[] {
  return SOURCES;
}

export function registerLegalSource(
  actor: { username: string; role: AdminRole },
  input: {
    title: string;
    officialOrganization: string;
    sourceType: StoredLegalSource['sourceType'];
    documentType?: LegalDocumentType;
    primaryDomain?: LegalDomainId;
    originalUrl?: string | null;
    jurisdiction: JurisdictionId;
    publicationDate?: string;
    notes?: string;
  }
): StoredLegalSource {
  if (input.originalUrl && !isAllowlistedOfficialDomain(input.originalUrl)) {
    throw new Error('URL host is not in the allowlist of approved official Pakistani legal/government domains.');
  }
  const domain = input.originalUrl ? new URL(input.originalUrl).hostname.toLowerCase() : null;
  const created: StoredLegalSource = {
    id: `src-${crypto.randomUUID().slice(0, 8)}`,
    title: input.title,
    officialOrganization: input.officialOrganization,
    sourceType: input.sourceType,
    documentType: normalizeDocumentType(input.documentType || input.sourceType),
    primaryDomain: input.primaryDomain || 'constitutional_public',
    originalUrl: input.originalUrl || null,
    officialDomain: domain,
    jurisdiction: input.jurisdiction,
    publicationDate: input.publicationDate || 'Pending',
    retrievedDate: new Date().toISOString().slice(0, 10),
    lastVerifiedDate: new Date().toISOString().slice(0, 10),
    verificationStatus: 'pending',
    reviewer: null,
    notes: input.notes || '',
  };
  SOURCES.unshift(created);
  recordAuditLog({
    actor: actor.username,
    role: actor.role,
    action: 'register_legal_source',
    entityType: 'legal_source',
    entityId: created.id,
    newValue: created.title,
    status: 'recorded',
  });
  return created;
}

export function listLawDocumentsForApi(params: {
  query?: string;
  jurisdiction?: JurisdictionId | 'all';
  category?: LawCategoryId | 'all';
  includeUnpublished?: boolean;
}): (LawDocument & { workflowStatus: DocumentWorkflowStatus; sourceId: string })[] {
  const q = (params.query || '').trim().toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  return SECTIONS.filter((sec) => {
    if (!params.includeUnpublished && sec.workflowStatus !== 'published') return false;
    if (
      params.jurisdiction &&
      params.jurisdiction !== 'all' &&
      sec.jurisdiction !== 'federal' &&
      sec.jurisdiction !== params.jurisdiction
    ) {
      return false;
    }
    if (params.category && params.category !== 'all' && sec.category !== params.category) {
      return false;
    }
    if (!q) return true;
    const hay = [
      sec.heading,
      sec.shortTitle || '',
      sec.articleOrSection,
      sec.originalText,
      ...Object.values(sec.simpleExplanation),
      ...(sec.lawyerExplanation
        ? [
            ...Object.values(sec.lawyerExplanation.howALawyerExplainsIt),
            ...sec.lawyerExplanation.keyProvisions.map((kp) => `${kp.section} ${kp.meaning}`),
            ...sec.lawyerExplanation.realLifeExamples.map((ex) => `${ex.scenarioTitle} ${ex.whatHappened}`),
          ]
        : []),
      ...sec.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q) || (tokens.length > 0 && tokens.every((tok) => hay.includes(tok)));
  }).map((sec) => {
    const src = SOURCES.find((s) => s.id === sec.sourceId);
    return {
      id: sec.id,
      title: sec.heading,
      shortTitle: sec.shortTitle || sec.heading,
      category: sec.category,
      primaryDomain: sec.primaryDomain,
      subdomain: sec.subdomain,
      topic: sec.topic,
      secondaryDomains: sec.secondaryDomains,
      documentType: sec.documentType,
      jurisdiction: sec.jurisdiction,
      year: sec.effectiveDate,
      provisionReference: sec.articleOrSection,
      originalTextNotice: sec.originalText,
      simpleExplanation: sec.simpleExplanation,
      advancedAnalysis: sec.advancedAnalysis,
      practicalRelevance: sec.practicalRelevance || {
        en: sec.simpleExplanation.en,
        ur: sec.simpleExplanation.ur,
        sd: sec.simpleExplanation.sd,
        ps: sec.simpleExplanation.ps,
        pa: sec.simpleExplanation.pa,
      },
      relatedProvisions: sec.relatedProvisions || [sec.articleOrSection],
      sourceName: src?.officialOrganization || 'Official Legal Reference',
      officialUrlPlaceholder: src?.originalUrl || null,
      lastVerifiedDate: src?.lastVerifiedDate || '2026-12-01',
      verificationStatus: sec.verificationStatus,
      workflowStatus: sec.workflowStatus,
      sourceId: sec.sourceId,
      lawyerExplanation: sec.lawyerExplanation,
    };
  });
}

export function getPublishedLawById(id: string) {
  return listLawDocumentsForApi({ includeUnpublished: false }).find((d) => d.id === id);
}

export function createDraftLegalDocument(
  actor: { username: string; role: AdminRole },
  input: {
    sourceId: string;
    heading: string;
    articleOrSection: string;
    originalText: string;
    simpleEnglish: string;
    jurisdiction: JurisdictionId;
    category: LawCategoryId;
    primaryDomain?: LegalDomainId;
    subdomain?: string;
    documentType?: LegalDocumentType;
    keywords?: string[];
  }
): StoredLegalSection {
  const src = SOURCES.find((s) => s.id === input.sourceId);
  if (!src) throw new Error('Referenced legal source not found.');
  const docId = `doc-${crypto.randomUUID().slice(0, 8)}`;
  const section: StoredLegalSection = {
    id: `sec-${crypto.randomUUID().slice(0, 8)}`,
    documentId: docId,
    sourceId: input.sourceId,
    articleOrSection: input.articleOrSection,
    heading: input.heading,
    originalText: input.originalText,
    simpleExplanation: {
      en: input.simpleEnglish,
      ur: input.simpleEnglish,
      sd: input.simpleEnglish,
      ps: input.simpleEnglish,
      pa: input.simpleEnglish,
    },
    advancedAnalysis: {
      en: input.originalText,
      ur: input.originalText,
      sd: input.originalText,
      ps: input.originalText,
      pa: input.originalText,
    },
    jurisdiction: input.jurisdiction,
    category: input.category,
    primaryDomain: input.primaryDomain || mapCategoryToPrimaryDomain(input.category),
    subdomain: input.subdomain || 'general',
    topic: input.heading.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    secondaryDomains: [],
    documentType: input.documentType || src.documentType || 'act',
    pageNumber: 'Uploaded Extract',
    effectiveDate: 'Pending Review',
    workflowStatus: 'needs_review',
    verificationStatus: 'pending_verification',
    keywords: input.keywords || [],
  };
  SECTIONS.unshift(section);
  recordAuditLog({
    actor: actor.username,
    role: actor.role,
    action: 'submit_document_for_review',
    entityType: 'legal_section',
    entityId: section.id,
    newValue: `needs_review (${section.heading})`,
    status: 'recorded',
  });
  return section;
}

export function reviewLegalDocument(
  actor: { username: string; role: AdminRole },
  sectionId: string,
  decision: 'approved' | 'rejected' | 'published' | 'archived',
  notes?: string
): StoredLegalSection {
  if (actor.role === 'content_editor' && (decision === 'approved' || decision === 'published')) {
    throw new Error('Content Editors cannot approve or publish legal content without Legal Reviewer permission.');
  }
  const sec = SECTIONS.find((s) => s.id === sectionId || s.documentId === sectionId);
  if (!sec) throw new Error('Legal document/section not found.');
  const prev = `${sec.workflowStatus}/${sec.verificationStatus}`;
  if (decision === 'approved') {
    sec.workflowStatus = 'approved';
    sec.verificationStatus = 'verified_reference';
  } else if (decision === 'published') {
    sec.workflowStatus = 'published';
    sec.verificationStatus = 'verified_reference';
  } else if (decision === 'archived') {
    sec.workflowStatus = 'archived';
  } else {
    sec.workflowStatus = 'draft';
    sec.verificationStatus = 'pending_verification';
  }
  const src = SOURCES.find((s) => s.id === sec.sourceId);
  if (src && (decision === 'approved' || decision === 'published')) {
    src.verificationStatus = 'verified';
    src.reviewer = actor.username;
    src.lastVerifiedDate = new Date().toISOString().slice(0, 10);
    if (notes) src.notes = notes;
  }
  recordAuditLog({
    actor: actor.username,
    role: actor.role,
    action: `document_${decision}`,
    entityType: 'legal_section',
    entityId: sec.id,
    previousValue: prev,
    newValue: `${sec.workflowStatus}/${sec.verificationStatus}`,
    status: decision === 'rejected' ? 'rejected' : 'approved',
  });
  return sec;
}

export function recordFeedback(category: string, subject: string): StoredFeedbackItem {
  const item: StoredFeedbackItem = {
    id: `FB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    category,
    subject,
    createdAt: new Date().toISOString(),
  };
  FEEDBACK_ITEMS.unshift(item);
  return item;
}

export function getDashboardStats() {
  return {
    totalSources: SOURCES.length,
    verifiedSources: SOURCES.filter((s) => s.verificationStatus === 'verified').length,
    totalSections: SECTIONS.length,
    publishedSections: SECTIONS.filter((s) => s.workflowStatus === 'published').length,
    needsReviewSections: SECTIONS.filter((s) => s.workflowStatus === 'needs_review').length,
    feedbackCount: FEEDBACK_ITEMS.length,
  };
}

const MATRIX_JURISDICTIONS: JurisdictionId[] = [
  'federal',
  'sindh',
  'punjab',
  'kp',
  'balochistan',
  'ict',
  'gb',
  'ajk',
];

export function getLegalCoverageReport() {
  const verifiedPublished = SECTIONS.filter(
    (s) => s.workflowStatus === 'published' && s.verificationStatus === 'verified_reference'
  );
  const statutoryLaws = SECTIONS.filter((s) =>
    ['constitution', 'act', 'ordinance', 'amendment'].includes(s.documentType)
  );
  const regulationsAndRules = SECTIONS.filter((s) =>
    ['rules', 'regulations', 'gazette_notification', 'government_notification', 'regulatory_standard', 'official_code', 'licence_condition', 'regulatory_decision', 'government_policy', 'official_circular'].includes(
      s.documentType
    )
  );
  const contractsAndManuals = SECTIONS.filter((s) =>
    ['approved_standard_contract', 'consumer_service_manual'].includes(s.documentType)
  );
  const procedures = SECTIONS.filter((s) =>
    ['official_complaint_procedure', 'departmental_procedure', 'rules_of_business'].includes(s.documentType)
  );
  const supersededCount = SECTIONS.filter(
    (s) => s.workflowStatus === 'superseded' || s.workflowStatus === 'archived'
  ).length;

  const matrix = PAKISTAN_LEGAL_TAXONOMY.map((domain) => {
    const domainSections = verifiedPublished.filter(
      (s) => s.primaryDomain === domain.id || s.secondaryDomains.includes(domain.id)
    );
    const domainSources = SOURCES.filter((s) => s.primaryDomain === domain.id);
    const jurisdictions: Record<string, CoverageMatrixStatus> = {};

    for (const jur of MATRIX_JURISDICTIONS) {
      const exactJurSecs = domainSections.filter((s) => s.jurisdiction === jur);
      const fedSecs = domainSections.filter((s) => s.jurisdiction === 'federal');
      const exactPendingOrCollected = SOURCES.filter(
        (s) => s.primaryDomain === domain.id && (s.jurisdiction === jur || s.jurisdiction === 'federal')
      );

      if (exactJurSecs.length > 0 || (jur === 'federal' && fedSecs.length > 0)) {
        jurisdictions[jur] = 'sources_verified';
      } else if (fedSecs.length > 0) {
        // Federal law applies nationwide (or province inherits federal baseline until provincial statutes collected)
        jurisdictions[jur] = jur === 'gb' || jur === 'ajk' ? 'coverage_incomplete' : 'domain_supported';
      } else if (exactPendingOrCollected.length > 0) {
        jurisdictions[jur] = 'sources_collected';
      } else {
        jurisdictions[jur] = 'not_yet_researched';
      }
    }

    return {
      domainId: domain.id,
      code: domain.code,
      label: domain.label,
      isCore26: domain.isCore26,
      verifiedDocuments: domainSections.length,
      totalSources: domainSources.length,
      jurisdictions,
    };
  });

  const missingCategories = PAKISTAN_LEGAL_TAXONOMY.filter(
    (d) => !verifiedPublished.some((s) => s.primaryDomain === d.id || s.secondaryDomains.includes(d.id))
  ).map((d) => ({ id: d.id, label: d.label }));

  const incompleteJurisdictions = MATRIX_JURISDICTIONS.filter((jur) => {
    if (jur === 'federal') return false;
    const directProvincialVerified = verifiedPublished.filter((s) => s.jurisdiction === jur).length;
    return directProvincialVerified < 2;
  });

  return {
    summary: {
      totalLegalDomains: PAKISTAN_LEGAL_TAXONOMY.length,
      totalSources: SOURCES.length,
      totalLaws: statutoryLaws.length,
      totalSectionsAndProvisions: SECTIONS.length,
      totalRegulationsAndRules: regulationsAndRules.length,
      totalStandardContractsAndManuals: contractsAndManuals.length,
      totalComplaintProcedures: procedures.length,
      verifiedDocuments: verifiedPublished.length,
      pendingVerificationDocuments: SECTIONS.filter(
        (s) => s.workflowStatus === 'needs_review' || s.verificationStatus === 'pending_verification'
      ).length,
      supersededOrArchivedDocuments: supersededCount,
      incompleteJurisdictions,
      missingLegalCategories: missingCategories,
      failedIngestionJobs: FAILED_INGESTION_JOBS_COUNT,
      failedRetrievalCases: FAILED_RETRIEVAL_CASES.slice(0, 15),
    },
    jurisdictions: MATRIX_JURISDICTIONS,
    coverageMatrix: matrix,
    generatedAt: new Date().toISOString(),
  };
}
