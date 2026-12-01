import crypto from 'crypto';
import type {
  JurisdictionId,
  LawCategoryId,
  LawDocument,
  LegalSource,
  VerificationStatus,
} from '../src/types/legal';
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

const CATALOG_SOURCES: StoredLegalSource[] = Array.from(
  PAKISTAN_LAW_CATALOG.reduce<Map<string, StoredLegalSource>>((map, entry) => {
    if (!map.has(entry.sourceId)) {
      map.set(entry.sourceId, {
        id: entry.sourceId,
        title: entry.sourceTitle,
        officialOrganization: entry.officialOrganization,
        sourceType: entry.sourceType,
        originalUrl: entry.officialUrl,
        officialDomain: entry.officialDomain,
        jurisdiction: entry.jurisdiction,
        publicationDate: entry.publicationDate,
        retrievedDate: '2026-11-30',
        lastVerifiedDate: '2026-11-30',
        verificationStatus: 'verified',
        reviewer: 'Haqooq Legal Reference Baseline',
        notes: 'Audited Pakistani statutory module. Always verify latest amendments on Pakistan Code or provincial law portals.',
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
    originalUrl: null,
    officialDomain: 'balochistan.gov.pk',
    jurisdiction: 'balochistan',
    publicationDate: 'Pending Gazette Upload',
    retrievedDate: '2026-11-30',
    lastVerifiedDate: '2026-11-30',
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
    pageNumber: 'Pending Review',
    effectiveDate: 'Pending',
    workflowStatus: 'needs_review',
    verificationStatus: 'pending_verification',
    keywords: ['balochistan', 'draft'],
  },
];

const FEEDBACK_ITEMS: StoredFeedbackItem[] = [];

// ── HYBRID SEARCH (Keyword BM25-style + optional vector cosine similarity) ─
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

  const ranked = SECTIONS.filter((sec) => {
    // Only published/verified sources enter normal authoritative answers;
    // optionally include needs_review when specifically requested for preview transparency
    const isPublished = sec.workflowStatus === 'published';
    if (!isPublished && !params.includePendingFallback) return false;
    // Jurisdiction filter: federal applies nationwide, otherwise match selected province
    if ((params.jurisdiction as string) !== 'all') {
      if (sec.jurisdiction !== 'federal' && sec.jurisdiction !== params.jurisdiction) {
        return false;
      }
    }
    return true;
  })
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

      let lexicalScore = 0;
      for (const tok of tokens) {
        const titleHit =
          tok.length >= 4 ? titleAndProvision.includes(tok) : hasWholeToken(titleAndProvision, tok);
        const keywordHit = sec.keywords.some((k) => {
          const kl = k.toLowerCase();
          if (tok.length >= 4 && kl.length >= 4) {
            return kl.includes(tok) || tok.includes(kl);
          }
          return hasWholeToken(kl, tok);
        });
        const haystackHit =
          tok.length >= 4 ? haystack.includes(tok) : hasWholeToken(haystack, tok);

        if (titleHit) {
          lexicalScore += 20;
        } else if (keywordHit) {
          lexicalScore += 18;
        } else if (haystackHit) {
          lexicalScore += 8;
        }
      }
      // Multilingual script & statutory phrase hits from keywords
      for (const kw of sec.keywords) {
        const kwLower = kw.toLowerCase();
        const kwHit =
          kwLower.length >= 5 || !/^[a-z0-9-]+$/i.test(kwLower)
            ? qLower.includes(kwLower)
            : hasWholeToken(qLower, kwLower);
        if (kwHit) {
          lexicalScore += 16;
        }
      }

      let semanticScore = 0;
      const vec = chunkEmbeddings.get(sec.id);
      if (params.queryVector && vec) {
        semanticScore = Math.max(0, cosineSimilarity(params.queryVector, vec)) * 45;
      }

      const jurisdictionBonus = sec.jurisdiction === params.jurisdiction ? 10 : sec.jurisdiction === 'federal' ? 5 : 0;
      const totalScore = lexicalScore + semanticScore + (lexicalScore > 0 || semanticScore >= 18 ? jurisdictionBonus : 0);

      const excerptSections = [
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
        sourceId: sec.sourceId,
        documentId: sec.documentId,
        title: source?.title || sec.heading,
        provisionLabel: sec.articleOrSection,
        jurisdiction: sec.jurisdiction,
        sourceName: source?.officialOrganization || 'Official Legal Reference',
        officialUrl: source?.originalUrl || null,
        lastVerifiedDate: source?.lastVerifiedDate || '2026-12-01',
        verificationStatus: sec.verificationStatus,
        excerpt: excerptSections,
        score: totalScore,
      } satisfies RetrievedEvidenceChunk;
    })
    .filter((item) => item.score >= 12)
    .sort((a, b) => b.score - a.score);

  return ranked.slice(0, 4);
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
      lastVerifiedDate: src?.lastVerifiedDate || '2026-11-30',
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
  // Content editors cannot approve or publish without reviewer/super_admin role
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
