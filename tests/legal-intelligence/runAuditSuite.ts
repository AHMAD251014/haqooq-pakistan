import { detectLanguageAndNormalize, processAssistantQuery } from '../../server/assistantEngine';
import { getLegalCoverageReport, retrieveLegalEvidence } from '../../server/knowledgeStore';
import { validateRetrievalAlignment } from '../../server/legalAnswerValidator';
import { classifyLegalQuery } from '../../server/legalClassifier';
import { GAS_METER_REFERENCE_SUITE } from './gasMeterReferenceSuite';
import { LEGAL_DOMAINS_EVALUATION_DATASET } from './legalDomainsEvaluationDataset';
import type { LegalDomainId } from '../../src/types/legal';

async function main() {
  // Force offline deterministic retrieval verification so audit tests run purely against verified legal DB/rules
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    // 1. Run Gas Meter Reference Suite (22 cases: 18 core + 4 cross-domain)
    const gasResults = [];
    for (const tc of GAS_METER_REFERENCE_SUITE) {
      const cls = classifyLegalQuery(tc.query, tc.jurisdiction);
      const lang = detectLanguageAndNormalize(tc.query, 'auto');
      const evidence = retrieveLegalEvidence({
        query: lang.retrievalQuery,
        jurisdiction: tc.jurisdiction,
        classification: cls,
        includePendingFallback: false,
      });
      const alignment = validateRetrievalAlignment({
        classification: cls,
        evidence,
        requestedJurisdiction: tc.jurisdiction,
      });
      const full = await processAssistantQuery({
        text: tc.query,
        interfaceLocale: 'en',
        inputLanguage: 'auto',
        answerLanguage: lang.detectedInputLanguage === 'ur' ? 'ur' : 'en',
        jurisdiction: tc.jurisdiction,
        mode: 'simple',
      });

      const hasFamilyLeak =
        !tc.mustAllowFamilyLaw &&
        (cls.primary_domain === 'family_law' ||
          evidence.some((e) => e.primaryDomain === 'family_law') ||
          full.response.sources.some((s) => /nikah|mflo|family/i.test(s.title)));

      const passed =
        cls.primary_domain === tc.expectedPrimaryDomain &&
        cls.subdomain === tc.expectedSubdomain &&
        (!tc.expectedTopicIncludes || cls.topic === tc.expectedTopicIncludes) &&
        (!tc.expectedSecondaryIncludes || cls.secondary_domains.includes(tc.expectedSecondaryIncludes)) &&
        cls.cross_domain === tc.expectedCrossDomain &&
        cls.classification_confidence === null &&
        !hasFamilyLeak &&
        alignment.passed &&
        evidence.length > 0 &&
        full.response.sources.length > 0;

      gasResults.push({
        id: tc.id,
        query: tc.query,
        jurisdiction: tc.jurisdiction,
        detectedInputLanguage: lang.detectedInputLanguage,
        expectedInputLanguage: tc.expectedInputLanguage,
        primaryDomain: cls.primary_domain,
        subdomain: cls.subdomain,
        topic: cls.topic,
        secondaryDomains: cls.secondary_domains,
        excludedDomains: cls.excluded_domains,
        crossDomain: cls.cross_domain,
        clarifications: cls.required_clarifications,
        topEvidence: evidence.slice(0, 3).map((e) => ({
          sourceId: e.sourceId,
          title: e.title,
          documentType: e.documentType,
          score: e.score,
          domain: e.primaryDomain,
        })),
        citedSources: full.response.sources.map((s) => `${s.id} (${s.title})`),
        hasFamilyLeak,
        alignmentPassed: alignment.passed,
        passed,
      });
    }

    // 2. Run 260-Query Multi-Domain Evaluation Suite
    const domainStats: Record<
      string,
      {
        total: number;
        classifiedCorrect: number;
        retrievedNonEmpty: number;
        alignmentPassed: number;
        excludedLeaks: number;
      }
    > = {};
    const langStats: Record<string, { total: number; langMatched: number; classifiedCorrect: number }> = {};
    const evalFailures: Array<{ id: string; query: string; expected: string; actual: string; issues: string[] }> = [];

    for (const item of LEGAL_DOMAINS_EVALUATION_DATASET) {
      const cls = classifyLegalQuery(item.query, item.jurisdiction);
      const lang = detectLanguageAndNormalize(item.query, 'auto');
      const evidence = retrieveLegalEvidence({
        query: lang.retrievalQuery,
        jurisdiction: item.jurisdiction,
        classification: cls,
        includePendingFallback: false,
      });
      const alignment = validateRetrievalAlignment({
        classification: cls,
        evidence,
        requestedJurisdiction: item.jurisdiction,
      });

      const dKey = item.expectedDomain;
      if (!domainStats[dKey]) {
        domainStats[dKey] = {
          total: 0,
          classifiedCorrect: 0,
          retrievedNonEmpty: 0,
          alignmentPassed: 0,
          excludedLeaks: 0,
        };
      }
      domainStats[dKey].total += 1;
      const clsOk = cls.primary_domain === item.expectedDomain;
      if (clsOk) domainStats[dKey].classifiedCorrect += 1;
      if (evidence.length > 0) domainStats[dKey].retrievedNonEmpty += 1;
      if (alignment.passed) domainStats[dKey].alignmentPassed += 1;
      const negLeak =
        item.negativeNotDomain &&
        (cls.primary_domain === item.negativeNotDomain ||
          evidence.some((e) => e.primaryDomain === item.negativeNotDomain));
      if (negLeak) domainStats[dKey].excludedLeaks += 1;

      const lKey = item.languageTag;
      if (!langStats[lKey]) {
        langStats[lKey] = { total: 0, langMatched: 0, classifiedCorrect: 0 };
      }
      langStats[lKey].total += 1;
      if (lang.detectedInputLanguage === item.languageTag) langStats[lKey].langMatched += 1;
      if (clsOk) langStats[lKey].classifiedCorrect += 1;

      if (!clsOk || negLeak) {
        evalFailures.push({
          id: item.id,
          query: item.query,
          expected: item.expectedDomain,
          actual: cls.primary_domain,
          issues: [
            ...(!clsOk ? [`domain_mismatch:${item.expectedDomain}->${cls.primary_domain}`] : []),
            ...(negLeak ? [`negative_leak:${item.negativeNotDomain}`] : []),
          ],
        });
      }
    }

    const totalEval = LEGAL_DOMAINS_EVALUATION_DATASET.length;
    const totalClassifiedCorrect = Object.values(domainStats).reduce((s, d) => s + d.classifiedCorrect, 0);
    const totalRetrievedNonEmpty = Object.values(domainStats).reduce((s, d) => s + d.retrievedNonEmpty, 0);
    const totalAligned = Object.values(domainStats).reduce((s, d) => s + d.alignmentPassed, 0);
    const totalNegLeaks = Object.values(domainStats).reduce((s, d) => s + d.excludedLeaks, 0);

    const coverage = getLegalCoverageReport();

    const report = {
      gasMeterSuite: {
        total: gasResults.length,
        passedCount: gasResults.filter((r) => r.passed).length,
        familyLawLeaks: gasResults.filter((r) => r.hasFamilyLeak).length,
        results: gasResults,
      },
      multiDomainSuite: {
        totalQueries: totalEval,
        domainsTested: Object.keys(domainStats).length as number & keyof Record<LegalDomainId, unknown> | number,
        classificationAccuracyPct: Number(((totalClassifiedCorrect / totalEval) * 100).toFixed(2)),
        totalClassifiedCorrect,
        retrievedNonEmptyCount: totalRetrievedNonEmpty,
        retrievedCoveragePct: Number(((totalRetrievedNonEmpty / totalEval) * 100).toFixed(2)),
        alignmentPassedCount: totalAligned,
        alignmentPassedPct: Number(((totalAligned / totalEval) * 100).toFixed(2)),
        negativeLeaks: totalNegLeaks,
        domainStats,
        langStats,
        failures: evalFailures,
      },
      coverageSummary: coverage.summary,
    };

    console.log(JSON.stringify(report, null, 2));

    if (
      report.gasMeterSuite.passedCount !== report.gasMeterSuite.total ||
      report.gasMeterSuite.familyLawLeaks > 0 ||
      totalNegLeaks > 0 ||
      evalFailures.length > 0
    ) {
      process.exitCode = 1;
    }
  } finally {
    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    }
  }
}

void main();
