import type {
  JurisdictionId,
  LegalClassificationResult,
  LegalDomainId,
  LegalSource,
} from '../src/types/legal';
import type { RetrievedEvidenceChunk } from './aiProvider';

export interface AnswerValidationResult {
  passed: boolean;
  domainAligned: boolean;
  excludedDomainDetected: boolean;
  jurisdictionCompatible: boolean;
  hasVerifiedEvidence: boolean;
  requiresClarification: boolean;
  issues: string[];
  action: 'accept' | 'retry_strict_domain' | 'clarify_or_abstain';
}

export function validateRetrievalAlignment(params: {
  classification: LegalClassificationResult;
  evidence: RetrievedEvidenceChunk[];
  requestedJurisdiction: JurisdictionId;
}): AnswerValidationResult {
  const { classification, evidence, requestedJurisdiction } = params;
  const issues: string[] = [];

  if (evidence.length === 0) {
    return {
      passed: false,
      domainAligned: false,
      excludedDomainDetected: false,
      jurisdictionCompatible: true,
      hasVerifiedEvidence: false,
      requiresClarification: true,
      issues: ['No verified legal evidence chunks met domain and relevance thresholds.'],
      action: 'clarify_or_abstain',
    };
  }

  const allowedDomains = new Set<LegalDomainId>([
    classification.primary_domain,
    ...classification.secondary_domains,
  ]);
  const excludedSet = new Set<LegalDomainId>(classification.excluded_domains);

  let alignedCount = 0;
  let excludedHit = false;
  let unverifiedHit = false;
  let jurisdictionMismatch = false;

  for (const ev of evidence) {
    if (ev.verificationStatus !== 'verified_reference') {
      unverifiedHit = true;
    }
    const evDomains = new Set<LegalDomainId>([
      ...(ev.primaryDomain ? [ev.primaryDomain] : []),
      ...(ev.secondaryDomains || []),
    ]);

    // Check explicit exclusions (e.g., family_law must never leak into non-family queries)
    for (const ex of excludedSet) {
      if (ev.primaryDomain === ex && !allowedDomains.has(ex)) {
        excludedHit = true;
        issues.push(`Excluded domain "${ex}" leaked into retrieved document "${ev.title}".`);
      }
    }

    if (
      evDomains.size === 0 ||
      Array.from(evDomains).some((d) => allowedDomains.has(d))
    ) {
      alignedCount += 1;
    }

    if (
      (requestedJurisdiction as string) !== 'all' &&
      ev.jurisdiction !== 'federal' &&
      ev.jurisdiction !== requestedJurisdiction
    ) {
      jurisdictionMismatch = true;
      issues.push(
        `Jurisdiction mismatch: retrieved "${ev.title}" (${ev.jurisdiction}) for query in ${requestedJurisdiction}.`
      );
    }
  }

  if (unverifiedHit) {
    issues.push('Unverified or draft source detected in candidate retrieval list.');
  }

  const domainAligned = alignedCount > 0 && !excludedHit;
  const hasVerifiedEvidence = !unverifiedHit && evidence.length > 0;

  if (!domainAligned || excludedHit) {
    issues.push(
      `Domain mismatch: primary_domain="${classification.primary_domain}", alignedChunks=${alignedCount}/${evidence.length}.`
    );
    return {
      passed: false,
      domainAligned: false,
      excludedDomainDetected: excludedHit,
      jurisdictionCompatible: !jurisdictionMismatch,
      hasVerifiedEvidence,
      requiresClarification: true,
      issues,
      action: 'retry_strict_domain',
    };
  }

  if (jurisdictionMismatch) {
    return {
      passed: false,
      domainAligned: true,
      excludedDomainDetected: false,
      jurisdictionCompatible: false,
      hasVerifiedEvidence,
      requiresClarification: true,
      issues,
      action: 'retry_strict_domain',
    };
  }

  return {
    passed: true,
    domainAligned: true,
    excludedDomainDetected: false,
    jurisdictionCompatible: true,
    hasVerifiedEvidence,
    requiresClarification: classification.required_clarifications.length > 0,
    issues: [],
    action: 'accept',
  };
}

export function validateGeneratedAnswer(params: {
  classification: LegalClassificationResult;
  answerTextSummary: string;
  citedSources: LegalSource[];
  evidence: RetrievedEvidenceChunk[];
}): { valid: boolean; reason: string | null } {
  const { classification, answerTextSummary, citedSources, evidence } = params;

  // Reject if a non-family query received Family Law / Nikah / Haq Mehr prose
  if (
    classification.excluded_domains.includes('family_law') &&
    /\b(nikahnama|haq\s*mehr|khula|talaq|iddat|mflo\s*1961|section\s*498-?a)\b/i.test(
      answerTextSummary
    )
  ) {
    return {
      valid: false,
      reason: 'Generated answer referenced excluded Family Law concepts for a non-family query.',
    };
  }

  // Reject if company FAQ (SSGC FAQ) is dishonestly cited as a national statute or applied exclusively to SNGPL
  const hasSsgcFaqOnly =
    citedSources.some((s) => s.id === 'src-ssgc-faq-consumer') &&
    !citedSources.some((s) => s.id === 'src-ogra-ordinance-2002' || s.id === 'src-ogra-regulations-contracts');
  if (
    hasSsgcFaqOnly &&
    /\bsngpl\b/i.test(classification.relevant_authorities.join(' ') + ' ' + answerTextSummary) &&
    !/ssgc/i.test(answerTextSummary)
  ) {
    return {
      valid: false,
      reason: 'SSGC official FAQ must be attributed specifically to SSGC rather than generalized without qualification.',
    };
  }

  if (evidence.length > 0 && citedSources.length === 0) {
    return {
      valid: false,
      reason: 'AI answer failed to cite any verified retrieved source IDs.',
    };
  }

  return { valid: true, reason: null };
}
